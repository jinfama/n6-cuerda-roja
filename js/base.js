// Datos, estado, números y piezas comunes.
import { IDIOMAS } from './textos.js';

// foco: el país cuyo comercio de trabajo enseña el mapa; tramo: los años de la gráfica grande, [desde, hasta]
export const S = { vista: 'mapa', ind: 'trabajadores', ano: 2021, paises: [], foco: null, tramo: null, lang: 'es' };
export let D = null;
export let AVISOS = [];
export const TOPE = 5, TOPE_FICHA = 3;      // países a la vez en el mapa y la gráfica, y en la página de países
export const t = () => IDIOMAS[S.lang];

export async function carga() {
  const [d, a] = await Promise.all(['data/datos.json', 'data/avisos.json'].map(async u => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`${u}: ${r.status}`);
    return r.json();
  }));
  D = d; AVISOS = a;
}
const traidos = new Map();
function trae(u) {
  if (!traidos.has(u)) {
    traidos.set(u, fetch(u).then(r => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }).catch(e => { traidos.delete(u); throw e; }));
  }
  return traidos.get(u);
}
export const ficha = iso => trae(`data/paises/${iso}.json`);
/** Todos los socios de un país, en miles de horas por año. Se pide solo al abrir su mapa. */
export const socios = iso => trae(`data/socios/${iso}.json`);

export const nombre = iso => {
  const p = D.paises[iso] || D.entidades[iso];
  return p ? p[S.lang === 'es' ? 0 : 1] : iso;
};
export const tieneFicha = iso => !!D.paises[iso] && Object.values(D.ind).some(i => i.v[iso]);

export const desde = ind => D.ind[ind].desde;
export function valor(ind, iso, ano) {
  const f = D.ind[ind].v[iso];
  return f ? f[ano - D.ind[ind].desde] ?? null : null;
}
export function codigo(ind, iso, ano) {
  const c = D.ind[ind].c[iso];
  if (!c) return 'N';
  return c.length === 1 ? c : c[ano - D.ind[ind].desde] || 'N';
}
export const claseDe = c => D.codigos[c][0];
export const clase = (ind, iso, ano) => claseDe(codigo(ind, iso, ano));
export const mundo = (ind, ano) => D.ind[ind].m ? D.ind[ind].m[ano - D.ind[ind].desde] ?? null : null;
/** ¿Toda la serie es de una sola clase? Entonces no se raya: se dice una vez. */
export const todaDe = ind => D.ind[ind].clases.length === 1 ? D.ind[ind].clases : null;

/** El país del que formaba parte en un año, para decirlo en vez de dejar un hueco mudo. */
const UNIDOS = [
  ['SUN', 1991, 'ARM AZE BLR EST GEO KAZ KGZ LVA LTU MDA RUS TJK TKM UKR UZB'], ['YUG', 1991, 'BIH HRV MKD SVN SRB MNE'],
  ['CSK', 1992, 'CZE SVK'], ['ETE', 1992, 'ETH ERI'], ['BLX', 1999, 'BEL LUX'], ['SCG', 2005, 'SRB MNE'], ['SDA', 2011, 'SDN SSD'],
];
export const union = (iso, ano) => UNIDOS.find(([, a, q]) => ano <= a && q.split(' ').includes(iso))?.[0];

/** De dónde sale una cifra, en una frase. */
export function explica(ind, iso, ano) {
  const c = codigo(ind, iso, ano), [cl, es, en] = D.codigos[c];
  let s = S.lang === 'es' ? es : en;
  s = s[0].toUpperCase() + s.slice(1) + '.';
  if (c === 'U') return t().union(nombre(union(iso, ano)));
  if (cl === 'E' && !todaDe(ind)) {
    const c0 = D.ind[ind].c[iso];
    let mejor = null;
    for (let i = 0; i < c0.length; i++) {
      const a = D.ind[ind].desde + i;
      if (claseDe(c0[i]) === 'D' && (mejor === null || Math.abs(a - ano) < Math.abs(mejor - ano))) mejor = a;
    }
    if (mejor !== null) s += ' ' + t().cerca(mejor);
  }
  return s;
}

