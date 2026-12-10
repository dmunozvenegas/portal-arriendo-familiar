import React, { useState, useEffect, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  collection,
  addDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import {
  Home,
  Play,
  Pause,
  Camera,
  CheckCircle2,
  MessageCircle,
  FileText,
  Users,
  Settings,
  Upload,
  Copy,
  Check,
  MapPin,
  Bed,
  Bath,
  Car,
  Sparkles,
  ShieldCheck,
  X,
  ChevronLeft,
  ChevronRight,
  Printer,
  Lock,
  Unlock,
  Trash2,
  Info,
  Calendar
} from 'lucide-react';

// ============================================================================
// 1. CONFIGURACIÓN DE FIREBASE (Compatible con Variables de Vercel o directo)
// ============================================================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

const isFirebaseReady = Boolean(
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes('PEGA_AQUI') &&
  firebaseConfig.projectId
);

let db = null;
let auth = null;

if (isFirebaseReady) {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.warn('Usando modo local mientras se configura Firebase:', e);
  }
}

// ============================================================================
// 2. DATOS INICIALES BASADOS EN LAS 10 FOTOS REALES DE LA CASA
// ============================================================================
const PHOTO_SLOTS = [
  {
    id: 'cocina',
    matchKey: '13.39.28.jpeg',
    label: 'Cocina Equipada + A/C Split',
    category: 'Primer Piso',
    fallback: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
    desc: 'Cocina amoblada alto brillo con horno empotrado en torre, campana y grifería negra, cubierta tono madera, cortinas roller dúo y Aire Acondicionado Split.'
  },
  {
    id: 'living',
    matchKey: '13.39.28 (1)',
    label: 'Living-Comedor con Panel TV',
    category: 'Primer Piso',
    fallback: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    desc: 'Amplio espacio luminoso con porcelanato brillante, panel de TV flotante con soporte metálico instalado y gran ventanal con cortina roller dúo.'
  },
  {
    id: 'pasillo',
    matchKey: '13.39.29',
    label: 'Pasillo y Salida a Patio',
    category: 'Exterior y Accesos',
    fallback: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    desc: 'Conexión directa hacia el patio exterior con excelente entrada de luz natural.'
  },
  {
    id: 'dorm1',
    matchKey: '13.39.30',
    label: 'Dormitorio Principal',
    category: 'Segundo Piso',
    fallback: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
    desc: 'Piso flotante madera cálida, triple ventana con cortinas roller dúo instaladas e iluminación LED empotrada.'
  },
  {
    id: 'dorm2',
    matchKey: '13.39.31.jpeg',
    label: 'Segundo Dormitorio',
    category: 'Segundo Piso',
    fallback: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
    desc: 'Excelente iluminación natural, piso flotante impecable y cortinas roller dúo listas para usar.'
  },
  {
    id: 'dorm3',
    matchKey: '13.39.31 (1)',
    label: 'Tercer Dormitorio / Home Office',
    category: 'Segundo Piso',
    fallback: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
    desc: 'Tres ventanales verticales con roller dúo, ideal para dormitorio juvenil o escritorio de teletrabajo.'
  },
  {
    id: 'bano1',
    matchKey: '13.39.32',
    label: 'Baño Cabina Hidromasaje',
    category: 'Baños',
    fallback: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
    desc: 'Baño moderno equipado con cabina de ducha curva con jets de hidromasaje, piso look madera y mueble vanitorio.'
  },
  {
    id: 'escalera',
    matchKey: '13.39.33',
    label: 'Escalera en Madera',
    category: 'Accesos y Bodega',
    fallback: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
    desc: 'Escalera al segundo piso con peldaños revestidos en madera y muros recién pintados.'
  },
  {
    id: 'bano2',
    matchKey: '13.39.34',
    label: 'Segundo Baño con Tina',
    category: 'Baños',
    fallback: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=80',
    desc: 'Baño completo con tina, cerámica muro completo, ventana de ventilación natural y vanitorio.'
  },
  {
    id: 'bodega',
    matchKey: '13.39.40',
    label: 'Bodega Bajo Escalera',
    category: 'Accesos y Bodega',
    fallback: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80',
    desc: 'Amplio espacio de bodega interior cerrada con iluminación y piso cerámico para almacenaje.'
  }
];

