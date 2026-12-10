import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';

let schemaReady = false;

function hashAccessCode(code) {
  return crypto
    .createHash('sha256')
    .update(`portal_arriendo_salt_v1:${String(code)}`)
    .digest('hex');
}

function getSigningSecret() {
  return process.env.ADMIN_SECRET || process.env.DATABASE_URL || 'portal_familiar_dev_secret';
}

function createSessionToken(email) {
  const payload = Buffer.from(
    JSON.stringify({
      email: email.toLowerCase(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 14 // Sesión válida por 14 días
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${signature}`;
}

function verifySessionToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  if (signature !== expectedSig) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.email || !decoded.exp || Date.now() > decoded.exp) return null;
    return decoded.email.toLowerCase();
  } catch {
    return null;
  }
}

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

  await sql`
    CREATE TABLE IF NOT EXISTS portal_admins (
      email TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'Admin Familiar',
      access_code TEXT NOT NULL,
      active BOOLEAN DEFAULT TRUE,
      last_login BIGINT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Sembrar los 2 correos autorizados iniciales (clave temporal: 1234)
  const initialHash = hashAccessCode('1234');

  await sql`
    INSERT INTO portal_admins (email, name, role, access_code, active)
    VALUES
      ('diego.munoz.venegas@gmail.com', 'Diego Muñoz Venegas', 'Administrador', ${initialHash}, TRUE),
      ('pamela.venegasmoya@gmail.com', 'Pamela Venegas Moya', 'Propietaria / Admin', ${initialHash}, TRUE)
    ON CONFLICT (email) DO NOTHING
  `;

  const existingLogs = await sql`SELECT COUNT(*)::int AS total FROM portal_admin_logs`;
  if (existingLogs[0]?.total === 0) {
    await sql`
      INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
      VALUES (
        'CONTROL_ACCESO_ACTIVO',
        'sistema@neon',
        'Control de acceso por correo activado para diego.munoz.venegas@gmail.com y pamela.venegasmoya@gmail.com.',
        'Definitivo (Neon Postgres)',
        ${Date.now()}
      )
    `;
  }

  schemaReady = true;
}

async function getAuthenticatedAdmin(sql, req) {
  const email = verifySessionToken(req.headers.authorization);
  if (!email) return null;

  const rows = await sql`
    SELECT email, name, role, active
    FROM portal_admins
    WHERE email = ${email} AND active = TRUE
    LIMIT 1
  `;
  return rows[0] || null;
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

    // ========================================================================
    // GET: Datos públicos + Datos privados solo si el correo tiene sesión válida
    // ========================================================================
    if (req.method === 'GET') {
      const currentAdmin = await getAuthenticatedAdmin(sql, req);

      const [stateRows, photoRows] = await Promise.all([
        sql`SELECT key, data FROM portal_state`,
        sql`SELECT slot_id, data_url FROM portal_photos`
      ]);

      const stateMap = {};
      for (const row of stateRows) {
        stateMap[row.key] = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
      }

      if (stateMap.config) {
        delete stateMap.config.adminPin;
        delete stateMap.config.adminUser;
      }

      const photosMap = {};
      for (const row of photoRows) {
        photosMap[row.slot_id] = row.data_url;
      }

      // Si no es un administrador autenticado, solo entregar vista pública
      if (!currentAdmin) {
        return res.status(200).json({
          connected: true,
          authenticated: false,
          config: stateMap.config || null,
          photos: photosMap
        });
      }

      // Si es un correo autorizado activo, entregar CRM, contratos, logs y lista de accesos
      const [leadRows, logRows, adminRows] = await Promise.all([
        sql`
          SELECT
            id, name, phone, email,
            visit_date AS "visitDate",
            income_range AS "incomeRange",
            message, stage, notes,
            created_at AS "createdAt"
          FROM portal_leads
          ORDER BY created_at DESC
        `,
        sql`
          SELECT
            id, action, actor, detail, storage,
            created_at AS "createdAt"
          FROM portal_admin_logs
          ORDER BY created_at DESC
          LIMIT 100
        `,
        sql`
          SELECT
            email, name, role, active,
            last_login AS "lastLogin"
          FROM portal_admins
          ORDER BY created_at ASC
        `
      ]);

      return res.status(200).json({
        connected: true,
        authenticated: true,
        currentAdmin,
        config: stateMap.config || null,
        contract: stateMap.contract || null,
        photos: photosMap,
        leads: leadRows,
        logs: logRows,
        admins: adminRows
      });
    }

    // ========================================================================
    // POST: Login, Formulario Público y Acciones Protegidas por Correo
    // ========================================================================
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const { type } = body;

      // 1. INICIO DE SESIÓN POR CORREO AUTORIZADO
      if (type === 'admin_login') {
        const cleanEmail = String(body.email || '').trim().toLowerCase();
        const cleanPassword = String(body.password || '');

        const rows = await sql`
          SELECT email, name, role, access_code, active
          FROM portal_admins
          WHERE email = ${cleanEmail}
          LIMIT 1
        `;
        const admin = rows[0];

        if (!admin || !admin.active) {
          await sql`
            INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
            VALUES (
              'ACCESO_BLOQUEADO',
              ${cleanEmail || 'desconocido'},
              ${`Intento de acceso rechazado para correo no autorizado o suspendido: "${cleanEmail}".`},
              'Definitivo (Neon Postgres)',
              ${Date.now()}
            )
          `;
          return res.status(403).json({
            error: 'Este correo electrónico no tiene permisos para acceder al panel.'
          });
        }

        if (admin.access_code !== hashAccessCode(cleanPassword)) {
          await sql`
            INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
            VALUES (
              'CLAVE_INCORRECTA',
              ${cleanEmail},
              'Intento de inicio de sesión con clave incorrecta.',
              'Definitivo (Neon Postgres)',
              ${Date.now()}
            )
          `;
          return res.status(401).json({ error: 'Clave de acceso incorrecta.' });
        }

        const now = Date.now();
        await sql`UPDATE portal_admins SET last_login = ${now} WHERE email = ${cleanEmail}`;
        await sql`
          INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
          VALUES (
            'LOGIN_ADMIN',
            ${cleanEmail},
            ${`Ingreso autorizado de ${admin.name} (${admin.role}).`},
            'Definitivo (Neon Postgres)',
            ${now}
          )
        `;

        const token = createSessionToken(cleanEmail);
        return res.status(200).json({
          ok: true,
          token,
          admin: { email: admin.email, name: admin.name, role: admin.role }
        });
      }

      // 2. CONSULTA PÚBLICA DESDE EL PORTAL (No requiere sesión admin)
      if (type === 'create_lead') {
        const { lead } = body;
        const now = Date.now();
        const inserted = await sql`
          INSERT INTO portal_leads (name, phone, email, visit_date, income_range, message, stage, notes, created_at)
          VALUES (
            ${lead.name},
            ${lead.phone},
            ${lead.email || ''},
            ${lead.visitDate || ''},
            ${lead.incomeRange || ''},
            ${lead.message || ''},
            'Nueva',
            '',
            ${now}
          )
          RETURNING
            id, name, phone, email,
            visit_date AS "visitDate",
            income_range AS "incomeRange",
            message, stage, notes,
            created_at AS "createdAt"
        `;

        await sql`
          INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
          VALUES (
            'NUEVA_CONSULTA_PUBLICA',
            'Portal Público',
            ${`Interesado "${lead.name}" (${lead.phone}) envió consulta o solicitud de visita.`},
            'Definitivo (Neon Postgres)',
            ${now}
          )
        `;

        return res.status(200).json({ ok: true, lead: inserted[0] });
      }

      // 3. VERIFICACIÓN OBLIGATORIA DE CORREO AUTORIZADO PARA TODO LO DEMÁS
      const currentAdmin = await getAuthenticatedAdmin(sql, req);
      if (!currentAdmin) {
        return res.status(401).json({
          error: 'Tu sesión expiró o tu correo no tiene permisos para realizar esta acción.'
        });
      }

      if (type === 'save_state') {
        const { key, data } = body;
        const cleanData = { ...data };
        delete cleanData.adminPin;
        delete cleanData.adminUser;

        await sql`
          INSERT INTO portal_state (key, data, updated_at)
          VALUES (${key}, ${JSON.stringify(cleanData)}::jsonb, NOW())
          ON CONFLICT (key)
          DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
        `;
        return res.status(200).json({ ok: true });
      }

      if (type === 'save_photo') {
        const { slotId, slotLabel, dataUrl, sizeKB } = body;
        await sql`
          INSERT INTO portal_photos (slot_id, slot_label, data_url, size_kb, updated_by, updated_at)
          VALUES (${slotId}, ${slotLabel || slotId}, ${dataUrl}, ${sizeKB || 0}, ${currentAdmin.email}, NOW())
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
            ${currentAdmin.email},
            ${entry.detail},
            'Definitivo (Neon Postgres)',
            ${Date.now()}
          )
          RETURNING id, action, actor, detail, storage, created_at AS "createdAt"
        `;
        return res.status(200).json({ ok: true, log: inserted[0] });
      }

      // GESTIÓN DE CORREOS AUTORIZADOS (AGREGAR O CAMBIAR CLAVE)
      if (type === 'upsert_admin') {
        const targetEmail = String(body.targetEmail || '').trim().toLowerCase();
        const name = String(body.name || '').trim() || targetEmail;
        const role = String(body.role || 'Admin Familiar').trim();
        const password = String(body.password || '').trim();

        if (!targetEmail || !targetEmail.includes('@')) {
          return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
        }

        if (password) {
          const hashed = hashAccessCode(password);
          await sql`
            INSERT INTO portal_admins (email, name, role, access_code, active)
            VALUES (${targetEmail}, ${name}, ${role}, ${hashed}, TRUE)
            ON CONFLICT (email)
            DO UPDATE SET
              name = EXCLUDED.name,
              role = EXCLUDED.role,
              access_code = EXCLUDED.access_code,
              active = TRUE
          `;
        } else {
          await sql`
            UPDATE portal_admins
            SET name = ${name}, role = ${role}
            WHERE email = ${targetEmail}
          `;
        }

        await sql`
          INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
          VALUES (
            'ACCESO_ACTUALIZADO',
            ${currentAdmin.email},
            ${`Permisos o clave actualizados para el correo ${targetEmail} (${role}).`},
            'Definitivo (Neon Postgres)',
            ${Date.now()}
          )
        `;

        const admins = await sql`
          SELECT email, name, role, active, last_login AS "lastLogin"
          FROM portal_admins
          ORDER BY created_at ASC
        `;
        return res.status(200).json({ ok: true, admins });
      }

      if (type === 'toggle_admin') {
        const targetEmail = String(body.targetEmail || '').trim().toLowerCase();
        const active = Boolean(body.active);

        if (targetEmail === currentAdmin.email && !active) {
          return res.status(400).json({
            error: 'No puedes suspender tu propio correo mientras tienes la sesión abierta.'
          });
        }

        await sql`UPDATE portal_admins SET active = ${active} WHERE email = ${targetEmail}`;
        await sql`
          INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
          VALUES (
            'ACCESO_ESTADO',
            ${currentAdmin.email},
            ${`Acceso ${active ? 'reactivado' : 'suspendido'} para ${targetEmail}.`},
            'Definitivo (Neon Postgres)',
            ${Date.now()}
          )
        `;

        const admins = await sql`
          SELECT email, name, role, active, last_login AS "lastLogin"
          FROM portal_admins
          ORDER BY created_at ASC
        `;
        return res.status(200).json({ ok: true, admins });
      }

      if (type === 'delete_admin') {
        const targetEmail = String(body.targetEmail || '').trim().toLowerCase();
        if (targetEmail === currentAdmin.email) {
          return res.status(400).json({
            error: 'No puedes eliminar tu propio correo con sesión activa.'
          });
        }

        await sql`DELETE FROM portal_admins WHERE email = ${targetEmail}`;
        await sql`
          INSERT INTO portal_admin_logs (action, actor, detail, storage, created_at)
          VALUES (
            'ACCESO_ELIMINADO',
            ${currentAdmin.email},
            ${`Correo ${targetEmail} eliminado de la lista de accesos.`},
            'Definitivo (Neon Postgres)',
            ${Date.now()}
          )
        `;

        const admins = await sql`
          SELECT email, name, role, active, last_login AS "lastLogin"
          FROM portal_admins
          ORDER BY created_at ASC
        `;
        return res.status(200).json({ ok: true, admins });
      }

      return res.status(400).json({ error: 'Operación no reconocida' });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (error) {
    console.error('Error en Neon API:', error);
    return res.status(500).json({ error: error.message || 'Error interno conectando con Neon' });
  }
}