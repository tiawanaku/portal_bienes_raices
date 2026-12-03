// Capa de datos del MVP (mock determinístico + localStorage).
// CONTRATO compartido por todos los equipos: no cambiar firmas sin avisar al Scrum Master.
import { CIUDADES } from './ciudades.js';

export const OPERACIONES = ['venta', 'alquiler', 'anticretico', 'remate', 'proyecto'];
export const TIPOS = ['casa', 'departamento', 'terreno', 'local', 'oficina'];
export const TIPO_CAMBIO = 6.96; // Bs por USD (oficial BCB)

// PRNG determinístico para que los datos semilla sean estables
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(591);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const between = (a, b) => Math.round(a + rnd() * (b - a));

export const CONSTRUCTORAS = [
  { id: 'c1', nombre: 'Andes Construcciones S.R.L.', ciudad: 'La Paz', fundada: 2004, proyectosEntregados: 23, color: '#c0392b', descripcion: 'Edificios residenciales en la zona Sur de La Paz con certificación sísmica.' },
  { id: 'c2', nombre: 'Oriente Desarrollos', ciudad: 'Santa Cruz', fundada: 2011, proyectosEntregados: 17, color: '#16a085', descripcion: 'Condominios cerrados y torres en Equipetrol y el Urubó.' },
  { id: 'c3', nombre: 'Valle Verde Inmobiliaria', ciudad: 'Cochabamba', fundada: 2008, proyectosEntregados: 12, color: '#2e86de', descripcion: 'Viviendas sostenibles y urbanizaciones en el valle cochabambino.' },
  { id: 'c4', nombre: 'Capital Blanca Constructora', ciudad: 'Sucre', fundada: 2015, proyectosEntregados: 6, color: '#8e44ad', descripcion: 'Departamentos modernos respetando el patrimonio de la Capital.' },
];

const TITULOS = {
  casa: ['Casa familiar con jardín', 'Casa de 2 plantas', 'Residencia con piscina', 'Casa en condominio cerrado'],
  departamento: ['Departamento con vista panorámica', 'Departamento a estrenar', 'Monoambiente amoblado', 'Penthouse con terraza'],
  terreno: ['Terreno plano con papeles al día', 'Lote en urbanización', 'Terreno esquinero', 'Terreno para proyecto'],
  local: ['Local comercial sobre avenida', 'Local en galería'],
  oficina: ['Oficina en edificio corporativo', 'Oficina amoblada'],
};

function precioPara(tipo, operacion, m2) {
  const base = { casa: 900, departamento: 1100, terreno: 180, local: 1300, oficina: 1200 }[tipo] * m2;
  if (operacion === 'alquiler') return { monto: Math.round((base * 0.005 * TIPO_CAMBIO) / 50) * 50, moneda: 'BOB', periodo: 'mes' };
  if (operacion === 'anticretico') return { monto: Math.round((base * 0.35) / 500) * 500, moneda: 'USD' };
  return { monto: Math.round(base / 1000) * 1000, moneda: 'USD' };
}

