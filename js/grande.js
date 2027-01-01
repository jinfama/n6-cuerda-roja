// La evolución en grande: hasta cinco países, con los años que se elijan y una franja con los años que llevan aviso.
import { D, S, t, TOPE, nombre, desde, h, vacia, buscador, avisosDe, parrafos } from './base.js';
import { dibuja, series, notas, tabla } from './linea.js';

/** Los años que se ven, dentro de los que tiene el indicador. */
export function tramo() {
  const d = desde(S.ind), a = Math.max(d, S.tramo ? S.tramo[0] : d), b = Math.min(D.hasta, S.tramo ? S.tramo[1] : D.hasta);
  return b - a >= 1 ? [a, b] : [d, D.hasta];
}
export const lineas = () => series(S.ind, S.paises, true, tramo());

/** Los avisos de los países elegidos que tocan a los años que se ven. */
function conAviso() {
  const [a, b] = tramo();
  return S.paises.flatMap(iso => avisosDe(S.ind, iso).filter(v => v.b >= a && v.a <= b).map(v => [iso, v]));
}

export function pinta(el, { pon, quita, guarda }) {
  const d = desde(S.ind), b = h('div.busca', { id: 'busca-grande' }), cuerpo = h('div');
  const mandos = [0, 1].map(i => h('input', { type: 'range', min: d, max: D.hasta, step: 1, value: tramo()[i], 'aria-label': t().g_tramo[i] }));
  const sale = [h('output'), h('output')], pista = h('div.pista', {}, h('i'), mandos);
  const barra = () => {
    const [x, y] = tramo(), f = a => 100 * (a - d) / (D.hasta - d);
    sale[0].textContent = x; sale[1].textContent = y;
    pista.style.setProperty('--a', f(x)); pista.style.setProperty('--b', f(y));
    mandos[0].style.zIndex = f(x) > 50 ? 2 : 1;      // juntos en un extremo, el que se puede mover queda encima
  };
  mandos.forEach((m, i) => m.addEventListener('input', () => {
    const v = tramo();
    v[i] = i ? Math.max(v[0] + 1, +m.value) : Math.min(v[1] - 1, +m.value);
    m.value = v[i];
    S.tramo = v[0] === d && v[1] === D.hasta ? null : v;
    barra(); grafica(); guarda();
  }));
  vacia(el,
    h('div.g-cab', {}, h('div.elegidos', {}, S.paises.map((iso, i) => h('span.ficha', { style: `--c:var(--s${i + 1})` }, h('i'), nombre(iso),
      h('button', { type: 'button', 'aria-label': t().quitar(nombre(iso)), onclick: () => quita(iso) }, '×')))), S.paises.length < TOPE ? b : null),
    cuerpo, h('div.tramo', { role: 'group', 'aria-label': t().g_anos }, sale[0], pista, sale[1]), h('div', { id: 'g-notas' }));
  if (S.paises.length < TOPE) buscador(b, { texto: S.paises.length ? t().g_anadir : t().buscar, alElegir: pon });
  barra(); grafica();

  function grafica() {
    const ss = lineas(), z = tramo()[1], caja = h('div.g', { id: 'g-linea' });
    vacia(cuerpo, ss.length ? caja : h('p.nota.g-vacia', {}, S.paises.length ? null : t().g_vacia));
    if (ss.length) dibuja(caja, { ind: S.ind, ss, ano: z, alto: innerWidth < 680 ? 300 : 430, grande: true });
    const ojo = t().ojo[S.ind], av = conAviso();
    vacia(el.querySelector('#g-notas'), notas(S.ind, S.paises, ss),
      ojo || av.length ? h('div.avisos', {}, ojo ? h('p', {}, ojo) : null, parrafos(av)) : null,
      ss.length ? tabla(S.ind, ss) : null);
  }
}

/** Lo que lleva la imagen alrededor. */
export function paraImagen() {
  const [a, b] = tramo(), ss = lineas(), eje = document.querySelector('#g-linea .eje-nombre').textContent;
  return { titulo: `${t().ind[S.ind][1]}, ${t().anos(a, b)}`, texto: `${t().ind[S.ind][2]}${eje === '%' ? '' : ' ' + t().g_en(eje)}`,
    pie: [...notas(S.ind, S.paises, ss), ...parrafos(conAviso())].filter(Boolean).map(n => n.textContent).join(' '), fuente: t().fuente_txt[S.ind] || t().fuente_txt[D.ind[S.ind].grupo] };
}
