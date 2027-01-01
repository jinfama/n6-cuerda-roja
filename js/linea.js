// Gráfica de líneas: continua donde hay dato, de trazos donde es estimación (el mundo siempre: junta las dos cosas), punto donde el dato va suelto.
import { D, S, t, valor, clase, mundo, nombre, num, escala, eje, h, vacia, muestraGlobo, quitaGlobo, desde, explica, todaDe, avisosDe } from './base.js';

const d3 = window.d3;
const regla = document.createElement('canvas').getContext('2d');
const mide = (txts, letra) => { regla.font = letra; return Math.max(0, ...txts.map(x => regla.measureText(x).width)); };
const recorta = n => n.length > 16 ? n.slice(0, 15) + '…' : n;

export function series(ind, paises, conMundo, tramo = null) {
  const anos = d3.range(tramo ? tramo[0] : desde(ind), (tramo ? tramo[1] : D.hasta) + 1);
  const r = paises.map((iso, i) => ({
    id: iso, nombre: nombre(iso), color: `var(--s${i + 1})`,
    p: anos.map(a => ({ a, v: valor(ind, iso, a), d: clase(ind, iso, a) === 'D', firme: clase(ind, iso, a) === 'D' })),
  })).filter(s => s.p.some(q => q.v !== null));
  // un total del mundo aplasta la línea de un país: solo se pinta con él si es una media o un porcentaje
  if (conMundo && D.ind[ind].mundo && !(r.length && ['personas', 'horas'].includes(D.ind[ind].unidad))) {
    r.push({ id: '_', nombre: t().mundo, color: 'var(--tinta-2)', p: anos.map(a => ({ a, v: mundo(ind, a), d: false, firme: false })) });
  }
  return r;
}

/** Lo que hay que saber para leer las líneas: qué es cada trazo, qué es el mundo y qué país no tiene cifra. */
export function notas(ind, paises, ss) {
  const u = D.ind[ind].unidad, sin = paises.filter(iso => !ss.some(s => s.id === iso)), toda = todaDe(ind);
  const ley = [paises.length > sin.length ? toda ? t()['toda_' + toda] : ind === 'infantil' ? t().serie_ley_inf : t().serie_ley : null,
    D.ind[ind].mundo && !toda && ss.some(s => s.id === '_') ? `${t().mundo}: ${(['personas', 'horas'].includes(u) ? t().suma : t().mezcla).toLowerCase()}` : null].filter(Boolean).join(' ');
  return [...sin.map(iso => h('p.nota', {}, h('b', {}, nombre(iso) + '. '), D.ind[ind].v[iso] ? t().sin_tramo : explica(ind, iso, D.hasta))),
    ley ? h('p.nota', {}, ley) : null];
}
/** La misma serie, en una tabla que se abre. */
export function tabla(ind, ss) {
  const u = D.ind[ind].unidad;
  const abre = d => {
    d.querySelector('.ancha')?.remove();
    d.append(h('div.ancha', { tabindex: 0 }, h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t().ano), ss.map(s => h('th.n', { scope: 'col' }, s.nombre)))),
      h('tbody', {}, ss[0].p.map((q, i) => h('tr', {}, h('th', { scope: 'row' }, String(q.a)), ss.map(s => h('td.n', {}, num(s.p[i].v, u),
        s.id !== '_' && s.p[i].v !== null && clase(ind, s.id, q.a) !== 'D' ? ' ' + t().est : ''))))))));
  };
  return h('details.como-tabla', { ontoggle: ev => ev.target.open && abre(ev.target) }, h('summary', {}, t().serie_tabla));
}