function generarPropiedades(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    let operacion = pick(['venta', 'venta', 'alquiler', 'anticretico', 'remate', 'proyecto']);
    // Los proyectos son edificios de departamentos en la ciudad de su constructora
    const constructora = operacion === 'proyecto' ? pick(CONSTRUCTORAS) : null;
    const ciudad = constructora
      ? CIUDADES.find((c) => c.nombre.startsWith(constructora.ciudad))
      : rnd() < 0.75 ? pick(CIUDADES.slice(0, 4)) : pick(CIUDADES);
    const zona = pick(ciudad.zonas);
    const tipo = constructora ? 'departamento' : pick(['casa', 'casa', 'departamento', 'departamento', 'departamento', 'terreno', 'terreno', 'local', 'oficina']);
    if (tipo === 'terreno' && operacion === 'anticretico') operacion = 'venta';
    const m2Terreno = tipo === 'terreno' ? between(200, 2500) : tipo === 'casa' ? between(160, 600) : 0;
    const m2Construidos = tipo === 'terreno' ? 0 : between(35, 380);
    const precio = precioPara(tipo, operacion, m2Construidos || m2Terreno);
    const p = {
      id: `p${i}`,
      titulo: `${pick(TITULOS[tipo])} en ${zona.nombre}`,
      descripcion: `Inmueble ubicado en ${zona.nombre}, ${ciudad.nombre}. Cerca de colegios, mercados y transporte público. Documentación en orden, registrado en Derechos Reales.`,
      operacion,
      tipo,
      precio,
      ubicacion: {
        departamento: ciudad.departamento,
        ciudad: ciudad.nombre,
        zona: zona.nombre,
        direccion: `Calle ${between(1, 40)}, ${zona.nombre}`,
        lat: zona.lat + (rnd() - 0.5) * 0.02,
        lng: zona.lng + (rnd() - 0.5) * 0.02,
      },
      caracteristicas: {
        dormitorios: ['terreno', 'local', 'oficina'].includes(tipo) ? 0 : between(1, 5),
        banos: tipo === 'terreno' ? 0 : between(1, 4),
        m2Construidos,
        m2Terreno,
        parqueos: tipo === 'terreno' ? 0 : between(0, 3),
        antiguedad: operacion === 'proyecto' ? 0 : between(0, 30),
        amenities: ['Seguridad 24h', 'Gas domiciliario', 'Churrasquera', 'Ascensor', 'Piscina', 'Gimnasio', 'Áreas verdes'].filter(() => rnd() < 0.35),
      },
      media: {
        fotos: [],                      // vacío ⇒ los componentes generan imagen procedural
        panoramas360: rnd() < 0.6 ? [{ titulo: 'Sala', seed: i }, { titulo: 'Dormitorio', seed: i + 100 }] : [],
        videos: rnd() < 0.3 ? [{ titulo: 'Recorrido', url: '' }] : [],
      },
      publicador: { tipo: 'particular', nombre: pick(['María Quispe', 'Juan Mamani', 'Carla Rojas', 'Luis Choque', 'Ana Gutiérrez']), telefono: `+591 7${between(1000000, 9999999)}` },
      fechaPublicacion: new Date(2026, 10 - between(0, 6), between(1, 28)).toISOString(),
      destacado: rnd() < 0.2,
    };
    if (operacion === 'remate') {
      const banco = rnd() < 0.5;
      p.publicador = banco
        ? { tipo: 'banco', nombre: pick(['Banco Unión', 'BancoSol', 'Banco Mercantil Santa Cruz', 'BNB']), telefono: '+591 2 2000000' }
        : { tipo: 'juzgado', nombre: `Juzgado Público Civil ${between(1, 15)}º de ${ciudad.nombre}`, telefono: '' };
      p.remate = {
        fecha: new Date(2026, 11, between(5, 31), 10, 0).toISOString(),
        precioBase: Math.round(p.precio.monto * (0.55 + rnd() * 0.25) / 1000) * 1000,
        entidad: p.publicador.nombre,
        expediente: `EXP-${between(100, 999)}/2026`,
        garantia: 10,
        tipoRemate: banco ? 'bancario' : 'judicial',
      };
    }
    if (operacion === 'proyecto') {
      const c = constructora;
      const etapa = pick(['preventa', 'en construcción', 'entrega inmediata']);
      p.publicador = { tipo: 'constructora', nombre: c.nombre, telefono: '+591 3 3300000' };
      p.proyecto = {
        constructoraId: c.id,
        etapa,
        entrega: etapa === 'entrega inmediata' ? 'Inmediata' : `${pick(['Marzo', 'Julio', 'Diciembre'])} ${pick([2027, 2028])}`,
        pisos: between(4, 18),
        avanceObra: etapa === 'preventa' ? between(0, 10) : etapa === 'en construcción' ? between(15, 90) : 100,
        tipologias: [
          { nombre: '1 dormitorio', m2: between(45, 60), desde: between(55, 75) * 1000 },
          { nombre: '2 dormitorios', m2: between(70, 95), desde: between(80, 120) * 1000 },
          { nombre: '3 dormitorios', m2: between(110, 160), desde: between(130, 210) * 1000 },
        ],
      };
    }
    out.push(p);
  }
  return out;
}

