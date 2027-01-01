// De dónde viene el trabajo que consume un país, y para quién trabaja su campo: un país elegido y todos sus socios.
import { D, S, t, valor, codigo, explica, nombre, num, h, vacia, union, avisosDe, tieneFicha, socios } from './base.js';
import { tramo as corte } from './mapa.js';

// Parte del total, en %. Iguales para todos los países y años, para que el color signifique siempre lo mismo.
const CORTES = [0.1, 0.5, 2, 5, 15];
export const SENTIDOS = ['compra', 'vende'];
const lado = () => S.ind === 'vende' ? 'a' : 'de';
const otro = () => S.ind === 'vende' ? 'compra' : 'vende';
/** ¿Tiene este país algún año con comercio? */
export const sePuede = iso => tieneFicha(iso) && SENTIDOS.some(i => D.ind[i].v[iso]);

/** Lo que la web no enseña de un socio (fallo conocido, compras que faltan) tampoco se enseña desde aquí. Devuelve el motivo. */
function tapado(iso) {
  const c = codigo(otro(), iso, S.ano), q = union(iso, S.ano) || iso;
  if (['X', 'Q', 'P'].includes(c) && !D.sin_citar[otro()][q]?.includes(S.ano)) return explica(otro(), iso, S.ano);
  return D.sin_citar[otro()][q]?.includes(S.ano) ? t().o_sin_citar : null;
}
/** Los avisos de las horas de un socio: cuentan cuando es él quien vende. */
const avisosSocio = iso => S.ind === 'compra' && D.paises[iso] ? avisosDe('horas', iso, S.ano) : [];
/** Los que tocan al año que se ve, para la imagen y la tabla. */
export const avisosAno = () => avisos().filter(a => S.ano >= a.a && S.ano <= a.b);
const conAviso = filas => filas.filter(([q]) => avisosSocio(q).length).map(([q]) => nombre(q));

/** El año que se ve: total, socios de mayor a menor y lo que no se enseña. Las horas, en unidades. */
function lee(f) {
  const total = valor(S.ind, S.foco, S.ano), k = S.ano - D.ind[S.ind].desde, filas = [];
  let oculto = 0;
  if (total !== null) for (const [q, v] of Object.entries(f[lado()])) {
    if (!v[k]) continue;
    if (q === '_x') oculto = v[k] * 1e3; else filas.push([q, v[k] * 1e3]);
  }
  filas.sort((a, b) => b[1] - a[1]);
  return { total, filas, oculto, de: new Map(filas) };
}

const cifra = v => h('div.g-cifra', {}, num(v, 'horas'), h('span', {}, ` ${S.lang === 'es' && v >= 1e6 ? 'de ' : ''}${t().unidad.horas}, ${S.ano}`));

export async function trae() { return lee(await socios(S.foco)); }

const otraVez = (iso, dedo) => dedo && sePuede(iso) ? h('p.g-aviso', {}, h('b', {}, t().o_otra_vez)) : null;
const deSocios = filas => { const c = conAviso(filas); return c.length ? t().o_con_aviso(c.join(', ')) : null; };

/** El modelo que pinta mapa.js. */
export function modelo(x, enfoca) {
  const T = t().origen[S.ind], p = nombre(S.foco);
  const socio = iso => union(iso, S.ano) || iso;
  const parte = v => 100 * v / x.total;
  return {
    titulo: `${T.titulo(p)}, ${S.ano}`, texto: T.texto, fuente: t().fuente_txt.comercio,
    cortes: CORTES, unidad: '%', escala: T.escala, alPulsar: enfoca, cambia: true, marcos: [],
    color: iso => iso === S.foco ? 'yo' : x.de.has(socio(iso)) ? CORTES.reduce((n, c) => n + (parte(x.de.get(socio(iso))) >= c), 0) : 'n',
    raya: () => false,
    claves: [['k-yo', p], ['k-gris', t().o_gris]],
    pie: [t().o_calculo, ...avisosAno().map(a => a.txt), deSocios(x.filas.slice(0, 10))].filter(Boolean).join(' '),
    globo: (iso, dedo) => {
      const q = socio(iso), v = x.de.get(q);
      if (iso === S.foco) return [h('strong', {}, p), x.total !== null ? cifra(x.total) : null, h('p', {}, x.total !== null ? T.total : explica(S.ind, S.foco, S.ano))].filter(Boolean);
      if (v === undefined) return [h('strong', {}, nombre(q)), h('div.g-clase', {}, t().clase['-']), h('p', {}, x.total === null ? explica(S.ind, S.foco, S.ano)
        : tapado(iso) || t().o_nada), otraVez(iso, dedo)].filter(Boolean);
      return [h('strong', {}, nombre(q)), cifra(v),
        h('div.g-clase', {}, t().clase.E), h('p', {}, T.parte(num(parte(v), '%'))),
        ...avisosSocio(iso).map(a => h('p.g-aviso', {}, a.txt)), otraVez(iso, dedo)].filter(Boolean);
    },
  };
}

