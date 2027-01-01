// El mapa: color por tramos, rayado donde la cifra es estimada, gris donde no hay cifra.
// Lo que se pinta lo dice un «modelo»: el de un indicador está aquí; el de los socios de un país, en origen.js.
import { D, S, t, valor, codigo, clase, explica, nombre, num, corto, h, vacia, muestraGlobo, quitaGlobo, todaDe, avisosDe, tieneFicha } from './base.js';
import { CORTES } from './textos.js';

const d3 = window.d3;
let geo, deNum, svg, zoom, pintado = null, M = null, dedo = false, tocado = null;

export async function prepara() {
  const r = await fetch('data/mundo.json');
  if (!r.ok) throw new Error(`mapa: ${r.status}`);
  const topo = await r.json();
  deNum = new Map(Object.entries(D.paises).filter(([, p]) => p[2]).map(([iso, p]) => [p[2], iso]));
  geo = window.topojson.feature(topo, topo.objects.paises).features.map(f => ({ ...f, iso: deNum.get(f.id) || null }));
}

export const tramo = (ind, v) => d3.bisectRight(CORTES[ind], v);

const cuentaGlobo = (ev, f) => f.iso ? muestraGlobo(ev, ...M.globo(f.iso, dedo)) : quitaGlobo();

/** El modelo de un indicador: el que se ve al entrar. */
export function deIndicador(alPulsar) {
  const ind = S.ind, unica = todaDe(ind), u = D.ind[ind].unidad, g = D.ind[ind].grupo;
  return {
    titulo: `${t().ind[ind][1]}, ${S.ano}`, texto: t().ind[ind][2], fuente: t().fuente_txt[ind] || t().fuente_txt[g],
    cortes: CORTES[ind], unidad: u, alPulsar,
    color: iso => { const v = valor(ind, iso, S.ano); return v === null ? 'n' : tramo(ind, v); },
    raya: iso => !unica && valor(ind, iso, S.ano) !== null && clase(ind, iso, S.ano) !== 'D',
    marcos: S.paises,
    claves: [unica ? null : ['k-liso', t().ley_dato], unica ? null : ['k-raya', t().ley_est], ['k-gris', t().ley_gris]].filter(Boolean),
    pie: unica ? `${cuenta()} ${t().ley_gris}.` : `${t().ley_dato}. ${t().ley_est}. ${t().ley_gris}.`,
    globo: iso => {
      const v = valor(ind, iso, S.ano), cl = clase(ind, iso, S.ano);
      return [h('strong', {}, nombre(iso)),
        v !== null ? h('div.g-cifra', {}, num(v, u), h('span', {}, ` ${S.ano}`)) : null,
        h('div.g-clase', { 'data-clase': cl }, t().clase[v === null ? '-' : cl]),
        h('p', {}, explica(ind, iso, S.ano)),
        ...avisosDe(ind, iso, S.ano).map(a => h('p.g-aviso', {}, a.txt))];
    },
  };
}