export function avisosDe(ind, iso, ano = null) {
  // lo que un país vende son horas suyas: le tocan los avisos de sus horas
  return AVISOS.filter(a => a[0] === iso && (!ind || a[1].includes(ind) || (ind === 'vende' && a[1].includes('horas'))) && (ano === null || (ano >= a[2] && ano <= a[3])))
    .map(a => ({ inds: a[1], a: a[2], b: a[3], txt: S.lang === 'es' ? a[4] : a[5] }));
}

/** Los avisos con el mismo texto, en un párrafo: a quién y a qué años tocan. pares: [[iso o null, aviso], …] */
export function parrafos(pares) {
  const m = new Map();
  for (const [iso, v] of pares) {
    if (!m.has(v.txt)) m.set(v.txt, new Map());
    const p = m.get(v.txt);
    p.set(iso, [...(p.get(iso) || []), t().anos(v.a, v.b)]);
  }
  return [...m].map(([txt, p]) => h('p', {}, h('b', {}, [...p].map(([iso, aa]) => `${iso ? nombre(iso) + ', ' : ''}${aa.join(', ')}`).join('; ') + '. '), txt));
}

// ---- números ----------------------------------------------------------------------------------------------------
const nf = (x, dec = 0) => new Intl.NumberFormat(S.lang === 'es' ? 'es-ES' : 'en-GB',
  { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' }).format(x);
const tanto = () => S.lang === 'es' ? '\u00a0%' : '%';
const cuatro = x => (x === 0 ? 0 : Number(x.toPrecision(4)));

/** Número para leer: cuatro cifras como mucho. */
export function num(x, unidad) {
  if (x === null || x === undefined) return '–';
  if (unidad === '%') return nf(x, x < 10 ? 1 : 0) + tanto();
  const es = S.lang === 'es';
  const a = Math.abs(x);
  if (a >= 1e12) return `${nf(x / 1e12, 2)} ${es ? 'billones' : 'trillion'}`;
  if (!es && a >= 1e9) return `${nf((a >= 1e12 ? cuatro(x) : x) / 1e9, a >= 1e11 ? 0 : 1)} billion`;
  if (a >= 1e6) return `${nf((a >= 1e10 ? cuatro(x) : x) / 1e6, a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2)} ${es ? (Math.abs(x) < 1.005e6 ? 'millón' : 'millones') : 'million'}`;
  return nf(cuatro(x), 0);
}
/** Escala de un eje: por cuánto se divide y cómo se llama. */
export function escala(max, unidad) {
  if (unidad === '%') return { k: 1, txt: '%' };
  const es = S.lang === 'es', u = t().unidad[unidad];
  if (max >= 2e12) return { k: 1e12, txt: es ? `billones de ${u}` : `trillion ${u}` };
  if (max >= 2e9) return { k: 1e9, txt: es ? `miles de millones de ${u}` : `billion ${u}` };
  if (max >= 2e6) return { k: 1e6, txt: es ? `millones de ${u}` : `million ${u}` };
  if (max >= 2e4 && (unidad === 'personas' || unidad === 'horas')) return { k: 1e3, txt: es ? `miles de ${u}` : `thousand ${u}` };
  return { k: 1, txt: u };
}
export const eje = x => nf(x, x !== 0 && Math.abs(x) < 10 && x % 1 ? 1 : 0);
/** Cortes de la leyenda, cortos. */
export function corto(x, unidad) {
  if (unidad === '%') return nf(x, x % 1 ? 1 : 0) + tanto();
  const es = S.lang === 'es';
  if (x >= 1e9) return es ? `${nf(x / 1e6)} M` : `${nf(x / 1e9)} bn`;
  if (x >= 1e6) return `${nf(x / 1e6)} M`;
  return nf(x);
}

// ---- piezas ------------------------------------------------------------------------------------------------------
/** h('p.clase', {attr}, hijo, ...): todo el texto entra como texto, nunca como HTML. */
export function h(que, attrs = {}, ...hijos) {
  const [tag, ...cls] = que.split('.');
  const e = document.createElement(tag || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const x of hijos.flat()) if (x !== null && x !== undefined && x !== false) e.append(x);
  return e;
}
export const vacia = (el, ...hijos) => { el.replaceChildren(...hijos.flat().filter(Boolean)); return el; };

const globo = () => document.getElementById('globo');
export function muestraGlobo(ev, ...hijos) {
  const g = vacia(globo(), ...hijos);
  g.hidden = false;
  const r = g.getBoundingClientRect(), m = 14;
  let x = ev.clientX + m, y = ev.clientY + m;
  if (x + r.width > innerWidth - 8) x = Math.max(8, ev.clientX - r.width - m);
  if (y + r.height > innerHeight - 8) y = Math.max(8, ev.clientY - r.height - m);
  g.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
export const quitaGlobo = () => { globo().hidden = true; };

let reloj;
export function avisa(txt) {
  const n = document.getElementById('nota-breve');
  n.textContent = txt;
  n.classList.add('ve');
  clearTimeout(reloj);
  reloj = setTimeout(() => n.classList.remove('ve'), 2600);
}

// el cuadro se va al desplazar la página o al tocar en otro sitio: con el dedo no hay «salir»
addEventListener('scroll', quitaGlobo, { passive: true, capture: true });
addEventListener('pointerdown', ev => { if (!ev.target.closest?.('.pais, .linea')) quitaGlobo(); }, { passive: true });

const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ALIAS = { USA: 'eeuu ee.uu. estados unidos de america united states usa', GBR: 'gran bretana inglaterra great britain england uk',
  NLD: 'holanda holland', KOR: 'republic of korea', CZE: 'republica checa czech republic', MMR: 'myanmar burma', CIV: 'ivory coast', COD: 'republica democratica zaire',
  TUR: 'turkey', ARE: 'emiratos uae', SWZ: 'suazilandia swaziland', CPV: 'cape verde', TLS: 'timor oriental east timor', MKD: 'macedonia' };
/** Buscador de países con lista: teclado, ratón y dedo. */
export function buscador(el, { texto, alElegir }) {
  const id = el.id + '-lista';
  let abiertos = [], activo = -1;
  const lista = h('ul', { id, role: 'listbox', hidden: true });
  const caja = h('input', {
    type: 'search', placeholder: texto, 'aria-label': texto, autocomplete: 'off', spellcheck: 'false',
    role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id, 'aria-autocomplete': 'list',
  });
  const cierra = () => { lista.hidden = true; activo = -1; caja.setAttribute('aria-expanded', 'false'); caja.removeAttribute('aria-activedescendant'); };
  const elige = iso => { caja.value = ''; cierra(); alElegir(iso); };
  const pinta = () => {
    const q = llano(caja.value.trim());
    if (!q) return cierra();
    abiertos = Object.entries(D.paises).filter(([iso]) => tieneFicha(iso))
      .map(([iso, p]) => [iso, Math.min(...[p[0], p[1], iso, ALIAS[iso] || ''].map(n => { const i = llano(n).indexOf(q); return i < 0 ? 99 : i; }))])
      .filter(([, i]) => i < 99).sort((a, b) => a[1] - b[1] || nombre(a[0]).localeCompare(nombre(b[0]), S.lang)).slice(0, 8).map(x => x[0]);
    activo = abiertos.length ? 0 : -1;
    vacia(lista, abiertos.length ? abiertos.map((iso, i) => h('li', {
      role: 'option', id: `${id}-${i}`, 'aria-selected': String(i === activo),
      onpointerdown: ev => { ev.preventDefault(); elige(iso); },
    }, nombre(iso))) : h('li.nada', {}, t().nada));
    lista.hidden = false;
    caja.setAttribute('aria-expanded', 'true');
    if (activo >= 0) caja.setAttribute('aria-activedescendant', `${id}-0`);
  };
  caja.addEventListener('input', pinta);
  caja.addEventListener('blur', () => setTimeout(cierra, 120));
  caja.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { caja.value = ''; return cierra(); }
    if (lista.hidden || !abiertos.length) return;
    if (ev.key === 'Enter') { ev.preventDefault(); return elige(abiertos[activo]); }
    const d = ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    ev.preventDefault();
    activo = (activo + d + abiertos.length) % abiertos.length;
    [...lista.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === activo)));
    caja.setAttribute('aria-activedescendant', `${id}-${activo}`);
  });
  vacia(el, caja, lista);
  return caja;
}
