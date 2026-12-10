import React, { useState, useEffect, useRef } from 'react';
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
  Calendar,
  Activity,
  Database,
  HardDrive,
  UserCheck,
  RefreshCw,
  Navigation,
  ExternalLink,
  Mail,
  KeyRound,
  UserPlus
} from 'lucide-react';

// ============================================================================
// 1. DATOS DE LAS 10 FOTOS REALES Y 6 ESTACIONES DEL TOUR INTERACTIVO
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
  mapQuery: 'San Pedro de la Paz, Chile',
  mapZoom: 15,
  nearbyPlaces: [
    'Locomoción colectiva y vías principales a pocos minutos',
    'Cercano a supermercados, farmacias y comercio local',
    'Barrio residencial familiar, próximo a colegios y áreas verdes'
  ],
  price: 650000,
  status: 'Disponible',
  bedrooms: 3,
  bathrooms: 2,
  parking: 1,
  whatsapp: '56912345678',
  videoUrl: '',
  requirements: [
    'Acreditar renta líquida mensual equivalente a 3 veces el valor del arriendo (se puede complementar renta familiar).',
    '3 últimas liquidaciones de sueldo (o Carpeta Tributaria SII para independientes) y 12 últimas cotizaciones de AFP.',
    'Informe comercial sin morosidades vigentes (Dicom / Equifax Platinum 360).',
    '1 mes de arriendo anticipado + 1 mes de garantía (sin pago de comisión de corretaje).',
    'Contrato notarial mínimo por 12 meses.'
  ]
};

const DEFAULT_LOCAL_ADMINS = [
  {
    email: 'diego.munoz.venegas@gmail.com',
    name: 'Diego Muñoz Venegas',
    role: 'Administrador',
    active: true,
    localCode: '1234'
  },
  {
    email: 'pamela.venegasmoya@gmail.com',
    name: 'Pamela Venegas Moya',
    role: 'Propietaria / Admin',
    active: true,
    localCode: '1234'
  }
];

const INITIAL_TEST_LOGS = [
  {
    id: 'log_seed_prueba',
    action: 'CONTROL_ACCESO_ACTIVO',
    actor: 'sistema@local',
    detail: 'Lista blanca configurada para diego.munoz.venegas@gmail.com y pamela.venegasmoya@gmail.com.',
    storage: 'Local (Esperando Neon)',
    createdAt: Date.now()
  }
];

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
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(Number(num) || 0);

const formatDateTime = (ts) =>
  ts
    ? new Intl.DateTimeFormat('es-CL', {
        dateStyle: 'short',
        timeStyle: 'short'
      }).format(new Date(Number(ts)))
    : 'Sin ingresos aún';

const buildMapEmbedUrl = (rawQuery, zoom = 15) => {
  const clean = String(rawQuery || '').trim();
  if (!clean) {
    return `https://maps.google.com/maps?q=Chile&t=&z=5&ie=UTF8&iwloc=&output=embed`;
  }
  const iframeMatch = clean.match(/src=["']([^"']+)["']/i);
  if (iframeMatch && iframeMatch[1]) {
    return iframeMatch[1];
  }
  if (clean.startsWith('https://www.google.com/maps/embed')) {
    return clean;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(clean)}&t=&z=${Number(zoom) || 15}&ie=UTF8&iwloc=&output=embed`;
};

const buildMapExternalUrl = (rawQuery, fallbackLocation) => {
  const clean = String(rawQuery || fallbackLocation || 'Chile').trim();
  if (clean.includes('<iframe') || clean.startsWith('https://www.google.com/maps/embed')) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackLocation || 'Chile')}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clean)}`;
};

const compressImageFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 1150;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        if (dataUrl.length > 750000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.58);
        }
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function App() {
  const [view, setView] = useState('public');
  const [neonConnected, setNeonConnected] = useState(false);
  const [loadingCloud, setLoadingCloud] = useState(true);

  // Autenticación por correo autorizado
  const [adminToken, setAdminToken] = useState(
    () => localStorage.getItem('arriendo_admin_token') || ''
  );
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('arriendo_admin_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [adminTab, setAdminTab] = useState('photos');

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

  const [adminLogs, setAdminLogs] = useState(() => {
    const saved = localStorage.getItem('arriendo_admin_logs');
    return saved ? JSON.parse(saved) : INITIAL_TEST_LOGS;
  });

  const [adminsList, setAdminsList] = useState(() => {
    const saved = localStorage.getItem('arriendo_local_admins');
    return saved ? JSON.parse(saved) : DEFAULT_LOCAL_ADMINS;
  });

  // Formulario para autorizar nuevos correos o cambiar claves
  const [newAdminForm, setNewAdminForm] = useState({
    targetEmail: '',
    name: '',
    role: 'Admin Familiar',
    password: ''
  });
  const [passwordEditEmail, setPasswordEditEmail] = useState(null);
  const [passwordEditValue, setPasswordEditValue] = useState('');

  const [activeStationIdx, setActiveStationIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [galleryFilter, setGalleryFilter] = useState('Todas');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
    visitDate: '',
    incomeRange: 'Cumple 3x canon individual',
    message: ''
  });
  const [formSent, setFormSent] = useState(false);
  const [uploadingMsg, setUploadingMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [savedToast, setSavedToast] = useState('');
  const bulkInputRef = useRef(null);

  const adminUnlocked = Boolean(adminToken && currentAdmin);

  const callNeonApi = async (payload, tokenOverride) => {
    const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
    const headers = { 'Content-Type': 'application/json' };
    if (activeToken) {
      headers.Authorization = `Bearer ${activeToken}`;
    }

    const res = await fetch('/api/portal', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('API Neon no disponible en modo local');
    }

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Error en la operación');
    }
    return data;
  };

  const fetchFromNeon = async (tokenOverride) => {
    setLoadingCloud(true);
    const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
    try {
      const headers = {};
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }

      const res = await fetch('/api/portal', { headers });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        setNeonConnected(false);
        setLoadingCloud(false);
        return;
      }

      const data = await res.json();
      if (!data.connected) {
        setNeonConnected(false);
        setLoadingCloud(false);
        return;
      }

      setNeonConnected(true);

      // Si tenía un token guardado pero su correo fue revocado o expiró, cerrar sesión
      if (activeToken && !data.authenticated) {
        setAdminToken('');
        setCurrentAdmin(null);
        localStorage.removeItem('arriendo_admin_token');
        localStorage.removeItem('arriendo_admin_profile');
      }

      if (data.currentAdmin) {
        setCurrentAdmin(data.currentAdmin);
        localStorage.setItem('arriendo_admin_profile', JSON.stringify(data.currentAdmin));
      }

      if (data.config) {
        const mergedConfig = { ...DEFAULT_CONFIG, ...data.config };
        setConfig(mergedConfig);
        localStorage.setItem('arriendo_config', JSON.stringify(mergedConfig));
      }
      if (data.contract) {
        const mergedContract = { ...DEFAULT_CONTRACT, ...data.contract };
        setContract(mergedContract);
        localStorage.setItem('arriendo_contract', JSON.stringify(mergedContract));
      }
      if (data.photos && Object.keys(data.photos).length > 0) {
        setPhotos(data.photos);
        try {
          localStorage.setItem('arriendo_photos', JSON.stringify(data.photos));
        } catch {}
      }
      if (Array.isArray(data.leads)) {
        setLeads(data.leads);
      }
      if (Array.isArray(data.logs) && data.logs.length > 0) {
        setAdminLogs(data.logs);
      }
      if (Array.isArray(data.admins) && data.admins.length > 0) {
        setAdminsList(data.admins);
      }
    } catch {
      setNeonConnected(false);
    } finally {
      setLoadingCloud(false);
    }
  };

  useEffect(() => {
    fetchFromNeon();
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveHotspot(null);
      setActiveStationIdx((prev) => (prev + 1) % TOUR_STATIONS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const showToast = (msg) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(''), 3200);
  };

  const appendAdminLog = async (action, detail) => {
    const actorEmail = currentAdmin?.email || 'admin@local';
    const entry = {
      action,
      actor: actorEmail,
      detail,
      storage: neonConnected ? 'Definitivo (Neon Postgres)' : 'Local (Este Navegador)',
      createdAt: Date.now()
    };

    if (neonConnected && adminToken) {
      try {
        const resp = await callNeonApi({ type: 'append_log', entry });
        if (resp?.log) {
          setAdminLogs((prev) => [resp.log, ...prev]);
          return;
        }
      } catch (err) {
        console.warn('Respaldo local de log:', err);
      }
    }

    setAdminLogs((prev) => {
      const updated = [{ id: `local_log_${Date.now()}`, ...entry }, ...prev].slice(0, 80);
      localStorage.setItem('arriendo_admin_logs', JSON.stringify(updated));
      return updated;
    });
  };

  const getPhotoSrc = (slotId) => {
    if (photos[slotId]) return photos[slotId];
    const slot = PHOTO_SLOTS.find((s) => s.id === slotId);
    return slot ? slot.fallback : PHOTO_SLOTS[0].fallback;
  };

  // INICIO DE SESIÓN CON CORREO AUTORIZADO
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    const cleanEmail = loginEmail.trim().toLowerCase();
    const cleanPass = loginPassword;

    try {
      if (neonConnected) {
        const resp = await callNeonApi(
          { type: 'admin_login', email: cleanEmail, password: cleanPass },
          ''
        );
        setAdminToken(resp.token);
        setCurrentAdmin(resp.admin);
        localStorage.setItem('arriendo_admin_token', resp.token);
        localStorage.setItem('arriendo_admin_profile', JSON.stringify(resp.admin));
        setLoginPassword('');
        await fetchFromNeon(resp.token);
      } else {
        // Respaldo si se prueba localmente sin DATABASE_URL
        const found = adminsList.find((a) => a.email.toLowerCase() === cleanEmail);
        if (!found || !found.active) {
          throw new Error('Este correo electrónico no tiene permisos para acceder al panel.');
        }
        if ((found.localCode || '1234') !== cleanPass) {
          throw new Error('Clave de acceso incorrecta.');
        }
        const localProfile = { email: found.email, name: found.name, role: found.role };
        setAdminToken('local_session_token');
        setCurrentAdmin(localProfile);
        localStorage.setItem('arriendo_admin_token', 'local_session_token');
        localStorage.setItem('arriendo_admin_profile', JSON.stringify(localProfile));
        setLoginPassword('');
      }
    } catch (err) {
      setLoginError(err.message || 'No fue posible iniciar sesión.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    if (adminUnlocked) {
      await appendAdminLog('LOGOUT_ADMIN', `Cierre de sesión de ${currentAdmin?.email}.`);
    }
    setAdminToken('');
    setCurrentAdmin(null);
    localStorage.removeItem('arriendo_admin_token');
    localStorage.removeItem('arriendo_admin_profile');
  };

  // GESTIÓN DE CORREOS AUTORIZADOS
  const handleAddOrUpdateAdmin = async (e) => {
    e.preventDefault();
    const targetEmail = newAdminForm.targetEmail.trim().toLowerCase();
    if (!targetEmail || !newAdminForm.password) return;

    try {
      if (neonConnected) {
        const resp = await callNeonApi({
          type: 'upsert_admin',
          ...newAdminForm,
          targetEmail
        });
        if (resp?.admins) setAdminsList(resp.admins);
        await fetchFromNeon();
      } else {
        const next = [
          ...adminsList.filter((a) => a.email !== targetEmail),
          {
            email: targetEmail,
            name: newAdminForm.name || targetEmail,
            role: newAdminForm.role,
            active: true,
            localCode: newAdminForm.password
          }
        ];
        setAdminsList(next);
        localStorage.setItem('arriendo_local_admins', JSON.stringify(next));
      }
      setNewAdminForm({ targetEmail: '', name: '', role: 'Admin Familiar', password: '' });
      showToast(`Acceso habilitado para ${targetEmail}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleChangeAdminPassword = async (adminItem) => {
    if (!passwordEditValue.trim()) return;
    try {
      if (neonConnected) {
        const resp = await callNeonApi({
          type: 'upsert_admin',
          targetEmail: adminItem.email,
          name: adminItem.name,
          role: adminItem.role,
          password: passwordEditValue.trim()
        });
        if (resp?.admins) setAdminsList(resp.admins);
        await fetchFromNeon();
      } else {
        const next = adminsList.map((a) =>
          a.email === adminItem.email ? { ...a, localCode: passwordEditValue.trim() } : a
        );
        setAdminsList(next);
        localStorage.setItem('arriendo_local_admins', JSON.stringify(next));
      }
      setPasswordEditEmail(null);
      setPasswordEditValue('');
      showToast(`Clave actualizada para ${adminItem.email}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleAdmin = async (adminItem) => {
    try {
      if (neonConnected) {
        const resp = await callNeonApi({
          type: 'toggle_admin',
          targetEmail: adminItem.email,
          active: !adminItem.active
        });
        if (resp?.admins) setAdminsList(resp.admins);
      } else {
        if (adminItem.email === currentAdmin?.email) {
          alert('No puedes suspender tu propio correo en uso.');
          return;
        }
        const next = adminsList.map((a) =>
          a.email === adminItem.email ? { ...a, active: !a.active } : a
        );
        setAdminsList(next);
        localStorage.setItem('arriendo_local_admins', JSON.stringify(next));
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteAdmin = async (targetEmail) => {
    if (!window.confirm(`¿Quitar el acceso al portal para ${targetEmail}?`)) return;
    try {
      if (neonConnected) {
        const resp = await callNeonApi({ type: 'delete_admin', targetEmail });
        if (resp?.admins) setAdminsList(resp.admins);
      } else {
        if (targetEmail === currentAdmin?.email) {
          alert('No puedes eliminar tu propio correo activo.');
          return;
        }
        const next = adminsList.filter((a) => a.email !== targetEmail);
        setAdminsList(next);
        localStorage.setItem('arriendo_local_admins', JSON.stringify(next));
      }
      showToast(`Acceso revocado para ${targetEmail}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const persistConfig = async (nextConfig, logNote) => {
    setConfig(nextConfig);
    localStorage.setItem('arriendo_config', JSON.stringify(nextConfig));
    if (neonConnected) {
      await callNeonApi({ type: 'save_state', key: 'config', data: nextConfig });
    }
    if (logNote) {
      await appendAdminLog('FICHA_Y_UBICACION', logNote);
      showToast('Ficha y ubicación guardadas definitivamente en Neon');
    }
  };

  const persistContract = async (nextContract, logNote) => {
    setContract(nextContract);
    localStorage.setItem('arriendo_contract', JSON.stringify(nextContract));
    if (neonConnected) {
      await callNeonApi({ type: 'save_state', key: 'contract', data: nextContract });
    }
    if (logNote) {
      await appendAdminLog('CONTRATO_ACTUALIZADO', logNote);
      showToast('Contrato guardado en Neon');
    }
  };

  const handleBulkUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingMsg(`Optimizando y guardando ${files.length} foto(s) en Neon...`);

    const updated = { ...photos };
    const usedSlots = new Set();
    let totalKB = 0;

    for (const file of files) {
      const name = file.name.toLowerCase();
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
      const sizeKB = Math.round((compressed.length * 3) / 4 / 1024);
      totalKB += sizeKB;
      updated[targetSlot.id] = compressed;

      if (neonConnected) {
        await callNeonApi({
          type: 'save_photo',
          slotId: targetSlot.id,
          slotLabel: targetSlot.label,
          dataUrl: compressed,
          sizeKB
        });
      }
    }

    setPhotos(updated);
    try {
      localStorage.setItem('arriendo_photos', JSON.stringify(updated));
    } catch {}

    await appendAdminLog(
      'FOTOS_ALMACENADAS',
      `Cargó ${files.length} fotografía(s) (${totalKB} KB optimizados).`
    );

    setUploadingMsg(
      neonConnected
        ? `¡${files.length} foto(s) almacenadas en Neon por ${currentAdmin?.email}!`
        : `¡${files.length} foto(s) cargadas localmente!`
    );
    setTimeout(() => setUploadingMsg(''), 4500);
  };

  const handleSingleSlotUpload = async (slotId, file) => {
    if (!file) return;
    setUploadingMsg('Guardando imagen en Neon...');
    const slot = PHOTO_SLOTS.find((s) => s.id === slotId);
    const compressed = await compressImageFile(file);
    const sizeKB = Math.round((compressed.length * 3) / 4 / 1024);

    const updated = { ...photos, [slotId]: compressed };
    setPhotos(updated);
    try {
      localStorage.setItem('arriendo_photos', JSON.stringify(updated));
    } catch {}

    if (neonConnected) {
      await callNeonApi({
        type: 'save_photo',
        slotId,
        slotLabel: slot?.label || slotId,
        dataUrl: compressed,
        sizeKB
      });
    }

    await appendAdminLog(
      'FOTO_INDIVIDUAL',
      `Reemplazó fotografía "${slot?.label || slotId}" (${sizeKB} KB).`
    );

    setUploadingMsg('¡Fotografía almacenada!');
    setTimeout(() => setUploadingMsg(''), 2500);
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    if (!leadForm.name || !leadForm.phone) return;
    const newLead = {
      ...leadForm,
      stage: 'Nueva',
      notes: '',
      createdAt: Date.now()
    };

    if (neonConnected) {
      const resp = await callNeonApi({ type: 'create_lead', lead: newLead }, '');
      if (resp?.lead && adminUnlocked) {
        setLeads((prev) => [resp.lead, ...prev]);
      }
    } else {
      const updated = [{ id: `local_${Date.now()}`, ...newLead }, ...leads];
      setLeads(updated);
      localStorage.setItem('arriendo_leads', JSON.stringify(updated));
    }

    setFormSent(true);
  };

  const updateLead = async (id, patch, leadName = '') => {
    const updated = leads.map((l) => (l.id === id ? { ...l, ...patch } : l));
    setLeads(updated);
    localStorage.setItem('arriendo_leads', JSON.stringify(updated));

    if (neonConnected && !String(id).startsWith('local_')) {
      await callNeonApi({ type: 'update_lead', id, patch });
    }
    if (patch.stage) {
      await appendAdminLog(
        'CRM_ETAPA',
        `Movió a "${leadName || id}" a etapa "${patch.stage}".`
      );
    }
  };

  const removeLead = async (id, leadName = '') => {
    const updated = leads.filter((l) => l.id !== id);
    setLeads(updated);
    localStorage.setItem('arriendo_leads', JSON.stringify(updated));

    if (neonConnected && !String(id).startsWith('local_')) {
      await callNeonApi({ type: 'delete_lead', id });
    }
    await appendAdminLog('CRM_ELIMINADO', `Eliminó consulta de "${leadName || id}".`);
  };

  const openPrintableContract = async () => {
    await appendAdminLog(
      'BORRADOR_CONTRATO_PDF',
      `Generó borrador imprimible para arrendatario "${contract.tenantName || 'Sin nombre'}".`
    );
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
        <button onclick="window.print()" style="background:#047857;color:#fff;border:none;padding:10px 18px;border-radius:6px;cursor:pointer;margin-bottom:20px;font-family:sans-serif;font-weight:bold;">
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
    galleryFilter === 'Todas'
      ? PHOTO_SLOTS
      : PHOTO_SLOTS.filter((s) => s.category === galleryFilter);

  const nearbyList = Array.isArray(config.nearbyPlaces)
    ? config.nearbyPlaces.filter((line) => String(line).trim() !== '')
    : DEFAULT_CONFIG.nearbyPlaces;

  const activeMapQuery = config.mapQuery || config.location;
  const mapEmbedUrl = buildMapEmbedUrl(activeMapQuery, config.mapZoom);
  const mapExternalUrl = buildMapExternalUrl(activeMapQuery, config.location);

  const siteUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://portal-arriendo-familiar.vercel.app';

  const fbMarketplaceCopy = `🏡 ARRIENDO CASA FAMILIAR 2 PISOS — TRATO DIRECTO DUEÑO (SIN COMISIÓN)
📍 ${config.location}
💰 Canon mensual: ${formatCLP(config.price)}

✨ Equipamiento destacado incluido:
✅ ${config.bedrooms} Dormitorios con piso flotante y todas las cortinas Roller Dúo instaladas
✅ Cocina equipada con horno empotrado en torre, campana negra y Aire Acondicionado Split
✅ Living-comedor con porcelanato y panel de TV flotante + soporte instalado
✅ ${config.bathrooms} Baños completos (cabina con hidromasaje + segundo baño con tina)
✅ Bodega cerrada bajo escalera y acceso a patio

🗺️ Entorno y conectividad:
${nearbyList.map((p) => `• ${p}`).join('\n')}

🎥 Recorre la casa habitación por habitación en nuestro Tour Interactivo, revisa el mapa del sector y agenda visita aquí:
👉 ${siteUrl}`;

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2500);
  };

  const uploadedCount = Object.keys(photos).length;

  return (
    <div className="min-h-screen bg-stone-50 text-slate-800 font-sans">
      {/* BARRA SUPERIOR SOBRIA */}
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
                  {adminUnlocked && leads.filter((l) => l.stage === 'Nueva').length > 0 && (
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
      {/* VISTA PÚBLICA                                                         */}
      {/* ===================================================================== */}
      {view === 'public' && (
        <main className="max-w-6xl mx-auto px-4 py-6 sm:py-10 space-y-12">
          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-stone-200 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {config.status}
                </span>
                <span className="px-3 py-1 rounded-full bg-stone-100 text-slate-700 text-xs font-semibold">
                  0% Comisión de Corretaje
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {config.title}
              </h1>

              <a
                href="#ubicacion"
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-700 text-sm sm:text-base transition group"
              >
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="underline decoration-stone-300 group-hover:decoration-emerald-600 underline-offset-4">
                  {config.location}
                </span>
                <span className="text-xs font-semibold text-emerald-700 ml-1">Ver mapa →</span>
              </a>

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
                  href="#ubicacion"
                  className="px-4 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 font-semibold text-sm flex items-center gap-2 transition"
                >
                  <MapPin className="w-4 h-4 text-emerald-700" /> Ubicación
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

          {/* TOUR INTERACTIVO */}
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
                  Selecciona cada ambiente o toca los puntos sobre la imagen para revisar el equipamiento incluido.
                </p>
              </div>
              <button
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                className={`self-start px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition ${
                  isAutoPlaying
                    ? 'bg-slate-900 text-white'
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
                      setActiveStationIdx(
                        (prev) => (prev - 1 + TOUR_STATIONS.length) % TOUR_STATIONS.length
                      );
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

          {/* GALERÍA COMPLETA */}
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

          {/* UBICACIÓN REFERENCIAL Y CONECTIVIDAD */}
          <section
            id="ubicacion"
            className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs grid lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                <Navigation className="w-3.5 h-3.5" /> Ubicación y Entorno
              </span>

              <h2 className="text-2xl font-extrabold text-slate-900">
                {config.location}
              </h2>

              <p className="text-xs sm:text-sm text-slate-600">
                Por seguridad familiar, el mapa muestra el <strong>sector referencial</strong> de la propiedad. La numeración exacta se envía directamente por WhatsApp al confirmar tu visita.
              </p>

              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Conectividad y Servicios Cercanos
                </p>
                <ul className="space-y-2">
                  {nearbyList.map((place, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 bg-stone-50 p-2.5 rounded-xl border border-stone-200/80"
                    >
                      <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{place}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={mapExternalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition"
                >
                  <ExternalLink className="w-4 h-4 text-emerald-700" /> Abrir sector en Google Maps
                </a>
                <a
                  href="#agendar-visita"
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition"
                >
                  <Calendar className="w-4 h-4" /> Solicitar Dirección y Visita
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-xs bg-stone-100 aspect-16/11 sm:aspect-16/10">
                <iframe
                  title="Mapa de ubicación referencial"
                  src={mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </section>

          {/* REQUISITOS + FORMULARIO */}
          <section id="agendar-visita" className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-700" />
                Requisitos de Arriendo
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Trato directo, sin cobro de comisión de corretaje:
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
                Déjanos tus datos de contacto para coordinar una visita a la propiedad por WhatsApp.
              </p>

              {formSent ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="font-bold text-lg text-emerald-950">
                    ¡Recibimos tu solicitud correctamente!
                  </h3>
                  <p className="text-sm text-emerald-800">
                    Tus datos quedaron registrados en el panel familiar. También puedes escribirnos directo por WhatsApp:
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <a
                      href={`https://wa.me/${config.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Hola, soy ${leadForm.name}. Acabo de completar mi consulta en el portal por la casa en arriendo en ${config.location} (${formatCLP(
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
                          incomeRange: 'Cumple 3x canon individual',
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
      {/* PANEL DE ADMINISTRACIÓN RESTRINGIDO POR CORREOS AUTORIZADOS           */}
      {/* ===================================================================== */}
      {view === 'admin' && (
        <main className="max-w-6xl mx-auto px-4 py-8">
          {!adminUnlocked ? (
            <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">Acceso Restringido</h2>
                <p className="text-xs text-slate-500">
                  Ingresa con tu correo electrónico autorizado y tu clave personal para administrar la propiedad.
                </p>
              </div>

              {loginError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Correo Electrónico Autorizado
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="nombre@gmail.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Clave Personal de Acceso
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm cursor-pointer transition"
                >
                  {loginLoading ? 'Verificando permisos...' : 'Ingresar al Panel Familiar'}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Barra de Estado de Sesión Autorizada */}
              <div
                className={`p-4 rounded-2xl text-xs flex flex-wrap items-center justify-between gap-3 border ${
                  neonConnected
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-center gap-2.5 font-medium">
                  {neonConnected ? (
                    <Database className="w-4 h-4 text-emerald-700 shrink-0" />
                  ) : (
                    <HardDrive className="w-4 h-4 text-amber-700 shrink-0" />
                  )}
                  <span>
                    {loadingCloud
                      ? 'Sincronizando permisos y datos con Neon...'
                      : neonConnected
                      ? `Sesión verificada en Neon Postgres (${currentAdmin?.role || 'Admin'}).`
                      : 'Modo Local Activo (Conecta DATABASE_URL en Vercel para validación en servidor).'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => fetchFromNeon()}
                    className="px-2.5 py-1 rounded-lg bg-white/80 border border-stone-200 font-semibold text-slate-700 flex items-center gap-1 cursor-pointer hover:bg-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sincronizar
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-stone-200 font-bold text-slate-800">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                    {currentAdmin?.email}
                  </span>
                  <button
                    onClick={handleAdminLogout}
                    className="underline font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Unlock className="w-3.5 h-3.5" /> Cerrar sesión
                  </button>
                </div>
              </div>

              {savedToast && (
                <div className="p-3 rounded-xl bg-emerald-700 text-white text-xs font-bold text-center">
                  {savedToast}
                </div>
              )}

              {/* Pestañas del Panel */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'photos', label: `10 Fotos WhatsApp (${uploadedCount}/10)`, icon: Camera },
                  { id: 'leads', label: `Interesados (${leads.length})`, icon: Users },
                  { id: 'contract', label: 'Contrato y Documentos', icon: FileText },
                  { id: 'settings', label: 'Ubicación, Ficha y Facebook', icon: Settings },
                  { id: 'access', label: `Accesos (${adminsList.length})`, icon: KeyRound },
                  { id: 'logs', label: `Log Admin (${adminLogs.length})`, icon: Activity }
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

              {/* TAB 1: FOTOS EN NEON */}
              {adminTab === 'photos' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-6 border-2 border-dashed border-emerald-400 text-center space-y-3">
                    <Upload className="w-10 h-10 text-emerald-700 mx-auto" />
                    <h3 className="font-extrabold text-lg text-slate-900">
                      Carga Definitiva en Neon (`portal_photos`)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
                      Selecciona las 10 fotos juntas (`13.39.28` a `13.39.40`). Cada carga quedará registrada a nombre de <strong>{currentAdmin?.email}</strong>.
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
                      Seleccionar y Guardar las 10 Fotos en Neon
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
                                : 'bg-stone-200 text-slate-700'
                            }`}
                          >
                            {photos[slot.id]
                              ? neonConnected
                                ? 'Guardada en Neon'
                                : 'Guardada Local'
                              : 'Referencial'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-xs text-slate-900">{slot.label}</p>
                            <p className="text-[11px] text-slate-400">slot_id: {slot.id}</p>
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

              {/* TAB 2: CRM INTERESADOS */}
              {adminTab === 'leads' && (
                <div className="space-y-4">
                  {leads.length === 0 ? (
                    <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 space-y-2">
                      <Users className="w-10 h-10 text-slate-400 mx-auto" />
                      <h3 className="font-bold text-slate-800">Aún no hay consultas en `portal_leads`</h3>
                      <p className="text-xs text-slate-500">
                        Cada formulario enviado desde la vista pública aparecerá aquí para los correos autorizados.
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
                              onChange={(e) =>
                                updateLead(lead.id, { stage: e.target.value }, lead.name)
                              }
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
                                persistContract(
                                  {
                                    ...contract,
                                    tenantName: lead.name,
                                    tenantPhone: lead.phone,
                                    tenantEmail: lead.email || ''
                                  },
                                  `Traspasó al candidato "${lead.name}" a ficha de contrato.`
                                );
                                setAdminTab('contract');
                              }}
                              className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                            >
                              Pasar a Contrato
                            </button>

                            <button
                              onClick={() => removeLead(lead.id, lead.name)}
                              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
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

                        <input
                          type="text"
                          placeholder="Nota interna familiar..."
                          defaultValue={lead.notes || ''}
                          onBlur={(e) => updateLead(lead.id, { notes: e.target.value }, lead.name)}
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50"
                        />
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: CONTRATOS */}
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
                            persistContract(
                              {
                                ...contract,
                                docs: { ...contract.docs, [item.k]: e.target.checked }
                              },
                              `Marcó documento "${item.label}" como ${
                                e.target.checked ? 'recibido' : 'pendiente'
                              }.`
                            )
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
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
                        placeholder="Nombre Arrendador(a)"
                        value={contract.ownerName}
                        onChange={(e) => setContract({ ...contract, ownerName: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="RUT Arrendador(a)"
                        value={contract.ownerRut}
                        onChange={(e) => setContract({ ...contract, ownerRut: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Dirección exacta de la propiedad (Privada para el contrato)"
                        value={contract.propertyAddress}
                        onChange={(e) =>
                          setContract({ ...contract, propertyAddress: e.target.value })
                        }
                        className="sm:col-span-2 px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Nombre Arrendatario Seleccionado"
                        value={contract.tenantName}
                        onChange={(e) => setContract({ ...contract, tenantName: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="RUT Arrendatario"
                        value={contract.tenantRut}
                        onChange={(e) => setContract({ ...contract, tenantRut: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Nombre Aval (opcional)"
                        value={contract.guarantorName}
                        onChange={(e) =>
                          setContract({ ...contract, guarantorName: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="RUT Aval (opcional)"
                        value={contract.guarantorRut}
                        onChange={(e) =>
                          setContract({ ...contract, guarantorRut: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        type="date"
                        value={contract.startDate}
                        onChange={(e) => setContract({ ...contract, startDate: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                      <input
                        placeholder="Duración en meses (ej: 12)"
                        value={contract.durationMonths}
                        onChange={(e) =>
                          setContract({ ...contract, durationMonths: e.target.value })
                        }
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                      />
                    </div>

                    <button
                      onClick={() =>
                        persistContract(
                          contract,
                          `Guardó datos contractuales para "${contract.tenantName || 'En edición'}".`
                        )
                      }
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Guardar Contrato en Neon
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: UBICACIÓN, FICHA Y FACEBOOK */}
              {adminTab === 'settings' && (
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
                    <h3 className="font-extrabold text-lg text-slate-900">
                      1. Ubicación Referencial y Mapa
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-slate-600">
                          Nombre visible del Sector / Comuna
                        </label>
                        <input
                          placeholder="Ej: Sector Lomas Coloradas, San Pedro de la Paz"
                          value={config.location}
                          onChange={(e) => setConfig({ ...config, location: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-slate-600">
                          Punto para centrar Google Maps (plaza, esquina cercana, coordenadas o iframe)
                        </label>
                        <input
                          placeholder="Ej: Av. Michimalonco con Los Claveles, San Pedro de la Paz"
                          value={config.mapQuery || ''}
                          onChange={(e) => setConfig({ ...config, mapQuery: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600">Zoom del Mapa</label>
                        <select
                          value={config.mapZoom || 15}
                          onChange={(e) =>
                            setConfig({ ...config, mapZoom: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1 bg-white"
                        >
                          <option value={13}>13 — Vista amplia de la comuna</option>
                          <option value={15}>15 — Vista de barrio / sector (Recomendado)</option>
                          <option value={16}>16 — Calles cercanas</option>
                        </select>
                      </div>
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-stone-200 h-48 bg-stone-100">
                      <iframe
                        title="Vista previa mapa admin"
                        src={mapEmbedUrl}
                        className="w-full h-full border-0"
                        loading="lazy"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-600">
                        Puntos Cercanos y Conectividad (escribe uno por línea)
                      </label>
                      <textarea
                        rows={3}
                        value={
                          Array.isArray(config.nearbyPlaces)
                            ? config.nearbyPlaces.join('\n')
                            : ''
                        }
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            nearbyPlaces: e.target.value.split('\n')
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                      />
                    </div>

                    <hr className="border-stone-200" />

                    <h3 className="font-extrabold text-lg text-slate-900">
                      2. Datos Generales de la Publicación
                    </h3>

                    <div>
                      <label className="text-xs font-bold text-slate-600">Título Principal</label>
                      <input
                        value={config.title}
                        onChange={(e) => setConfig({ ...config, title: e.target.value })}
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
                          onChange={(e) => setConfig({ ...config, price: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600">Estado</label>
                        <select
                          value={config.status}
                          onChange={(e) => setConfig({ ...config, status: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1 bg-white"
                        >
                          <option value="Disponible">Disponible</option>
                          <option value="En Evaluación">En Evaluación</option>
                          <option value="Arrendada">Arrendada</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-600">
                          WhatsApp Familiar (con 569)
                        </label>
                        <input
                          value={config.whatsapp}
                          onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600">
                          URL Video MP4 Opcional
                        </label>
                        <input
                          placeholder="https://.../recorrido.mp4"
                          value={config.videoUrl}
                          onChange={(e) => setConfig({ ...config, videoUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        persistConfig(
                          config,
                          `Actualizó ubicación ("${config.location}") y ficha (${formatCLP(
                            config.price
                          )}).`
                        )
                      }
                      className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm cursor-pointer"
                    >
                      Guardar Ubicación y Ficha en Neon
                    </button>
                  </div>

                  <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200 space-y-4 self-start">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-base text-slate-900">
                        Anuncio Facebook Marketplace
                      </h3>
                      <button
                        onClick={() => copyText('fb', fbMarketplaceCopy)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {copiedKey === 'fb' ? (
                          <>
                            <Check className="w-4 h-4" /> ¡Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" /> Copiar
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

              {/* TAB 5: CONTROL DE ACCESOS POR CORREO (`portal_admins`) */}
              {adminTab === 'access' && (
                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-900">
                        Correos Autorizados (`portal_admins`)
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Solo estos correos pueden entrar al panel familiar. Cada usuario tiene su propia clave independiente.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {adminsList.map((adm) => {
                        const isMe = adm.email === currentAdmin?.email;
                        return (
                          <div
                            key={adm.email}
                            className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-bold text-sm text-slate-900">{adm.name}</p>
                                  <span className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-[11px] font-semibold text-slate-700">
                                    {adm.role}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                      adm.active
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-rose-100 text-rose-800'
                                    }`}
                                  >
                                    {adm.active ? 'Activo' : 'Suspendido'}
                                  </span>
                                  {isMe && (
                                    <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold">
                                      Tu sesión actual
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-mono text-emerald-800 mt-0.5">
                                  {adm.email}
                                </p>
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  Último ingreso: {formatDateTime(adm.lastLogin)}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  onClick={() => {
                                    setPasswordEditEmail(
                                      passwordEditEmail === adm.email ? null : adm.email
                                    );
                                    setPasswordEditValue('');
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                                >
                                  Cambiar clave
                                </button>

                                {!isMe && (
                                  <>
                                    <button
                                      onClick={() => handleToggleAdmin(adm)}
                                      className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                                    >
                                      {adm.active ? 'Suspender' : 'Reactivar'}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteAdmin(adm.email)}
                                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                                      title="Revocar acceso"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>

                            {passwordEditEmail === adm.email && (
                              <div className="flex items-center gap-2 pt-2 border-t border-stone-200">
                                <input
                                  type="password"
                                  placeholder={`Nueva clave personal para ${adm.email}`}
                                  value={passwordEditValue}
                                  onChange={(e) => setPasswordEditValue(e.target.value)}
                                  className="flex-1 px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white"
                                />
                                <button
                                  onClick={() => handleChangeAdminPassword(adm)}
                                  className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                                >
                                  Guardar Clave
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200 space-y-4 self-start">
                    <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-emerald-700" />
                      Autorizar Nuevo Correo
                    </h3>
                    <p className="text-xs text-slate-500">
                      Agrega a otro integrante de la familia asignándole un correo específico y su clave inicial.
                    </p>

                    <form onSubmit={handleAddOrUpdateAdmin} className="space-y-3">
                      <div>
                        <label className="text-xs font-bold text-slate-600">
                          Correo Electrónico *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="familiar@gmail.com"
                          value={newAdminForm.targetEmail}
                          onChange={(e) =>
                            setNewAdminForm({ ...newAdminForm, targetEmail: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600">
                          Nombre y Apellido *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Ej: Rodrigo Venegas"
                          value={newAdminForm.name}
                          onChange={(e) =>
                            setNewAdminForm({ ...newAdminForm, name: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600">Rol</label>
                        <select
                          value={newAdminForm.role}
                          onChange={(e) =>
                            setNewAdminForm({ ...newAdminForm, role: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1 bg-white"
                        >
                          <option value="Propietaria / Admin">Propietaria / Admin</option>
                          <option value="Administrador">Administrador</option>
                          <option value="Admin Familiar">Admin Familiar</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600">
                          Clave Personal Inicial *
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="Asignar clave..."
                          value={newAdminForm.password}
                          onChange={(e) =>
                            setNewAdminForm({ ...newAdminForm, password: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm mt-1"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        Guardar Correo en Lista Blanca
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 6: LOG ADMIN EN NEON */}
              {adminTab === 'logs' && (
                <div className="bg-white rounded-3xl p-6 border border-stone-200 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-emerald-700" />
                        Bitácora `portal_admin_logs` por Correo
                      </h3>
                      <p className="text-xs text-slate-500">
                        Audita qué correo ingresó, intentos bloqueados de terceros y cambios en la propiedad.
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        appendAdminLog(
                          'VERIFICACION_ADMIN',
                          `Prueba de bitácora registrada por ${currentAdmin?.email}.`
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer self-start"
                    >
                      + Registrar Evento de Prueba
                    </button>
                  </div>

                  <div className="divide-y divide-stone-200 border border-stone-200 rounded-2xl overflow-hidden">
                    {adminLogs.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white hover:bg-stone-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-md font-bold ${
                                String(item.action).includes('BLOQUEADO') ||
                                String(item.action).includes('INCORRECTA')
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-emerald-100 text-emerald-900'
                              }`}
                            >
                              {item.action}
                            </span>
                            <span className="font-bold font-mono text-slate-800">{item.actor}</span>
                            <span className="text-slate-400">· {formatDateTime(item.createdAt)}</span>
                          </div>
                          <p className="text-slate-600">{item.detail}</p>
                        </div>

                        <span
                          className={`self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                            String(item.storage).includes('Neon')
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {item.storage}
                        </span>
                      </div>
                    ))}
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