const TOUR_STATIONS = [
  {
    id: 'st_cocina',
    photoId: 'cocina',
    title: '1. Cocina Equipada + A/C',
    summary: 'Climatización Split, horno empotrado en torre, campana negra y muebles alto brillo.',
    hotspots: [
      { x: 12, y: 20, title: 'Aire Acondicionado Split', detail: 'Equipo climatizador frío/calor instalado en primer nivel.' },
      { x: 37, y: 52, title: 'Horno en Torre y Campana', detail: 'Horno empotrado a altura ergonómica, espacio microondas y campana negra.' },
      { x: 74, y: 54, title: 'Grifería Negra + Cubierta Madera', detail: 'Lavaplatos con monomando alto flexible y amplios muebles.' }
    ]
  },
  {
    id: 'st_living',
    photoId: 'living',
    title: '2. Living con Panel TV',
    summary: 'Mueble panel de TV flotante instalado, piso porcelanato y ventanal con roller dúo.',
    hotspots: [
      { x: 48, y: 42, title: 'Panel de TV + Soporte Metálico', detail: 'Mueble aéreo con repisas inferiores y brazo soporte de TV listo para usar.' },
      { x: 86, y: 48, title: 'Cortinas Roller Dúo', detail: 'Control de luz y privacidad instalado en todo el ventanal.' }
    ]
  },
  {
    id: 'st_dormitorios',
    photoId: 'dorm1',
    title: '3. Dormitorios (2° Piso)',
    summary: '3 habitaciones luminosas con piso flotante madera y todas sus cortinas roller dúo.',
    hotspots: [
      { x: 25, y: 34, title: 'Cortinas Roller Dúo Instaladas', detail: 'Ahorro inmediato: todas las ventanas cuentan con cortinas nuevas.' },
      { x: 52, y: 78, title: 'Piso Flotante Madera', detail: 'Terminación cálida, térmica y de fácil limpieza en todo el segundo nivel.' }
    ]
  },
  {
    id: 'st_bano1',
    photoId: 'bano1',
    title: '4. Baño Hidromasaje',
    summary: 'Cabina de ducha cerrada con columna de hidromasaje y segundo baño completo con tina.',
    hotspots: [
      { x: 43, y: 38, title: 'Cabina con Hidromasaje', detail: 'Ducha teléfono, ducha superior tipo lluvia y jets lumbares.' },
      { x: 70, y: 80, title: 'Piso Look Madera', detail: 'Diseño cálido resistente a la humedad.' }
    ]
  },
  {
    id: 'st_bodega',
    photoId: 'bodega',
    title: '5. Bodega y Escalera',
    summary: 'Bodega interior cerrada bajo la escalera para máximo orden familiar.',
    hotspots: [
      { x: 52, y: 55, title: 'Bodega Interior Cerrada', detail: 'Ideal para guardar maletas, despensa o artículos de temporada.' }
    ]
  },
  {
    id: 'st_patio',
    photoId: 'pasillo',
    title: '6. Acceso a Patio',
    summary: 'Salida directa hacia el patio desde el pasillo interior luminoso.',
    hotspots: [
      { x: 65, y: 45, title: 'Salida Directa al Patio', detail: 'Puerta exterior con conexión al patio trasero con vegetación.' }
    ]
  }
];

const DEFAULT_CONFIG = {
  title: 'Casa Familiar 2 Pisos — Climatizada y Equipada',
  location: 'Sector Residencial Tranquilo · Trato Directo Dueño',
  price: 650000,
  status: 'Disponible',
  bedrooms: 3,
  bathrooms: 2,
  parking: 1,
  whatsapp: '56912345678',
  adminPin: '1234',
  videoUrl: '',
  requirements: [
    'Acreditar renta líquida mensual equivalente a 3 veces el valor del arriendo (se puede complementar renta familiar).',
    '3 últimas liquidaciones de sueldo (o Carpeta Tributaria SII para independientes) y 12 últimas cotizaciones de AFP.',
    'Informe comercial sin morosidades vigentes (Dicom / Equifax Platinum 360).',
    '1 mes de arriendo anticipado + 1 mes de garantía (sin pago de comisión de corretaje).',
    'Contrato notarial mínimo por 12 meses.'
  ]
};

const LEAD_STAGES = [
  'Nueva',
  'Contactado',
  'Visita Agendada',
  'Evaluando Documentos',
  'Seleccionado',
  'Descartado'
];

const DEFAULT_CONTRACT = {
  tenantName: '',
  tenantRut: '',
  tenantPhone: '',
  tenantEmail: '',
  guarantorName: '',
  guarantorRut: '',
  ownerName: '',
  ownerRut: '',
  propertyAddress: '',
  startDate: '',
  paymentDay: '5',
  durationMonths: '12',
  docs: {
    cedula: false,
    liquidaciones: false,
    afp: false,
    dicom: false,
    aval: false,
    garantia: false
  }
};

const formatCLP = (num) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(Number(num) || 0);