/** grande: más marcas en el eje y, debajo, una franja por país con sus años con aviso. */
export function dibuja(el, { ind, ss, ano, alto = 210, mini = false, grande = false, alAno = null }) {
  const u = D.ind[ind].unidad;
  vacia(el);
  if (!ss.length) return;
  const a0 = ss[0].p[0].a, a1 = ss[0].p.at(-1).a;
  const conAviso = grande ? ss.filter(s => s.id !== '_').map(s => [s, avisosDe(ind, s.id).filter(v => v.b >= a0 && v.a <= a1)]).filter(x => x[1].length) : [];
  const ancho = Math.max(220, el.clientWidth || 320);
  const max = d3.max(ss, s => d3.max(s.p, q => q.v)) || 1;
  const esc = escala(max, u);
  const etiquetas = !mini;
  const y = d3.scaleLinear([0, max / esc.k], [0, 1]).nice(mini ? 3 : 4);
  const M = { t: 10, r: etiquetas ? mide(ss.map(s => recorta(s.nombre)), '12.5px Archivo') + 16 : 18, b: 22 + (conAviso.length ? 26 + conAviso.length * 9 : 0),
    l: Math.ceil(mide(y.ticks(mini ? 3 : 4).map(eje), '12px Archivo')) + 9 };
  if (grande) alto += M.b - 22;      // la franja se añade: no le quita alto a las líneas
  y.range([alto - M.b, M.t]);
  const x = d3.scaleLinear([a0, a1], [M.l, ancho - M.r]);
  const svg = d3.create('svg').attr('viewBox', `0 0 ${ancho} ${alto}`).attr('width', ancho).attr('height', alto)
    .attr('class', 'linea').attr('role', 'img').attr('tabindex', 0)
    .attr('aria-label', `${t().ind[ind][1]}. ${ss.map(s => { const q = s.p.find(z => z.a === ano); return `${s.nombre}, ${ano}: ${num(q?.v, u)}`; }).join('. ')}`);

  const marcas = y.ticks(mini ? 3 : 4);
  const g = svg.append('g').attr('class', 'ejes');
  g.selectAll('line').data(marcas).join('line').attr('x1', M.l).attr('x2', ancho - M.r).attr('y1', y).attr('y2', y)
    .attr('class', q => q === 0 ? 'base' : 'reja');
  g.selectAll('text.y').data(marcas).join('text').attr('class', 'y').attr('x', M.l - 6).attr('y', y).attr('dy', '.32em').text(q => eje(q));
  const n = a1 - a0, paso = grande ? [1, 2, 5, 10, 20].find(k => (ancho - M.l - M.r) / (n / k) >= 46) || 20 : n > 40 ? 20 : n > 18 ? 10 : n > 8 ? 5 : 3;
  const ticks = d3.range(Math.ceil(a0 / paso) * paso, a1 + 1, paso);
  if (!ticks.includes(a0) && (!ticks.length || ticks[0] - a0 > paso * 0.6)) ticks.unshift(a0);
  if (a1 - ticks.at(-1) > paso * 0.6) ticks.push(a1);
  g.selectAll('text.x').data(ticks).join('text').attr('class', 'x').attr('x', x).attr('y', alto - M.b + 16).text(q => q);
  if (conAviso.length) {
    const f = svg.append('g').attr('class', 'franjas'), y0 = alto - M.b + 28;
    f.append('text').attr('x', M.l).attr('y', y0 + 8).text(t().con_aviso_t);
    conAviso.forEach(([s, v], i) => v.forEach(w => {
      const de = x(Math.max(a0, w.a - 0.5)), a = x(Math.min(a1, w.b + 0.5));
      f.append('rect').attr('x', de).attr('width', Math.max(3, a - de)).attr('y', y0 + 15 + i * 9).attr('height', 5).style('fill', s.color)
        .attr('class', w.a <= a0 && w.b >= a1 ? 'todos' : null)
        .append('title').text(`${s.nombre}, ${t().anos(w.a, w.b)}. ${w.txt}`);
    }));
  }

  const cursor = svg.append('line').attr('class', 'cursor').attr('y1', M.t).attr('y2', alto - M.b).attr('x1', x(ano)).attr('x2', x(ano)).attr('visibility', grande ? 'hidden' : null);      // en grande no hay un año elegido
  const L = d3.line(q => x(q.a), q => y(q.v / esc.k)).curve(d3.curveLinear);
  for (const s of ss) {
    const con = s.p.filter(q => q.v !== null);
    const gg = svg.append('g').style('--c', s.color);
    for (let i = 1; i < s.p.length; i++) {
      const [p, q] = [s.p[i - 1], s.p[i]];
      if (p.v === null || q.v === null) continue;
      // se agrupan los tramos seguidos de la misma clase
      const firme = p.firme && q.firme;
      let j = i;
      while (j + 1 < s.p.length && s.p[j + 1].v !== null && (s.p[j].firme && s.p[j + 1].firme) === firme) j++;
      gg.append('path').attr('class', firme ? 'firme' : 'est').attr('d', L(s.p.slice(i - 1, j + 1)));
      i = j;
    }
    const sueltos = s.p.filter((q, i) => q.v !== null && q.d && !(s.p[i - 1]?.v != null && s.p[i - 1].d) && !(s.p[i + 1]?.v != null && s.p[i + 1].d));
    gg.selectAll('circle.dato').data(ind === 'infantil' ? s.p.filter(q => q.d && q.v !== null) : sueltos).join('circle').attr('class', 'dato')
      .attr('r', mini ? 3 : 4).attr('cx', q => x(q.a)).attr('cy', q => y(q.v / esc.k));
    const aqui = s.p.find(q => q.a === ano);
    if (!grande && aqui && aqui.v !== null) gg.append('circle').attr('class', 'aqui').attr('r', 4).attr('cx', x(ano)).attr('cy', y(aqui.v / esc.k));
    s.fin = con.at(-1);
  }
  if (etiquetas) {
    const e = ss.map(s => ({ s, y: y(s.fin.v / esc.k) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < e.length; i++) e[i].y = Math.max(e[i].y, e[i - 1].y + 14);
    const sobra = e.length ? e.at(-1).y - (alto - M.b) : 0;
    if (sobra > 0) for (let i = e.length - 1, tope = alto - M.b; i >= 0; i--, tope -= 14) e[i].y = Math.min(e[i].y, tope);
    const gg = svg.append('g').attr('class', 'fin');
    for (const { s, y: yy } of e) {
      gg.append('line').attr('x1', ancho - M.r + 3).attr('x2', ancho - M.r + 9).attr('y1', yy).attr('y2', yy).style('stroke', s.color);
      gg.append('text').attr('x', ancho - M.r + 12).attr('y', yy).attr('dy', '.32em').text(recorta(s.nombre));
    }
  }

  // lectura con el ratón, el dedo o las flechas
  let leo = ano;
  const lee = (a, ev) => {
    leo = Math.max(a0, Math.min(a1, a));
    cursor.attr('x1', x(leo)).attr('x2', x(leo)).attr('visibility', null);
    const r = svg.node().getBoundingClientRect();
    muestraGlobo(ev || { clientX: r.left + x(leo) * r.width / ancho, clientY: r.top + 20 }, h('strong.g-ano', {}, String(leo)),
      ss.map(s => { const q = s.p.find(z => z.a === leo); return [s, q]; }).sort((p, q) => (q[1]?.v ?? -1) - (p[1]?.v ?? -1)).map(([s, q]) =>
        h('div.g-fila', {}, h('i', { style: `background:${s.color}` }), h('b', {}, num(q?.v, u)), h('span', {}, s.nombre),
          s.id !== '_' && q && q.v !== null ? h('em', {}, t().clase[clase(ind, s.id, leo)].toLowerCase() + (avisosDe(ind, s.id, leo).length ? `, ${t().con_aviso}` : '')) : null)));
  };
  const fin = () => { leo = ano; cursor.attr('x1', x(ano)).attr('x2', x(ano)).attr('visibility', grande ? 'hidden' : null); quitaGlobo(); };
  const donde = ev => Math.round(x.invert(d3.pointer(ev, svg.node())[0]));
  // con el dedo no hay «salir»: el cuadro se queda hasta que se toca en otro sitio
  svg.on('pointermove', ev => lee(donde(ev), ev)).on('pointerleave', ev => ev.pointerType === 'touch' || fin()).on('blur', fin)
    .on('click', ev => { lee(donde(ev), ev); if (alAno) alAno(leo); })
    .on('keydown', ev => {
      const k = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
      if (k) { ev.preventDefault(); lee(leo + k); }
      if (ev.key === 'Enter' && alAno) alAno(leo);
    });
  const de = t().de_quien;
  el.append(h('p.eje-nombre', {}, esc.txt, mini ? h('span', {}, `${t().fuente}: ${de[ind] || de[D.ind[ind].grupo]}`) : null), svg.node());
}