export function dibuja(el, m) {
  if (M?.titulo !== m.titulo) tocado = null;
  M = m;
  const ancho = Math.max(300, el.clientWidth), alto = Math.round(ancho * (ancho < 560 ? 0.53 : 0.49));
  if (pintado !== `${ancho}`) {
    pintado = `${ancho}`;
    const proy = d3.geoEqualEarth().rotate([-11, 0]).fitExtent([[2, 2], [ancho - 2, alto - 2]], { type: 'FeatureCollection', features: geo });
    const ruta = d3.geoPath(proy);
    svg = d3.create('svg').attr('viewBox', `0 0 ${ancho} ${alto}`).attr('width', ancho).attr('height', alto).attr('class', 'mundo').attr('role', 'group');
    svg.append('defs').html(`<pattern id="raya" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="hilo" x1="0" y1="0" x2="0" y2="5"/></pattern>`);
    const g = svg.append('g');
    g.append('g').selectAll('path').data(geo).join('path').attr('class', 'pais').attr('d', ruta);
    g.append('g').selectAll('path').data(geo.filter(f => f.iso)).join('path').attr('class', 'raya').attr('d', ruta);
    g.append('g').attr('class', 'marcos');
    zoom = d3.zoom().scaleExtent([1, 9]).translateExtent([[0, 0], [ancho, alto]])
      .filter(ev => ev.type === 'wheel' ? ev.ctrlKey || d3.zoomTransform(svg.node()).k > 1 : ev.type === 'dblclick' ? false
        : (ev.touches?.length === 2 || d3.zoomTransform(svg.node()).k > 1) && !ev.button)
      .on('zoom', ev => {
        g.attr('transform', ev.transform);
        svg.style('--z', 1 / ev.transform.k).style('touch-action', ev.transform.k > 1 ? 'none' : 'pan-y');
        svg.select('#raya').attr('patternTransform', `rotate(45) scale(${1 / ev.transform.k})`);
      });
    svg.call(zoom).style('touch-action', 'pan-y');
    const boton = (txt, signo, f) => h('button', { type: 'button', 'aria-label': txt, title: txt, onclick: f }, signo);
    vacia(el, svg.node(), h('div.lupa', {},
      boton(t().acercar, '+', () => svg.transition().duration(200).call(zoom.scaleBy, 1.7)),
      boton(t().alejar, '−', () => svg.transition().duration(200).call(zoom.scaleBy, 1 / 1.7)),
      boton(t().entero, '⤢', () => svg.transition().duration(200).call(zoom.transform, d3.zoomIdentity))));
    svg.selectAll('.pais').on('pointermove', cuentaGlobo).on('pointerleave', quitaGlobo)
      .on('pointerdown', ev => { dedo = ev.pointerType === 'touch'; })
      .on('click', (ev, f) => {
        // si pulsar cambia de mapa, con el dedo el primer toque lee y el segundo cambia
        const leo = M.cambia && dedo && tocado !== f.iso;
        tocado = f.iso;
        if (!leo && f.iso && tieneFicha(f.iso)) M.alPulsar(f.iso);
        if (leo || !M.cambia) cuentaGlobo(ev, f);
      });
    svg.on('pointerleave', () => { if (!dedo) tocado = null; });
  }
  svg.attr('aria-label', M.titulo);
  svg.selectAll('.pais').attr('data-c', f => f.iso ? M.color(f.iso) : 'n');
  svg.selectAll('.raya').attr('visibility', f => M.raya(f.iso) ? 'visible' : 'hidden');
  const marcos = geo.filter(f => M.marcos.includes(f.iso));
  const d = new Map(svg.selectAll('.pais').nodes().map(n => [n.__data__, n.getAttribute('d')]));
  svg.select('.marcos').selectAll('path').data(marcos, f => f.iso).join('path').attr('class', 'marco').attr('d', f => d.get(f))
    .style('stroke', f => `var(--s${M.marcos.indexOf(f.iso) + 1})`);
}
export const olvida = () => { pintado = null; };

export function leyenda(el) {
  const c = M.cortes;
  vacia(el,
    h('div', {}, M.escala ? h('p.de-escala', {}, M.escala) : null,
      h('div.escala', { 'aria-hidden': 'true' }, d3.range(c.length + 1).map(i => h('span', {}, h('i', { 'data-c': String(i) }), i < c.length ? h('b', {}, corto(c[i], M.unidad)) : null)))),
    h('ul.claves', {}, M.claves.map(([k, txt]) => h('li', {}, h('i.' + k), txt))));
}

export function cuenta() {
  let d = 0, e = 0, m = 0;
  for (const iso of Object.keys(D.ind[S.ind].v)) {
    if (valor(S.ind, iso, S.ano) === null) continue;
    const c = clase(S.ind, iso, S.ano);
    if (c === 'D') d++; else e++;
    if (c === 'M') m++;
  }
  const u = todaDe(S.ind);
  return u ? `${t()['toda_' + u]} ${t().cuenta_toda(d + e, S.ano)}` : t().cuenta(d, e, S.ano, m);
}

/** Un texto en líneas que quepan. */
function parte(q, txt, ancho) {
  const r = [''];
  for (const p of txt.split(' ')) {
    const l = r.at(-1) ? `${r.at(-1)} ${p}` : p;
    if (q.measureText(l).width > ancho) r.push(p); else r[r.length - 1] = l;
  }
  return r;
}