// Compresor ligero de fotos en navegador para carga rápida
const compressImageFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 1280;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function App() {
  const [view, setView] = useState('public'); // 'public' | 'admin'
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [adminTab, setAdminTab] = useState('leads'); // 'leads' | 'photos' | 'contract' | 'settings'

  // Datos sincronizados (Firebase o LocalStorage)
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('arriendo_config');
    return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
  });

  const [photos, setPhotos] = useState(() => {
    const saved = localStorage.getItem('arriendo_photos');
    return saved ? JSON.parse(saved) : {};
  });

  const [leads, setLeads] = useState(() => {
    const saved = localStorage.getItem('arriendo_leads');
    return saved ? JSON.parse(saved) : [];
  });

  const [contract, setContract] = useState(() => {
    const saved = localStorage.getItem('arriendo_contract');
    return saved ? { ...DEFAULT_CONTRACT, ...JSON.parse(saved) } : DEFAULT_CONTRACT;
  });

  // Estados del Tour Interactivo y Galería
  const [activeStationIdx, setActiveStationIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [galleryFilter, setGalleryFilter] = useState('Todas');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  // Formulario público
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
    visitDate: '',
    incomeRange: 'Cumple 3x canon',
    message: ''
  });
  const [formSent, setFormSent] = useState(false);
  const [uploadingMsg, setUploadingMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const bulkInputRef = useRef(null);

  // Sincronización con Firebase si está configurado
  useEffect(() => {
    if (!isFirebaseReady || !db || !auth) return;
    let unsubConfig = () => {};
    let unsubPhotos = () => {};
    let unsubLeads = () => {};
    let unsubContract = () => {};

    signInAnonymously(auth)
      .then(() => {
        unsubConfig = onSnapshot(doc(db, 'portal_arriendo', 'config'), (snap) => {
          if (snap.exists()) setConfig((prev) => ({ ...prev, ...snap.data() }));
        });
        unsubContract = onSnapshot(doc(db, 'portal_arriendo', 'contract'), (snap) => {
          if (snap.exists()) setContract((prev) => ({ ...prev, ...snap.data() }));
        });
        unsubPhotos = onSnapshot(collection(db, 'portal_arriendo_fotos'), (snap) => {
          const map = {};
          snap.forEach((d) => {
            map[d.id] = d.data().dataUrl;
          });
          if (Object.keys(map).length > 0) setPhotos(map);
        });
        unsubLeads = onSnapshot(collection(db, 'portal_arriendo_consultas'), (snap) => {
          const list = [];
          snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setLeads(list);
        });
      })
      .catch((err) => console.warn('Error Auth Firebase:', err));

    return () => {
      unsubConfig();
      unsubPhotos();
      unsubLeads();
      unsubContract();
    };
  }, []);

  // Recorrido automático del Tour Interactivo
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveHotspot(null);
      setActiveStationIdx((prev) => (prev + 1) % TOUR_STATIONS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const getPhotoSrc = (slotId) => {
    if (photos[slotId]) return photos[slotId];
    const slot = PHOTO_SLOTS.find((s) => s.id === slotId);
    return slot ? slot.fallback : PHOTO_SLOTS[0].fallback;
  };

  // Guardar configuración
  const saveConfig = async (nextConfig) => {
    setConfig(nextConfig);
    localStorage.setItem('arriendo_config', JSON.stringify(nextConfig));
    if (isFirebaseReady && db) {
      await setDoc(doc(db, 'portal_arriendo', 'config'), nextConfig, { merge: true });
    }
  };

  // Guardar contrato
  const saveContract = async (nextContract) => {
    setContract(nextContract);
    localStorage.setItem('arriendo_contract', JSON.stringify(nextContract));
    if (isFirebaseReady && db) {
      await setDoc(doc(db, 'portal_arriendo', 'contract'), nextContract, { merge: true });
    }
  };

  // Subida masiva inteligente de las 10 fotos de WhatsApp
  const handleBulkUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingMsg(`Optimizando y guardando ${files.length} foto(s)...`);

    const updated = { ...photos };
    const usedSlots = new Set();

    for (const file of files) {
      const name = file.name.toLowerCase();
      // Buscar coincidencia exacta con los nombres de WhatsApp
      let targetSlot = PHOTO_SLOTS.find((s) => {
        if (s.id === 'living' && name.includes('13.39.28') && name.includes('(1)')) return true;
        if (s.id === 'cocina' && name.includes('13.39.28') && !name.includes('(1)')) return true;
        if (s.id === 'dorm3' && name.includes('13.39.31') && name.includes('(1)')) return true;
        if (s.id === 'dorm2' && name.includes('13.39.31') && !name.includes('(1)')) return true;
        return name.includes(s.matchKey.toLowerCase());
      });

      if (!targetSlot) {
        targetSlot = PHOTO_SLOTS.find((s) => !usedSlots.has(s.id)) || PHOTO_SLOTS[0];
      }
      usedSlots.add(targetSlot.id);

      const compressed = await compressImageFile(file);
      updated[targetSlot.id] = compressed;

      if (isFirebaseReady && db) {
        await setDoc(doc(db, 'portal_arriendo_fotos', targetSlot.id), {
          dataUrl: compressed,
          updatedAt: Date.now()
        });
      }
    }

    setPhotos(updated);
    try {
      localStorage.setItem('arriendo_photos', JSON.stringify(updated));
    } catch {
      // Si supera cuota de localStorage, queda en memoria/Firebase
    }
    setUploadingMsg(`¡${files.length} foto(s) cargadas correctamente en el Tour y Galería!`);
    setTimeout(() => setUploadingMsg(''), 4000);
  };

  const handleSingleSlotUpload = async (slotId, file) => {
    if (!file) return;
    setUploadingMsg('Procesando imagen...');
    const compressed = await compressImageFile(file);
    const updated = { ...photos, [slotId]: compressed };
    setPhotos(updated);
    try {
      localStorage.setItem('arriendo_photos', JSON.stringify(updated));
    } catch {}
    if (isFirebaseReady && db) {
      await setDoc(doc(db, 'portal_arriendo_fotos', slotId), {
        dataUrl: compressed,
        updatedAt: Date.now()
      });
    }
    setUploadingMsg('¡Foto actualizada!');
    setTimeout(() => setUploadingMsg(''), 2500);
  };

  // Enviar consulta desde vista pública
  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    if (!leadForm.name || !leadForm.phone) return;
    const newLead = {
      ...leadForm,
      stage: 'Nueva',
      notes: '',
      createdAt: Date.now()
    };

    if (isFirebaseReady && db) {
      await addDoc(collection(db, 'portal_arriendo_consultas'), newLead);
    } else {
      const updated = [{ id: `local_${Date.now()}`, ...newLead }, ...leads];
      setLeads(updated);
      localStorage.setItem('arriendo_leads', JSON.stringify(updated));
    }

    setFormSent(true);
  };

  const updateLead = async (id, patch) => {
    if (isFirebaseReady && db && !String(id).startsWith('local_')) {
      await updateDoc(doc(db, 'portal_arriendo_consultas', id), patch);
    } else {
      const updated = leads.map((l) => (l.id === id ? { ...l, ...patch } : l));
      setLeads(updated);
      localStorage.setItem('arriendo_leads', JSON.stringify(updated));
    }
  };

  const removeLead = async (id) => {
    if (isFirebaseReady && db && !String(id).startsWith('local_')) {
      await deleteDoc(doc(db, 'portal_arriendo_consultas', id));
    } else {
      const updated = leads.filter((l) => l.id !== id);
      setLeads(updated);
      localStorage.setItem('arriendo_leads', JSON.stringify(updated));
    }
  };

  // Imprimir borrador de contrato chileno
  const openPrintableContract = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html lang="es-CL">
      <head>
        <meta charset="utf-8" />
        <title>Borrador Contrato de Arrendamiento</title>
        <style>
          body { font-family: Georgia, serif; max-width: 780px; margin: 40px auto; padding: 0 24px; color: #111; line-height: 1.6; }
          h1 { text-align: center; font-size: 20px; text-transform: uppercase; border-bottom: 2px solid #111; padding-bottom: 12px; }
          .clause { margin-bottom: 16px; text-align: justify; }
          .signatures { display: flex; justify-content: space-between; margin-top: 80px; text-align: center; }
          .sig-box { width: 42%; border-top: 1px solid #111; padding-top: 8px; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <button onclick="window.print()" style="background:#059669;color:#fff;border:none;padding:10px 18px;border-radius:6px;cursor:pointer;margin-bottom:20px;font-family:sans-serif;font-weight:bold;">
          Imprimir o Guardar como PDF
        </button>
        <h1>Contrato de Arrendamiento de Vivienda Urbana<br/><small style="font-size:13px;font-weight:normal;">(Regido por Ley N° 18.101 y Ley N° 21.461)</small></h1>
        <p class="clause"><strong>COMPARECE:</strong> Por una parte, como ARRENDADOR(A), don/doña <strong>${contract.ownerName || '_______________________'}</strong>, RUT <strong>${contract.ownerRut || '_______________'}</strong>; y por la otra, como ARRENDATARIO(A), don/doña <strong>${contract.tenantName || '_______________________'}</strong>, RUT <strong>${contract.tenantRut || '_______________'}</strong>, teléfono ${contract.tenantPhone || '___________'}, correo ${contract.tenantEmail || '___________'}${contract.guarantorName ? `, actuando como CODEUDOR SOLIDARIO Y AVAL don/doña <strong>${contract.guarantorName}</strong>, RUT <strong>${contract.guarantorRut || '___________'}</strong>` : ''}.</p>
        <p class="clause"><strong>PRIMERO (Propiedad):</strong> El arrendador da en arrendamiento la vivienda ubicada en <strong>${contract.propertyAddress || config.location}</strong>, destinada exclusivamente a habitación familiar.</p>
        <p class="clause"><strong>SEGUNDO (Inventario y Equipamiento Incluido):</strong> La propiedad se entrega en óptimo estado de conservación, incluyendo: Aire Acondicionado Split en primer nivel, cocina amoblada con horno empotrado en torre, campana extractora y grifería monomando negra, panel de TV flotante con soporte metálico instalado en living, cortinas roller dúo instaladas en ventanales y dormitorios, baño con cabina de ducha hidromasaje, segundo baño completo con tina y bodega bajo escalera.</p>
        <p class="clause"><strong>TERCERO (Renta y Pago):</strong> El canon mensual de arriendo es de <strong>${formatCLP(config.price)}</strong>, pagadero anticipadamente dentro de los primeros <strong>${contract.paymentDay || '5'}</strong> días de cada mes, reajustable anualmente según variación del IPC.</p>
        <p class="clause"><strong>CUARTO (Garantía):</strong> El arrendatario entrega en este acto un mes de garantía equivalente a <strong>${formatCLP(config.price)}</strong> para responder por eventuales deterioros o cuentas de servicios básicos pendientes.</p>
        <p class="clause"><strong>QUINTO (Plazo y Restitución - Ley 21.461):</strong> El presente contrato tendrá una duración de <strong>${contract.durationMonths || '12'} meses</strong> a contar del <strong>${contract.startDate || '___/___/202_'}</strong>, renovable tácitamente salvo aviso con 60 días de anticipación. Las partes dejan constancia del procedimiento monitorio de cobro de rentas y restitución establecido en la Ley N° 21.461.</p>
        <div class="signatures">
          <div class="sig-box"><strong>ARRENDADOR(A)</strong><br/>${contract.ownerName || 'Firma y RUT'}</div>
          <div class="sig-box"><strong>ARRENDATARIO(A)</strong><br/>${contract.tenantName || 'Firma y RUT'}</div>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  };

  const currentStation = TOUR_STATIONS[activeStationIdx];
  const categories = ['Todas', ...Array.from(new Set(PHOTO_SLOTS.map((s) => s.category)))];
  const filteredPhotos =
    galleryFilter === 'Todas' ? PHOTO_SLOTS : PHOTO_SLOTS.filter((s) => s.category === galleryFilter);

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://portal-arriendo-familiar.vercel.app';

  const fbMarketplaceCopy = `🏡 ARRIENDO CASA FAMILIAR 2 PISOS — TRATO DIRECTO DUEÑO (SIN COMISIÓN)
📍 ${config.location}
💰 Canon mensual: ${formatCLP(config.price)}

✨ Equipamiento destacado incluido:
✅ ${config.bedrooms} Dormitorios con piso flotante y todas las cortinas Roller Dúo instaladas
✅ Cocina equipada con horno empotrado en torre, campana negra y Aire Acondicionado Split
✅ Living-comedor con porcelanato y panel de TV flotante + soporte instalado
✅ ${config.bathrooms} Baños completos (cabina con hidromasaje + segundo baño con tina)
✅ Bodega cerrada bajo escalera y acceso a patio

🎥 Recorre la casa habitación por habitación en nuestro Tour Interactivo, revisa requisitos y agenda visita aquí:
👉 ${siteUrl}`;

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2500);
  };

  const uploadedCount = Object.keys(photos).length;

  return (
    <div className="min-h-screen bg-stone-50 text-slate-800 font-sans">
      {/* BARRA SUPERIOR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-sm">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 leading-tight text-sm sm:text-base">
                Portal Arriendo Familiar
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Trato directo · Sin comisión
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                config.status === 'Disponible'
                  ? 'bg-emerald-100 text-emerald-800'
                  : config.status === 'En Evaluación'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
              {config.status}
            </span>

            <button
              onClick={() => setView(view === 'public' ? 'admin' : 'public')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                view === 'admin'
                  ? 'bg-slate-900 text-white'
                  : 'bg-stone-100 hover:bg-stone-200 text-slate-700'
              }`}
            >
              {view === 'admin' ? (
                <>
                  <Home className="w-4 h-4" /> Ver Vista Pública
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Admin Familiar
                  {leads.filter((l) => l.stage === 'Nueva').length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-emerald-600 text-white">
                      {leads.filter((l) => l.stage === 'Nueva').length}
                    </span>
                  )}
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* VISTA PÚBLICA (PARA INTERESADOS DESDE FACEBOOK Y WHATSAPP)            */}
      {/* ===================================================================== */}
      {view === 'public' && (
        <main className="max-w-6xl mx-auto px-4 py-6 sm:py-10 space-y-12">
          {/* HERO PRINCIPAL */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-stone-200 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {config.status}
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                  0% Comisión de Corretaje
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {config.title}
              </h1>

              <p className="text-slate-600 flex items-center gap-1.5 text-sm sm:text-base">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                {config.location}
              </p>

              <div className="pt-1 flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-emerald-700">
                  {formatCLP(config.price)}
                </span>
                <span className="text-sm text-slate-500">/ mes</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center gap-2.5">
                  <Bed className="w-5 h-5 text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-500">Dormitorios</p>
                    <p className="font-bold text-sm">{config.bedrooms} con Roller</p>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center gap-2.5">
                  <Bath className="w-5 h-5 text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-500">Baños</p>
                    <p className="font-bold text-sm">{config.bathrooms} Completos</p>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center gap-2.5">
                  <Car className="w-5 h-5 text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-500">Estacionamiento</p>
                    <p className="font-bold text-sm">{config.parking} Vehículo</p>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-500">Climatización</p>
                    <p className="font-bold text-sm">A/C Split</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-3">
                <a
                  href="#tour-interactivo"
                  className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm flex items-center gap-2 shadow-sm transition"
                >
                  <Play className="w-4 h-4" /> Iniciar Tour Interactivo
                </a>
                <a
                  href="#agendar-visita"
                  className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center gap-2 transition"
                >
                  <Calendar className="w-4 h-4" /> Postular / Agendar Visita
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden aspect-4/3 shadow-md border border-stone-200 bg-stone-100">
                <img
                  src={getPhotoSrc('cocina')}
                  alt="Vista principal cocina equipada"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-slate-900/80 backdrop-blur text-white p-3 rounded-xl text-xs flex items-center justify-between">
                  <span>Incluye A/C Split, Horno en Torre y Cortinas Roller Dúo</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold">
                    6 Estaciones
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* TOUR EN VIDEO INTERACTIVO POR ESTACIONES */}
          <section id="tour-interactivo" className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Recorrido Virtual Guiado
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Tour Interactivo por Habitaciones
                </h2>
                <p className="text-sm text-slate-600">
                  Selecciona cada ambiente o toca los puntos luminosos sobre la imagen para revisar el equipamiento incluido.
                </p>
              </div>
              <button
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                className={`self-start px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition ${
                  isAutoPlaying
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-emerald-700 text-white hover:bg-emerald-800'
                }`}
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="w-4 h-4" /> Pausar Recorrido
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Reproducir Tour Guiado
                  </>
                )}
              </button>
            </div>

            {/* Selector de estaciones */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {TOUR_STATIONS.map((st, idx) => (
                <button
                  key={st.id}
                  onClick={() => {
                    setActiveStationIdx(idx);
                    setActiveHotspot(null);
                    setIsAutoPlaying(false);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                    activeStationIdx === idx
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {st.title}
                </button>
              ))}
            </div>

            {/* Visor Interactivo con Hotspots */}
            <div className="bg-slate-950 rounded-3xl overflow-hidden shadow-lg border border-slate-800">
              <div className="relative aspect-16/10 sm:aspect-16/9 max-h-[540px] w-full overflow-hidden bg-slate-900">
                {config.videoUrl && activeStationIdx === 0 ? (
                  <video
                    src={config.videoUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <img
                    src={getPhotoSrc(currentStation.photoId)}
                    alt={currentStation.title}
                    className={`w-full h-full object-cover transition-transform duration-1000 ${
                      isAutoPlaying ? 'scale-105' : 'scale-100'
                    }`}
                  />
                )}

                {/* Puntos interactivos (Hotspots) */}
                {currentStation.hotspots.map((hs, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveHotspot(activeHotspot === i ? null : i)}
                    style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                    title={hs.title}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg ring-4 ring-white/80 group-hover:scale-110 transition">
                      +
                    </span>
                  </button>
                ))}

                {/* Tarjeta flotante del Hotspot */}
                {activeHotspot !== null && currentStation.hotspots[activeHotspot] && (
                  <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md bg-white/95 backdrop-blur text-slate-900 p-4 rounded-2xl shadow-xl border border-emerald-200">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase text-emerald-700">
                          Detalle del Equipamiento
                        </p>
                        <h4 className="font-bold text-base">
                          {currentStation.hotspots[activeHotspot].title}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1">
                          {currentStation.hotspots[activeHotspot].detail}
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveHotspot(null)}
                        className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-lg">{currentStation.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300">{currentStation.summary}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActiveHotspot(null);
                      setActiveStationIdx((prev) => (prev - 1 + TOUR_STATIONS.length) % TOUR_STATIONS.length);
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Anterior
                  </button>
                  <button
                    onClick={() => {
                      setActiveHotspot(null);
                      setActiveStationIdx((prev) => (prev + 1) % TOUR_STATIONS.length);
                    }}
                    className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    Siguiente <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* GALERÍA COMPLETA DE LAS 10 FOTOS */}
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Galería Fotográfica por Ambientes
                </h2>
                <p className="text-sm text-slate-600">
                  Haz clic en cualquier fotografía para ampliarla en pantalla completa.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      galleryFilter === cat
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white border border-stone-200 text-slate-700 hover:bg-stone-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPhotos.map((slot) => {
                const fullIndex = PHOTO_SLOTS.findIndex((s) => s.id === slot.id);
                return (
                  <div
                    key={slot.id}
                    onClick={() => setLightboxIdx(fullIndex)}
                    className="group bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-xs hover:shadow-md transition cursor-pointer"
                  >
                    <div className="aspect-4/3 overflow-hidden bg-stone-100 relative">
                      <img
                        src={getPhotoSrc(slot.id)}
                        alt={slot.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-medium">
                        {slot.category}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-slate-900 text-sm">{slot.label}</h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{slot.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* REQUISITOS + FORMULARIO DE AGENDAMIENTO Y CONSULTAS */}
          <section id="agendar-visita" className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-700" />
                Requisitos de Arriendo
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Al ser trato directo con la familia propietaria, ahorras el 50% de comisión habitual de corretaje. Solicitamos documentación estándar para tranquilidad de ambas partes:
              </p>
              <ul className="space-y-3">
                {config.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Solicitar Visita o Hacer una Consulta
              </h2>
              <p className="text-sm text-slate-600 mt-1 mb-5">
                Déjanos tus datos de contacto para coordinar una visita a la propiedad por WhatsApp o teléfono.
              </p>

              {formSent ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="font-bold text-lg text-emerald-950">
                    ¡Recibimos tu solicitud correctamente!
                  </h3>
                  <p className="text-sm text-emerald-800">
                    Tus datos quedaron registrados en el panel familiar. También puedes escribirnos directo por WhatsApp para confirmar horario:
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <a
                      href={`https://wa.me/${config.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Hola, soy ${leadForm.name}. Acabo de completar mi consulta en el portal por la casa en arriendo (${formatCLP(
                          config.price
                        )}) y me gustaría coordinar visita.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" /> Hablar por WhatsApp Ahora
                    </a>
                    <button
                      onClick={() => {
                        setFormSent(false);
                        setLeadForm({
                          name: '',
                          phone: '',
                          email: '',
                          visitDate: '',
                          incomeRange: 'Cumple 3x canon',
                          message: ''
                        });
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-sm font-medium cursor-pointer"
                    >
                      Enviar otra consulta
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nombre y Apellido *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Carolina Pérez"
                        value={leadForm.name}
                        onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        WhatsApp / Teléfono *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+56 9 8765 4321"
                        value={leadForm.phone}
                        onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        placeholder="correo@ejemplo.cl"
                        value={leadForm.email}
                        onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Disponibilidad para Visita
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Sábado en la mañana"
                        value={leadForm.visitDate}
                        onChange={(e) => setLeadForm({ ...leadForm, visitDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Situación Documental / Renta
                    </label>
                    <select
                      value={leadForm.incomeRange}
                      onChange={(e) => setLeadForm({ ...leadForm, incomeRange: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                    >
                      <option value="Cumple 3x canon individual">
                        Cumplo renta 3x de forma individual + documentos al día
                      </option>
                      <option value="Complementa renta en pareja/familia">
                        Complementamos renta familiar (3x) + documentos al día
                      </option>
                      <option value="Independiente con carpeta tributaria">
                        Independiente con Carpeta Tributaria SII
                      </option>
                      <option value="Consulta general">Solo deseo hacer una consulta previa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mensaje o Consulta
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Cuéntanos cuántas personas vivirían en la casa o cualquier duda..."
                      value={leadForm.message}
                      onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition cursor-pointer"
                  >
                    Enviar Solicitud de Visita
                  </button>
                </form>
              )}
            </div>
          </section>
        </main>
      )}

      {/* ===================================================================== */}
      {/* PANEL DE ADMINISTRACIÓN FAMILIAR                                      */}
      {/* ===================================================================== */}
      {view === 'admin' && (
        <main className="max-w-6xl mx-auto px-4 py-8">
          {!adminUnlocked ? (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-stone-200 shadow-sm text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">Acceso Admin Familiar</h2>
              <p className="text-xs text-slate-500">
                Ingresa el PIN familiar para gestionar interesados, subir las 10 fotos y emitir contratos (PIN inicial: <strong>1234</strong>).
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (pinInput === config.adminPin) {
                    setAdminUnlocked(true);
                  } else {
                    alert('PIN incorrecto');
                  }
                }}
                className="space-y-3"
              >
                <input
                  type="password"
                  placeholder="Ingresa PIN"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 text-center text-lg tracking-widest"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm cursor-pointer"
                >
                  Entrar al Panel
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Aviso de Estado de Conexión */}
              <div
                className={`p-3.5 rounded-2xl text-xs flex flex-wrap items-center justify-between gap-2 border ${
                  isFirebaseReady
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <Info className="w-4 h-4 shrink-0" />
                  {isFirebaseReady
                    ? 'Conectado en tiempo real a Firebase Cloud (las fotos y consultas se ven en todos los dispositivos).'
                    : 'Modo Local Activo: Para sincronizar consultas entre distintos celulares desde Facebook, agrega tus variables VITE_FIREBASE_* en Vercel.'}
                </span>
                <button
                  onClick={() => setAdminUnlocked(false)}
                  className="underline font-semibold cursor-pointer flex items-center gap-1"
                >
                  <Unlock className="w-3.5 h-3.5" /> Bloquear Admin
                </button>
              </div>

              {/* Navegación Admin */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'leads', label: `Interesados (${leads.length})`, icon: Users },
                  { id: 'photos', label: `10 Fotos WhatsApp (${uploadedCount}/10)`, icon: Camera },
                  { id: 'contract', label: 'Contrato y Documentos', icon: FileText },
                  { id: 'settings', label: 'Editar Ficha y Kit Facebook', icon: Settings }
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setAdminTab(t.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition ${
                        adminTab === t.id
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-white border border-stone-200 text-slate-700 hover:bg-stone-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" /> {t.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: CRM INTERESADOS */}
              {adminTab === 'leads' && (
                <div className="space-y-4">
                  {leads.length === 0 ? (
                    <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 space-y-2">
                      <Users className="w-10 h-10 text-slate-400 mx-auto" />
                      <h3 className="font-bold text-slate-800">Aún no hay consultas registradas</h3>
                      <p className="text-xs text-slate-500">
                        Cuando compartas el enlace en Facebook Marketplace o WhatsApp, cada interesado aparecerá aquí.
                      </p>
                    </div>
                  ) : (
                    leads.map((lead) => (
                      <div
                        key={lead.id}
                        className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-base text-slate-900">{lead.name}</h3>
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                {lead.stage}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Tel: <strong>{lead.phone}</strong> · {lead.email || 'Sin email'} · Visita:{' '}
                              <strong>{lead.visitDate || 'Por coordinar'}</strong>
                            </p>
                            <p className="text-xs text-emerald-800 font-medium mt-1">
                              Perfil: {lead.incomeRange}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={lead.stage}
                              onChange={(e) => updateLead(lead.id, { stage: e.target.value })}
                              className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50"
                            >
                              {LEAD_STAGES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <a
                              href={`https://wa.me/${String(lead.phone).replace(/\D/g, '')}?text=${encodeURIComponent(
                                `Hola ${lead.name}, te escribo por tu consulta en nuestro portal de arriendo de la casa (${formatCLP(
                                  config.price
                                )}). ¿Coordinamos visita?`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>

                            <button
                              onClick={() => {
                                saveContract({
                                  ...contract,
                                  tenantName: lead.name,
                                  tenantPhone: lead.phone,
                                  tenantEmail: lead.email || ''
                                });
                                setAdminTab('contract');
                              }}
                              className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                            >
                              Pasar a Contrato
                            </button>

                            <button
                              onClick={() => removeLead(lead.id)}
                              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                              title="Eliminar consulta"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {lead.message && (
                          <p className="text-xs sm:text-sm bg-stone-50 p-3 rounded-xl border border-stone-200 text-slate-700">
                            “{lead.message}”
                          </p>
                        )}

                        <div>
                          <input
                            type="text"
                            placeholder="Agregar nota interna de la familia (ej: visitó el sábado, excelente perfil)..."
                            defaultValue={lead.notes || ''}
                            onBlur={(e) => updateLead(lead.id, { notes: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 2: CARGADOR INTELIGENTE DE LAS 10 FOTOS DE WHATSAPP */}
              {adminTab === 'photos' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 border-2 border-dashed border-emerald-400 text-center space-y-3">
                    <Upload className="w-10 h-10 text-emerald-700 mx-auto" />
                    <h3 className="font-extrabold text-lg text-slate-900">
                      Cargador Masivo Inteligente (10 Fotos de WhatsApp)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
                      Selecciona las 10 fotos juntas desde tu Mac o celular. El sistema reconoce automáticamente los nombres originales (`13.39.28` a `13.39.40`), las optimiza y las ubica en su estación del Tour Interactivo.
                    </p>
                    <input
                      ref={bulkInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleBulkUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => bulkInputRef.current?.click()}
                      className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm cursor-pointer shadow-sm"
                    >
                      Seleccionar las 10 Fotos Juntas
                    </button>
                    {uploadingMsg && (
                      <p className="text-xs font-bold text-emerald-700 pt-1">{uploadingMsg}</p>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {PHOTO_SLOTS.map((slot) => (
                      <div
                        key={slot.id}
                        className="bg-white rounded-2xl p-3 border border-stone-200 space-y-2"
                      >
                        <div className="aspect-4/3 rounded-xl overflow-hidden bg-stone-100 relative">
                          <img
                            src={getPhotoSrc(slot.id)}
                            alt={slot.label}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                              photos[slot.id]
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {photos[slot.id] ? 'Foto Real Cargada' : 'Referencial'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-xs text-slate-900">{slot.label}</p>
                            <p className="text-[11px] text-slate-400">Archivo: *{slot.matchKey}</p>
                          </div>
                          <label className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-semibold cursor-pointer">
                            Cambiar
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleSingleSlotUpload(slot.id, e.target.files?.[0])}
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: CONTRATOS Y CHECKLIST CHILE */}
              {adminTab === 'contract' && (
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
                    <h3 className="font-extrabold text-lg text-slate-900">
                      Carpeta Documental del Candidato
                    </h3>
                    {[
                      { k: 'cedula', label: 'Cédula de Identidad vigente (ambos lados)' },
                      { k: 'liquidaciones', label: '3 últimas liquidaciones o Carpeta Tributaria' },
                      { k: 'afp', label: 'Certificado 12 últimas cotizaciones AFP' },
                      { k: 'dicom', label: 'Informe Dicom / Equifax Platinum 360 sin mora' },
                      { k: 'aval', label: 'Documentación de Aval / Codeudor Solidario' },
                      { k: 'garantia', label: 'Transferencia Mes de Arriendo + Mes de Garantía' }
                    ].map((item) => (
                      <label
                        key={item.k}
                        className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(contract.docs?.[item.k])}
                          onChange={(e) =>
                            saveContract({
                              ...contract,
                              docs: { ...contract.docs, [item.k]: e.target.checked }
                            })
                          }
                          className="w-4 h-4 accent-emerald-700"
                        />
                        <span className="text-xs sm:text-sm font-medium text-slate-800">
                          {item.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-lg text-slate-900">
                        Datos para Borrador de Contrato (Ley 21.461)
                      </h3>
                      <button
                        onClick={openPrintableContract}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-4 h-4" /> Generar Contrato PDF
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        placeholder="Nombre Arrendador (Tu Familiar)"
                        value={contract.ownerName}
                        onChange={(e) => saveContract({ ...contract, ownerName: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="RUT Arrendador"
                        value={contract.ownerRut}
                        onChange={(e) => saveContract({ ...contract, ownerRut: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Dirección exacta de la propiedad"
                        value={contract.propertyAddress}
                        onChange={(e) =>
                          saveContract({ ...contract, propertyAddress: e.target.value })
                        }
                        className="sm:col-span-2 px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Nombre Arrendatario Seleccionado"
                        value={contract.tenantName}
                        onChange={(e) => saveContract({ ...contract, tenantName: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="RUT Arrendatario"
                        value={contract.tenantRut}
                        onChange={(e) => saveContract({ ...contract, tenantRut: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Nombre Aval (opcional)"
                        value={contract.guarantorName}
                        onChange={(e) =>
                          saveContract({ ...contract, guarantorName: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="RUT Aval (opcional)"
                        value={contract.guarantorRut}
                        onChange={(e) =>
                          saveContract({ ...contract, guarantorRut: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        type="date"
                        value={contract.startDate}
                        onChange={(e) => saveContract({ ...contract, startDate: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Duración en meses (ej: 12)"
                        value={contract.durationMonths}
                        onChange={(e) =>
                          saveContract({ ...contract, durationMonths: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: CONFIGURACIÓN Y KIT FACEBOOK MARKETPLACE */}
              {adminTab === 'settings' && (
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-stone-200 space-y-3">
                    <h3 className="font-extrabold text-lg text-slate-900">
                      Datos de la Publicación
                    </h3>
                    <div>
                      <label className="text-xs font-bold text-slate-600">Título Principal</label>
                      <input
                        value={config.title}
                        onChange={(e) => saveConfig({ ...config, title: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">Comuna / Sector</label>
                      <input
                        value={config.location}
                        onChange={(e) => saveConfig({ ...config, location: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-600">
                          Valor Mensual (CLP)
                        </label>
                        <input
                          type="number"
                          value={config.price}
                          onChange={(e) => saveConfig({ ...config, price: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600">Estado</label>
                        <select
                          value={config.status}
                          onChange={(e) => saveConfig({ ...config, status: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1 bg-white"
                        >
                          <option value="Disponible">Disponible</option>
                          <option value="En Evaluación">En Evaluación</option>
                          <option value="Arrendada">Arrendada</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-600">
                          WhatsApp Familiar (con 569)
                        </label>
                        <input
                          value={config.whatsapp}
                          onChange={(e) => saveConfig({ ...config, whatsapp: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600">PIN Admin</label>
                        <input
                          value={config.adminPin}
                          onChange={(e) => saveConfig({ ...config, adminPin: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600">
                        URL Video MP4 Opcional (para Estación 1)
                      </label>
                      <input
                        placeholder="https://.../recorrido.mp4"
                        value={config.videoUrl}
                        onChange={(e) => saveConfig({ ...config, videoUrl: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-lg text-slate-900">
                        Texto Listo para Facebook Marketplace
                      </h3>
                      <button
                        onClick={() => copyText('fb', fbMarketplaceCopy)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedKey === 'fb' ? (
                          <>
                            <Check className="w-4 h-4" /> ¡Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" /> Copiar Anuncio
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap text-xs bg-stone-50 p-4 rounded-2xl border border-stone-200 text-slate-700 font-sans">
                      {fbMarketplaceCopy}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* LIGHTBOX PANTALLA COMPLETA */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-4xl w-full space-y-3">
            <img
              src={getPhotoSrc(PHOTO_SLOTS[lightboxIdx].id)}
              alt={PHOTO_SLOTS[lightboxIdx].label}
              className="max-h-[78vh] mx-auto rounded-2xl object-contain"
            />
            <div className="flex items-center justify-between text-white px-2">
              <div>
                <p className="font-bold">{PHOTO_SLOTS[lightboxIdx].label}</p>
                <p className="text-xs text-slate-300">{PHOTO_SLOTS[lightboxIdx].desc}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + PHOTO_SLOTS.length) % PHOTO_SLOTS.length)
                  }
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % PHOTO_SLOTS.length)}
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}