const SEED = generarPropiedades(90);
const LS_KEY = 'inmobo.publicaciones';
const FAV_KEY = 'inmobo.favoritos';
const VISITAS_KEY = 'inmobo.visitas';

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => localStorage.setItem(k, JSON.stringify(v));

/** Todas las propiedades (semilla + publicadas por usuarios). */
export function getPropiedades() {
  return [...leer(LS_KEY, []), ...SEED];
}

export function getPropiedad(id) {
  return getPropiedades().find((p) => p.id === id);
}

/**
 * Filtra propiedades.
 * @param {{operacion?, tipo?, ciudad?, precioMin?, precioMax?, dormitorios?, q?, bounds?: {norte,sur,este,oeste}}} f
 */
export function buscar(f = {}) {
  return getPropiedades().filter((p) => {
    if (f.operacion && p.operacion !== f.operacion) return false;
    if (f.tipo && p.tipo !== f.tipo) return false;
    if (f.ciudad && p.ubicacion.ciudad !== f.ciudad) return false;
    const usd = precioUSD(p.precio);
    if (f.precioMin && usd < f.precioMin) return false;
    if (f.precioMax && usd > f.precioMax) return false;
    if (f.dormitorios && p.caracteristicas.dormitorios < f.dormitorios) return false;
    if (f.q) {
      const t = `${p.titulo} ${p.ubicacion.zona} ${p.ubicacion.ciudad}`.toLowerCase();
      if (!t.includes(String(f.q).toLowerCase())) return false;
    }
    if (f.bounds) {
      const { lat, lng } = p.ubicacion;
      if (lat > f.bounds.norte || lat < f.bounds.sur || lng > f.bounds.este || lng < f.bounds.oeste) return false;
    }
    return true;
  });
}

/** Publica un inmueble de un particular (marketplace). Devuelve la propiedad creada. */
export function publicar(datos) {
  const lista = leer(LS_KEY, []);
  const p = {
    ...datos,
    id: `u${Date.now()}`,
    fechaPublicacion: new Date().toISOString(),
    destacado: false,
    media: datos.media ?? { fotos: [], panoramas360: [], videos: [] },
    publicador: { tipo: 'particular', ...(datos.publicador || {}) },
  };
  lista.unshift(p);
  escribir(LS_KEY, lista);
  return p;
}

export function getMisPublicaciones() { return leer(LS_KEY, []); }
export function eliminarPublicacion(id) { escribir(LS_KEY, leer(LS_KEY, []).filter((p) => p.id !== id)); }

export function getConstructoras() { return CONSTRUCTORAS; }
export function getConstructora(id) { return CONSTRUCTORAS.find((c) => c.id === id); }
export function getProyectos(constructoraId) {
  return getPropiedades().filter((p) => p.operacion === 'proyecto' && (!constructoraId || p.proyecto.constructoraId === constructoraId));
}

export function getFavoritos() { return leer(FAV_KEY, []); }
export function toggleFavorito(id) {
  const f = new Set(leer(FAV_KEY, []));
  f.has(id) ? f.delete(id) : f.add(id);
  escribir(FAV_KEY, [...f]);
  return f.has(id);
}

export function agendarVisita({ propiedadId, nombre, telefono, fecha, modalidad }) {
  const v = leer(VISITAS_KEY, []);
  const visita = { id: `v${Date.now()}`, propiedadId, nombre, telefono, fecha, modalidad };
  v.push(visita);
  escribir(VISITAS_KEY, v);
  return visita;
}

export function precioUSD(precio) {
  return precio.moneda === 'USD' ? precio.monto : precio.monto / TIPO_CAMBIO;
}