/** Años con aviso de lo que se ve: los socios flojos hasta 1990 y, si es lo que vende, los avisos de sus horas. */
export function avisos() {
  const d = D.ind[S.ind].desde;
  return [{ a: d, b: 1990, txt: t().f_socios }, ...(S.ind === 'vende' ? avisosDe('vende', S.foco).filter(a => a.b >= d).map(a => ({ ...a, a: Math.max(a.a, d) })) : [])];
}

export function lista(el, x, { enfoca, entera, alterna }) {
  const T = t().origen[S.ind], filas = entera ? x.filas : x.filas.slice(0, 10), max = x.filas[0]?.[1] || 1, resto = x.total - filas.reduce((s, f) => s + f[1], 0);
  if (!x.filas.length) return vacia(el);
  vacia(el, h('h2', {}, T.lista(S.ano)), h('ol.orden.con-parte', {}, filas.map(([q, v], i) => h('li', {}, h(sePuede(q) ? 'button' : 'div.fila', {
    type: sePuede(q) ? 'button' : null, title: sePuede(q) ? t().o_desde(nombre(q)) : null, onclick: sePuede(q) ? () => enfoca(q) : null,
  }, h('span.n', {}, String(i + 1)), h('span.p', {}, nombre(q)), h('b', {}, num(v, 'horas')), h('em', {}, num(100 * v / x.total, '%')),
  h('i', { style: `width:calc((100% - 26px) * ${Math.max(0.004, v / max)})` }))))),
  resto > 0.001 * x.total ? h('p.nota', {}, [
    resto - x.oculto > 0.001 * x.total ? `${t().f_resto}: ${num(resto, 'horas')}.` : null,
    x.oculto > 0.001 * x.total ? t().f_tapado(num(x.oculto, 'horas'), resto - x.oculto <= 0.001 * x.total) : null].filter(Boolean).join(' ')) : null,
  deSocios(filas) ? h('p.nota', {}, deSocios(filas)) : null,
  x.filas.length > 10 ? h('button.mas', { type: 'button', onclick: alterna }, entera ? t().menos : t().todos(x.filas.length)) : null);
}

/** La columna: el total, qué parte es y qué hay que saber. */
export function columna(x) {
  const T = t().origen[S.ind];
  if (x.total === null) return [h('p.nota', {}, explica(S.ind, S.foco, S.ano))];
  const parte = S.ind === 'compra' ? valor('fuera', S.foco, S.ano) : null;
  return [h('p.total', {}, h('b', {}, num(x.total, 'horas')), ' ', h('span', {}, T.cuanto(S.lang === 'es' && x.total >= 1e6, S.ano))),
    parte !== null ? h('p', {}, T.son(num(parte, '%'))) : null, h('p.nota', {}, t().o_pulsa)].filter(Boolean);
}

/** La tabla de un año, para descargarla. */
export function filasCsv(x, q) {
  return x.filas.map(([iso, v]) => [iso, q(nombre(iso)), S.ano, v, Number((100 * v / x.total).toPrecision(4)), q(t().clase.E), q(avisosSocio(iso).map(a => a.txt).join(' '))].join(','));
}