let letra;
/** La letra de la web, dentro de la imagen: un SVG suelto no ve las de la página. */
async function ponLetra(copia) {
  letra ||= fetch('vendor/letra/archivo-latin.woff2').then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }));
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  e.textContent = `@font-face{font-family:Archivo;font-weight:300 800;src:url(${await letra})}text{font-family:Archivo,sans-serif}`;
  copia.prepend(e);
}
/** Una imagen del mapa o de la gráfica grande, con su título y su fuente dentro.
 *  q: { titulo, texto, pie, fuente } y, si es un mapa, { cortes, unidad, escala } */
export async function imagen(M, n = svg?.node()) {
  const copia = n.cloneNode(true), W = +n.getAttribute('width'), H = +n.getAttribute('height'), esMapa = n === svg?.node();
  const a = n.querySelectorAll('path,line,circle,rect,text'), b = copia.querySelectorAll('path,line,circle,rect,text');
  a.forEach((x, i) => {
    const c = getComputedStyle(x);
    for (const k of ['fill', 'stroke', 'visibility', 'vector-effect', 'stroke-dasharray', 'stroke-linecap', 'font-size', 'font-weight', 'text-anchor', 'opacity']) b[i].style.setProperty(k, c.getPropertyValue(k));
    b[i].style.strokeWidth = `${parseFloat(c.strokeWidth) * (esMapa ? Math.min(1, W / 760) : 1)}px`;      // la imagen se agranda; el trazo del mapa, no
  });
  if (!esMapa) await ponLetra(copia);
  const est = getComputedStyle(document.documentElement), v = k => est.getPropertyValue(k).trim(), E = 2, W2 = Math.max(W, 760), q = document.createElement('canvas').getContext('2d');
  q.font = '700 24px Archivo, sans-serif'; const tit = parte(q, M.titulo, W2 - 40);
  q.font = '13px Archivo, sans-serif'; const txt = parte(q, M.texto, W2 - 40);
  q.font = '12px Archivo, sans-serif'; const pie = [M.pie, M.fuente].filter(Boolean).flatMap(l => parte(q, l, W2 - 40));
  const arriba = 22 + tit.length * 28 + txt.length * 18 + 10, leyenda = M.cortes ? (M.escala ? 62 : 44) : 12, abajo = leyenda + pie.length * 17 + 14;
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)], { type: 'image/svg+xml' }));
  const img = new Image();
  await new Promise((ok, mal) => { img.onload = ok; img.onerror = mal; img.src = url; });
  const lz = q.canvas;
  lz.width = W2 * E; lz.height = (H * W2 / W + arriba + abajo) * E;
  q.scale(E, E);
  q.fillStyle = v('--fondo'); q.fillRect(0, 0, lz.width, lz.height);
  q.fillStyle = v('--tinta'); q.font = '700 24px Archivo, sans-serif'; tit.forEach((l, i) => q.fillText(l, 20, 36 + i * 28));
  q.fillStyle = v('--tinta-2'); q.font = '13px Archivo, sans-serif';
  txt.forEach((l, i) => q.fillText(l, 20, 32 + tit.length * 28 + i * 18));
  q.drawImage(img, 0, arriba, W2, H * W2 / W);
  const y = arriba + H * W2 / W, c = M.cortes || [], y1 = y + (M.escala ? 18 : 0);
  q.fillStyle = v('--tinta-2'); q.font = '12px Archivo, sans-serif';
  if (M.escala) q.fillText(M.escala, 20, y + 18);
  if (c.length) for (let i = 0; i <= c.length; i++) {
    q.fillStyle = v(`--m${i}`); q.fillRect(20 + i * 62, y1 + 12, 61, 9);
    if (i < c.length) { q.fillStyle = v('--tinta-2'); q.font = '11px Archivo, sans-serif'; q.textAlign = 'center'; q.fillText(corto(c[i], M.unidad), 20 + (i + 1) * 62, y1 + 35); }
  }
  q.textAlign = 'left'; q.font = '12px Archivo, sans-serif'; q.fillStyle = v('--tinta-2');
  pie.forEach((l, i) => q.fillText(l, 20, y + leyenda + 13 + i * 17));
  URL.revokeObjectURL(url);
  return new Promise(ok => lz.toBlob(ok, 'image/png'));
}
