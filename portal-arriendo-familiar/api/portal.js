import { neon } from '@neondatabase/serverless';

let schemaReady = false;

async function ensureSchema(sql) {
  if (schemaReady) return;

  await sql`
    CREATE TABLE IF NOT EXISTS portal_state (
      key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS portal_photos (
      slot_id TEXT PRIMARY KEY,
      slot_label TEXT,
      data_url TEXT NOT NULL,
      size_kb INTEGER DEFAULT 0,
      updated_by TEXT,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS portal_leads (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      visit_date TEXT DEFAULT '',
      income_range TEXT DEFAULT '',
      message TEXT DEFAULT '',
      stage TEXT DEFAULT 'Nueva',
      notes TEXT DEFAULT '',
      created_at BIGINT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS portal_admin_logs (
      id SERIAL PRIMARY KEY,
      action TEXT NOT NULL,
      actor TEXT NOT NULL,
      detail TEXT NOT NULL,
      storage TEXT NOT NULL,
      created_at BIGINT NOT NULL
    )
  `;

  const existingLogs = await sql`SELECT COUNT(*)::int AS total FROM portal_admin_logs`;
  if (existingLogs[0]?.total === 0) {
    await sql`
      INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
      VALUES (
        'LOG_ADMIN_PRUEBA',
        'admin.familia (Prueba)',
        'Conexión definitiva establecida con Neon Serverless Postgres. Tablas y bitácora listas.',
        'Definitivo (Neon Postgres)',
        ${Date.now()}
      )
    `;
  }

  schemaReady = true;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    if (req.method === 'GET') {
      return res.status(200).json({
        connected: false,
        reason: 'Falta configurar DATABASE_URL en Vercel'
      });
    }
    return res.status(503).json({ error: 'DATABASE_URL no configurada en el servidor' });
  }

  try {
    const sql = neon(connectionString);
    await ensureSchema(sql);

    // LECTURA INICIAL DE TODO EL PORTAL
    if (req.method === 'GET') {
      const [stateRows, photoRows, leadRows, logRows] = await Promise.all([
        sql`SELECT key, data FROM portal_state`,
        sql`SELECT slot_id, data_url FROM portal_photos`,
        sql`
          SELECT
            id,
            name,
            phone,
            email,
            visit_date AS "visitDate",
            income_range AS "incomeRange",
            message,
            stage,
            notes,
            created_at AS "createdAt"
          FROM portal_leads
          ORDER BY created_at DESC
        `,
        sql`
          SELECT
            id,
            action,
            actor,
            detail,
            storage,
            created_at AS "createdAt"
          FROM portal_admin_logs
          ORDER BY created_at DESC
          LIMIT 80
        `
      ]);

      const stateMap = {};
      for (const row of stateRows) {
        stateMap[row.key] = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
      }

      const photosMap = {};
      for (const row of photoRows) {
        photosMap[row.slot_id] = row.data_url;
      }

      return res.status(200).json({
        connected: true,
        config: stateMap.config || null,
        contract: stateMap.contract || null,
        photos: photosMap,
        leads: leadRows,
        logs: logRows
      });
    }

    // ESCRITURA DEFINITIVA EN NEON POSTGRES
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const { type } = body;

      if (type === 'save_state') {
        const { key, data } = body;
        await sql`
          INSERT INTO portal_state (key, data, updated_at)
          VALUES (${key}, ${JSON.stringify(data)}::jsonb, NOW())
          ON CONFLICT (key)
          DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
        `;
        return res.status(200).json({ ok: true });
      }

      if (type === 'save_photo') {
        const { slotId, slotLabel, dataUrl, sizeKB, updatedBy } = body;
        await sql`
          INSERT INTO portal_photos (slot_id, slot_label, data_url, size_kb, updated_by, updated_at)
          VALUES (${slotId}, ${slotLabel || slotId}, ${dataUrl}, ${sizeKB || 0}, ${updatedBy || 'admin.familia'}, NOW())
          ON CONFLICT (slot_id)
          DO UPDATE SET
            slot_label = EXCLUDED.slot_label,
            data_url = EXCLUDED.data_url,
            size_kb = EXCLUDED.size_kb,
            updated_by = EXCLUDED.updated_by,
            updated_at = NOW()
        `;
        return res.status(200).json({ ok: true });
      }

      if (type === 'create_lead') {
        const { lead } = body;
        const inserted = await sql`
          INSERT INTO portal_leads (name, phone, email, visit_date, income_range, message, stage, notes, created_at)
          VALUES (
            ${lead.name},
            ${lead.phone},
            ${lead.email || ''},
            ${lead.visitDate || ''},
            ${lead.incomeRange || ''},
            ${lead.message || ''},
            ${lead.stage || 'Nueva'},
            ${lead.notes || ''},
            ${lead.createdAt || Date.now()}
          )
          RETURNING
            id, name, phone, email,
            visit_date AS "visitDate",
            income_range AS "incomeRange",
            message, stage, notes,
            created_at AS "createdAt"
        `;
        return res.status(200).json({ ok: true, lead: inserted[0] });
      }

      if (type === 'update_lead') {
        const { id, patch } = body;
        await sql`
          UPDATE portal_leads
          SET
            stage = COALESCE(${patch.stage ?? null}, stage),
            notes = COALESCE(${patch.notes ?? null}, notes)
          WHERE id = ${Number(id)}
        `;
        return res.status(200).json({ ok: true });
      }

      if (type === 'delete_lead') {
        const { id } = body;
        await sql`DELETE FROM portal_leads WHERE id = ${Number(id)}`;
        return res.status(200).json({ ok: true });
      }

      if (type === 'append_log') {
        const { entry } = body;
        const inserted = await sql`
          INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
          VALUES (
            ${entry.action},
            ${entry.actor || 'admin.familia'},
            ${entry.detail},
            'Definitivo (Neon Postgres)',
            ${entry.createdAt || Date.now()}
          )
          RETURNING id, action, actor, detail, storage, created_at AS "createdAt"
        `;
        return res.status(200).json({ ok: true, log: inserted[0] });
      }

      return res.status(400).json({ error: 'Operación no reconocida' });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (error) {
    console.error('Error en Neon API:', error);
    return res.status(500).json({ error: error.message || 'Error interno conectando con Neon' });
  }
}