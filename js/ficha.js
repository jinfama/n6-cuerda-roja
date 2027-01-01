// La página de país: hasta tres, uno al lado de otro.
import { D, S, t, valor, codigo, clase, explica, nombre, num, h, vacia, avisosDe, buscador, ficha, desde, TOPE_FICHA as TOPE } from './base.js';
import { GRUPOS } from './textos.js';
import { dibuja, series } from './linea.js';

const TARJETAS = GRUPOS.flatMap(g => g[1]).filter(i => i !== 'compra' && i !== 'vende');

const ticks = anos => h('div.tiempo', {}, h('output', { id: 'f-ano' }, String(S.ano)), anos);

export function pinta(el, { cambia, pon, quita, enfoca }) {
  const ps = S.paises.slice(0, TOPE);
  if (!ps.length) {
    const b = h('div.busca.grande', { id: 'busca-ficha' });
    vacia(el, h('div.vacio', {}, h('h1', {}, t().f_elige), h('p', {}, t().f_elige_p), b));
    buscador(b, { texto: t().buscar, alElegir: pon });
    return;
  }
  const b = h('div.busca', { id: 'busca-ficha' });
  let antes = null;
  const deslizador = h('input', { type: 'range', min: D.desde, max: D.hasta, step: 1, value: S.ano, 'aria-label': t().ano });
  deslizador.addEventListener('input', () => { S.ano = +deslizador.value; document.getElementById('f-ano').textContent = S.ano; cuerpo(); cambia(); });
  deslizador.addEventListener('pointerdown', () => { antes = S.ano; });
  deslizador.addEventListener('pointercancel', () => { if (antes !== null) { S.ano = deslizador.value = antes; antes = null; document.getElementById('f-ano').textContent = S.ano; cuerpo(); cambia(); } });
  const c = h('div');
  vacia(el,
    h('div.f-cab', {}, h('h1', {}, ps.map((iso, i) => h('span.f-nombre', { style: ps.length > 1 ? `--c:var(--s${i + 1})` : null, 'data-varios': ps.length > 1 },
      nombre(iso), h('button', { type: 'button', 'aria-label': t().quitar(nombre(iso)), title: t().quitar(nombre(iso)), onclick: () => quita(iso) }, '×')))),
      ps.length < TOPE ? b : null),
    S.paises.length > TOPE ? h('p.nota', {}, t().f_tres) : null, ticks(deslizador), c);
  if (ps.length < TOPE) buscador(b, { texto: t().anadir, alElegir: pon });

  function cuerpo() {
    const rejilla = h('div.tarjetas');
    const bloques = h('div.f-listas', { style: `--n:${ps.length}` });
    vacia(c, avisos(), h('p.nota.ley', {}, t().serie_ley), rejilla, bloques);
    for (const ind of TARJETAS) {
      const u = D.ind[ind].unidad, gr = h('div.mini');
      const ano = Math.max(S.ano, desde(ind));
      const hay = ps.some(iso => D.ind[ind].v[iso]);
      rejilla.append(h('article.tarjeta', {},
        h('h2', {}, h('a', { href: '#mapa', onclick: ev => { ev.preventDefault(); cambia(ind); } }, t().ind[ind][1])),
        ps.map((iso, i) => {
          const v = valor(ind, iso, ano), cl = clase(ind, iso, ano);
          return h('div.t-valor', { style: ps.length > 1 ? `--c:var(--s${i + 1})` : null, 'data-varios': ps.length > 1 },
            v !== null ? h('b', {}, num(v, u)) : h('span.t-no', {}, explica(ind, iso, ano)),
            v !== null ? h('span', { title: explica(ind, iso, ano) }, `${u === '%' || u === 'personas' || u === 'horas' ? '' : t().unidad[u] + ' · '}${ano !== S.ano ? ano + ' · ' : ''}${t().clase[cl].toLowerCase()}`) : null);
        }), t().ojo_corto[ind] && ps.some(iso => valor(ind, iso, ano) !== null) ? h('p.nota', {}, t().ojo_corto[ind]) : null, hay ? gr : null));
      if (hay) dibuja(gr, { ind, ss: series(ind, ps, false), ano, alto: 118, mini: true, alAno: a => { S.ano = a; deslizador.value = a; document.getElementById('f-ano').textContent = a; cuerpo(); cambia(); } });
    }
    for (const [i, iso] of ps.entries()) listas(bloques, iso, i);
    c.append(h('p.fuente', {}, t().fuente_txt.comercio));
  }

  async function listas(donde, iso, i) {
    const caja = h('section.f-pais', { style: `--c:var(--s${i + 1})` });
    donde.append(caja);
    let f;
    try { f = await ficha(iso); } catch (e) { return; }
    const k = S.ano - D.desde;
    const cab = ps.length > 1 ? h('h2.f-de-quien', {}, nombre(iso)) : null;
    const cat = Object.entries(f.cat).map(([n, v]) => [t().cat[n], v[k]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    const suma = cat.reduce((s, x) => s + x[1], 0);
    const ocho = cat.slice(0, 7), resto = cat.slice(7).reduce((s, x) => s + x[1], 0);
    
    const nota = avisosDe('categorias', iso, S.ano)[0];
    vacia(caja, cab, h('div.f-tres', {},
      barras(t().f_cat, suma ? t().f_cat_p(S.ano) + (nota ? ' ' + nota.txt : '') : t().f_sin_cat(S.ano), [...ocho.map(([n, v]) => [n, v / suma * 100, '%']), ...(resto ? [[t().f_otros, resto / suma * 100, '%', true]] : [])]),
      comercio(f, 'de', 'compra', iso), comercio(f, 'a', 'vende', iso)));
  }
  function comercio(f, clave, ind, iso) {
    const s = f[clave][S.ano], tit = t()['f_' + clave];
    if (!s || valor(ind, iso, S.ano) === null) {
      return barras(tit, S.ano < desde(ind) ? t().ojo[ind] : codigo(ind, iso, S.ano) === 'N' ? t().f_sin_com(S.ano) : explica(ind, iso, S.ano), []);
    }
    // el tercer número del resto: lo que va dentro y no se enseña
    return barras(tit, t()[`f_${clave}_p`](S.ano) + (S.ano <= 1990 ? ' ' + t().f_socios : ''),
      s.filter(x => x[1]).map(([q, v]) => [q === '_' ? t().f_resto : nombre(q), v * 1e6, 'horas', q === '_']),
      [s.at(-1)[2] ? h('p.nota', {}, t().f_tapado(num(s.at(-1)[2] * 1e6, 'horas'))) : null,
        h('button.mas', { type: 'button', onclick: () => enfoca(iso, ind) }, t().o_mapa)]);
  }
  function barras(tit, nota, filas, pie = null) {
    const max = Math.max(1e-9, ...filas.filter(x => !x[3]).map(x => x[1]));
    return h('div.barras', {}, h('h3', {}, tit), nota ? h('p.nota', {}, nota) : null,
      filas.length ? h('ul', {}, filas.map(([n, v, u, r]) => h('li', { 'data-resto': r || null }, h('span', {}, n), h('b', {}, num(v, u)),
        r ? null : h('i', { style: `width:${Math.max(0.5, v / max * 100)}%` })))) : null, pie);
  }
  function avisos() {
    const a = [];
    for (const iso of ps) for (const x of avisosDe(null, iso)) {
      if (x.inds.includes('categorias')) continue;
      const ya = a.find(([q, z]) => q === iso && z.txt === x.txt && z.inds.join() === x.inds.join());
      if (ya) ya[2].push(t().anos(x.a, x.b)); else a.push([iso, x, [t().anos(x.a, x.b)]]);
    }
    if (!a.length) return null;
    return h('section.avisos', {}, h('h2', {}, t().avisos), h('ul', {}, a.map(([iso, x, aa]) => h('li', {},
      h('b', {}, `${ps.length > 1 ? nombre(iso) + ', ' : ''}${aa.join(', ')}. `), h('span', {}, x.inds.map(i => t().ind[i][0]).join(', ') + '. '), x.txt))));
  }
  cuerpo();
}
