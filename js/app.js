// Arranque, enlace que guarda la vista y vista de mapa.
import { S, t, D, TOPE, carga, valor, clase, codigo, explica, mundo, nombre, num, desde, h, vacia, buscador, avisosDe, parrafos, avisa, todaDe, quitaGlobo, tieneFicha } from './base.js';
import { GRUPOS, IDIOMAS } from './textos.js';
import { dibuja as linea, series, notas, tabla } from './linea.js';
import * as mapa from './mapa.js';
import * as origen from './origen.js';
import * as grande from './grande.js';
import { pinta as pintaFicha } from './ficha.js';
import { pinta as pintaDatos } from './acerca.js';
import { TABLA_INFANTIL } from './ajustes.js';

const $ = id => document.getElementById(id);
const VISTAS = ['mapa', 'evolucion', 'pais', 'datos'];
let entera = false, tocando = null;

// ---- el enlace guarda la vista --------------------------------------------------------------------------------
function leeEnlace() {
  const [v, q] = location.hash.slice(1).split('?'), p = new URLSearchParams(q || '');
  S.vista = VISTAS.includes(v) ? v : 'mapa';
  if (D.ind[p.get('i')]) S.ind = p.get('i');
  const a = parseInt(p.get('a'), 10);
  if (a >= D.desde && a <= D.hasta) S.ano = a;
  if (p.has('p')) S.paises = [...new Set(p.get('p').split(',').filter(tieneFicha))].slice(0, TOPE);
  S.foco = S.vista === 'mapa' && origen.sePuede(p.get('de')) ? p.get('de') : null;
  if (S.foco && !origen.SENTIDOS.includes(S.ind)) S.ind = 'compra';
  const x = /^(\d{4})-(\d{4})$/.exec(p.get('t') || '');
  S.tramo = S.vista === 'evolucion' && x && +x[1] < +x[2] ? [+x[1], +x[2]] : null;
  if (IDIOMAS[p.get('l')]) S.lang = p.get('l');
}
function escribeEnlace() {
  const p = new URLSearchParams();
  if (S.vista === 'mapa' || S.vista === 'evolucion') p.set('i', S.ind);
  if (S.vista === 'mapa' || S.vista === 'pais') p.set('a', S.ano);
  if (S.vista === 'evolucion' && S.tramo) p.set('t', grande.tramo().join('-'));
  if (S.foco) p.set('de', S.foco); else if (S.vista !== 'datos' && S.paises.length) p.set('p', S.paises.join(','));
  p.set('l', S.lang);
  history.replaceState(null, '', `#${S.vista}?${decodeURIComponent(p.toString())}`);
}
let espera;
const guarda = () => { clearTimeout(espera); espera = setTimeout(escribeEnlace, 120); };

// ---- elegir países ------------------------------------------------------------------------------------------------
function pon(iso) {
  if (S.paises.includes(iso)) return;
  if (S.paises.length >= TOPE) return avisa(t().tope);
  S.paises.push(iso); todo();
}
function quita(iso) { S.paises = S.paises.filter(p => p !== iso); todo(); }
const alterna = iso => S.paises.includes(iso) ? quita(iso) : pon(iso);
/** Otro indicador: se sigue en el mapa o en la gráfica grande, según dónde se estaba. */
function eligeInd(i) { S.ind = i; S.foco = null; if (S.vista !== 'evolucion') S.vista = 'mapa'; entera = false; todo(); }
/** El mapa de los socios de un país. */
function enfoca(iso, ind = S.ind) {
  if (!origen.sePuede(iso)) return;
  S.foco = iso; S.ind = ind; S.vista = 'mapa'; entera = false; todo();
}
function ve(vista) { S.vista = vista; S.foco = null; todo(); scrollTo(0, 0); }

/** El total del mundo junta datos y estimaciones, salvo donde toda la serie es de una clase. */
const sumaDe = ind => D.ind[ind].mundo && !todaDe(ind);

// ---- vista de mapa --------------------------------------------------------------------------------------------------
function pintaElige() {
  vacia($('elige'), GRUPOS.map(([g, is]) => h('div.grupo', {}, h('span', {}, t().grupo[g]), is.map(i =>
    h('button', { type: 'button', 'aria-pressed': String(i === S.ind), onclick: () => eligeInd(i) }, t().ind[i][0])))));
  vacia($('elige-sel'), GRUPOS.map(([g, is]) => h('optgroup', { label: t().grupo[g] }, is.map(i => h('option', { value: i, selected: i === S.ind }, t().ind[i][1])))));
}
function pintaLista() {
  const u = D.ind[S.ind].unidad, el = $('lista');
  if (S.ind === 'infantil') return pintaEncuestas(el);
  const f = Object.keys(D.ind[S.ind].v).map(iso => [iso, valor(S.ind, iso, S.ano)]).filter(x => x[1] !== null).sort((a, b) => b[1] - a[1]);
  const max = f[0]?.[1] || 1, unica = todaDe(S.ind);
  const filas = entera ? f : f.slice(0, 10);
  vacia(el, h('h2', {}, t().mayores(S.ano)), h('ol.orden', {}, filas.map(([iso, v], i) => h('li', {}, h('button', {
    type: 'button', 'aria-pressed': String(S.paises.includes(iso)), onclick: () => alterna(iso), title: explica(S.ind, iso, S.ano),
  }, h('span.n', {}, String(i + 1)), h('span.p', {}, nombre(iso)), h('b', {}, num(v, u)),
  h('em', {}, unica || clase(S.ind, iso, S.ano) === 'D' ? '' : h('abbr', { title: t().clase[clase(S.ind, iso, S.ano)] }, t().est)),
  h('i', { style: `width:calc((100% - 26px) * ${Math.max(0.004, v / max)})` }))))),
  f.length > 10 ? h('button.mas', { type: 'button', onclick: () => { entera = !entera; pintaLista(); } }, entera ? t().menos : t().todos(f.length)) : null);
}
function pintaEncuestas(el) {
  const f = [];
  for (const iso of Object.keys(D.ind.infantil.v)) {
    for (let a = D.hasta; a >= desde('infantil'); a--) {
      if (clase('infantil', iso, a) === 'D') { f.push([iso, a, valor('infantil', iso, a), { F: t().bm, G: t().oit_parte }[codigo('infantil', iso, a)] || t().oit]); break; }
    }
  }
  f.sort((a, b) => nombre(a[0]).localeCompare(nombre(b[0]), S.lang));
  const filas = entera ? f : f.slice(0, 10);
  vacia(el, h('h2', {}, t().encuestas), h('p.nota', {}, t().encuestas_nota), h('div.ancha', {}, h('table.encuestas', {}, h('thead', {}, h('tr', {}, [t().pais, t().encuesta, '%', t().fuente].map((c, i) => h(i === 2 ? 'th.n' : 'th', { scope: 'col' }, c)))),
    h('tbody', {}, filas.map(([iso, a, v, q]) => h('tr', {}, h('td', {}, h('button', { type: 'button', 'aria-pressed': String(S.paises.includes(iso)), onclick: () => alterna(iso) }, nombre(iso))), h('td', {}, String(a)), h('td.n', {}, num(v, '%').replace(/\s?%/, '')), h('td', {}, q)))))),
  f.length > 10 ? h('button.mas', { type: 'button', onclick: () => { entera = !entera; pintaLista(); } }, entera ? t().menos : t().todos(f.length)) : null);
}
function pintaSerie() {
  const el = $('serie'), ss = series(S.ind, S.paises, true), caja = h('div.g'), com = D.ind[S.ind].grupo === 'comercio';
  const hacia = S.ind === 'vende' ? 'vende' : 'compra', con = com ? S.paises.filter(origen.sePuede) : [];
  vacia(el, h('div.con-enlace', {}, h('h2', {}, t().serie), ss.length ? h('button.enlace', { type: 'button', onclick: () => ve('evolucion') }, t().g_ver) : null),
    ss.length ? caja : null, S.paises.length ? null : h('p.nota', {}, com ? t().serie_vacia_com : t().serie_vacia),
    notas(S.ind, S.paises, ss),
    con.length ? h('p.socios', {}, t().o_ver[hacia] + ': ', con.flatMap((iso, i) => [i ? ', ' : '', h('button.enlace', { type: 'button', onclick: () => { enfoca(iso, hacia); scrollTo(0, 0); } }, nombre(iso))])) : null,
    ss.length ? tabla(S.ind, ss) : null);
  if (ss.length) linea(caja, { ind: S.ind, ss, ano: S.ano, alto: 220, alAno: a => { S.ano = a; pintaMapa(); guarda(); } });
}
function pintaElegidos() {
  vacia($('elegidos'), S.paises.map((iso, i) => h('span.ficha', { style: `--c:var(--s${i + 1})` }, h('i'), nombre(iso),
    h('button', { type: 'button', 'aria-label': t().quitar(nombre(iso)), onclick: () => quita(iso) }, '×'))),
  S.paises.length ? h('a.ver', { href: '#pais', onclick: ev => { ev.preventDefault(); ve('pais'); } }, S.paises.length > 1 ? t().comparar : t().ver_ficha) : null);
}
function pintaAnos() {
  const d = desde(S.ind);
  if (S.ano < d) S.ano = d;
  $('ano').textContent = S.ano;
  $('anos').min = d; $('anos').max = D.hasta; $('anos').value = S.ano;
  $('anos').setAttribute('aria-label', t().ano);
}
/** La línea de encima: cómo se vuelve y, en el mapa de un país, los dos sentidos. */
function pintaPaso() {
  const foco = S.vista === 'mapa' && S.foco, el = $('paso');
  el.hidden = !foco && S.vista !== 'evolucion';
  if (el.hidden) return;
  vacia(el, foco ? h('div.sentidos', { role: 'group' }, origen.SENTIDOS.map(i => h('button', { type: 'button', 'aria-pressed': String(i === S.ind), onclick: () => enfoca(S.foco, i) }, t().origen[i].pestana))) : null,
    h('button.enlace', { type: 'button', onclick: () => ve('mapa') }, foco ? t().o_volver : t().g_volver));
}
/** La cabecera de la gráfica grande es la del indicador, sin cifra: no hay un año elegido. */
function pintaGrande() {
  $('titulo').textContent = t().ind[S.ind][1];
  $('descripcion').textContent = t().ind[S.ind][2];
  vacia($('cifra'));
  $('fuente').textContent = t().fuente_txt[S.ind] || t().fuente_txt[D.ind[S.ind].grupo];
  $('csv').hidden = SIN_TABLA.includes(S.ind);
  grande.pinta($('grande'), { pon, quita, guarda });
}
let vez = 0, enMapa = null;
async function pintaFoco() {
  const mia = ++vez, foco = S.foco, T = t().origen[S.ind];
  pintaAnos();
  let x;
  try { x = await origen.trae(); } catch (e) { if (mia === vez) { avisa(t().o_error); ve('mapa'); } return; }
  if (mia !== vez || S.foco !== foco) return;      // mientras cargaba se ha pedido otra cosa
  quitaGlobo();
  enMapa = origen.modelo(x, enfoca);
  $('titulo').textContent = T.titulo(nombre(foco));
  $('descripcion').textContent = T.texto;
  vacia($('cifra'));
  mapa.dibuja($('mapa'), enMapa);
  mapa.leyenda($('leyenda'));
  $('cuenta').textContent = t().o_calculo;
  const av = origen.avisos();
  pintaFranja(av);
  vacia($('elegidos'), h('span.ficha', { style: '--c:var(--acento)' }, h('i'), nombre(foco)),
    h('a.ver', { href: '#pais', onclick: ev => { ev.preventDefault(); S.paises = [foco, ...S.paises.filter(p => p !== foco)].slice(0, TOPE); ve('pais'); } }, t().ver_ficha));
  vacia($('serie'), origen.columna(x));
  vacia($('avisos-mapa'), h('div.avisos', {}, h('p', {}, t().ojo[S.ind]), parrafos(av.map(a => [null, a]))));
  origen.lista($('lista'), x, { enfoca: iso => { enfoca(iso); scrollTo(0, 0); }, entera, alterna: () => { entera = !entera; pintaFoco(); } });
  $('fuente').textContent = enMapa.fuente;
  $('csv').hidden = !x.filas.length;
}
/** Bajo la barra de los años, los que llevan aviso. */
function pintaFranja(av) {
  const d = desde(S.ind), n = D.hasta - d, f = a => 100 * Math.min(1, Math.max(0, (a - d) / n));
  $('franja').hidden = !av.length;
  vacia($('franja'), h('span', {}, t().con_aviso_t), h('div', {}, av.map(a => h('i', { class: a.a <= d && a.b >= D.hasta ? 'todos' : null, style: `left:${f(a.a - 0.5)}%;width:${f(a.b + 0.5) - f(a.a - 0.5)}%`, title: `${t().anos(a.a, a.b)}. ${a.txt}` }))));
}
function pintaMapa() {
  if (S.foco) return pintaFoco();
  vez++;
  quitaGlobo();
  pintaAnos();
  pintaFranja([]);
  const x = t().ind[S.ind], u = D.ind[S.ind].unidad, w = mundo(S.ind, S.ano);
  $('titulo').textContent = x[1];
  $('descripcion').textContent = x[2];
  const media = S.ind === 'pobreza' || S.ind === 'sinproteccion';
  vacia($('cifra'), w !== null ? [h('b', {}, num(w, u)), h('span', {}, `${media ? t().media_mundo : `${u === '%' || u === 'personas' ? '' : (S.lang === 'es' && w >= 1e6 ? 'de ' : '') + t().unidad[u] + ' '}${t().en_mundo}`}, ${S.ano}`), sumaDe(S.ind) ? h('span', {}, ['personas', 'horas'].includes(u) ? t().suma : t().mezcla) : ''] : null);
  enMapa = mapa.deIndicador(alterna);
  mapa.dibuja($('mapa'), enMapa);
  mapa.leyenda($('leyenda'));
  $('cuenta').textContent = mapa.cuenta();
  const ojo = t().ojo[S.ind];
  const av = S.paises.flatMap(iso => avisosDe(S.ind, iso).map(a => [iso, a]));
  vacia($('avisos-mapa'), ojo || av.length ? h('div.avisos', {}, ojo ? h('p', {}, ojo) : null,
    parrafos(av)) : null);
  $('fuente').textContent = t().fuente_txt[S.ind] || t().fuente_txt[D.ind[S.ind].grupo];
  $('csv').hidden = SIN_TABLA.includes(S.ind);
  pintaElegidos(); pintaSerie(); pintaLista();
}

// ---- tocar los años --------------------------------------------------------------------------------------------------
const IC = { play: 'M6 4v12l10-6Z', para: 'M5 4h3.6v12H5zM11.4 4H15v12h-3.6z' };
const icono = k => { $('play').innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${IC[k]}" fill="currentColor"/></svg>`; $('play').setAttribute('aria-label', k === 'play' ? t().reproducir : t().parar); };
function para() { clearInterval(tocando); tocando = null; icono('play'); }
function toca() {
  if (tocando) return para();
  if (S.ano >= D.hasta) S.ano = desde(S.ind);
  icono('para');
  tocando = setInterval(() => { if (S.ano >= D.hasta) { para(); return guarda(); } S.ano++; pintaMapa(); }, 420);
}

// ---- descargas --------------------------------------------------------------------------------------------------------
function baja(blob, n) {
  const a = h('a', { href: URL.createObjectURL(blob), download: n });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
// se ven, pero su tabla no se descarga
const SIN_TABLA = TABLA_INFANTIL ? [] : ['infantil'];
const q = x => `"${String(x).replaceAll('"', '""')}"`;
function bajaTabla(nombreFichero, unidad, titulo, cab, filas, ...mas) {
  const pie = [`# ${titulo} (${unidad})`, `# ${$('fuente').textContent}`, `# ${t().cite}`, ...mas.filter(Boolean).map(x => `# ${x}`)];
  baja(new Blob(['\ufeff' + [...pie, cab, ...filas].join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }), `${nombreFichero}.csv`);
}
async function csvSocios() {
  const foco = S.foco, ano = S.ano, T = t().origen[S.ind], x = await origen.trae();
  bajaTabla(`${T.fichero}_${foco}_${ano}`, t().unidad.horas, `${T.titulo(nombre(foco))}, ${ano}`,
    S.lang === 'es' ? 'iso3,pais,ano,horas,parte_pct,clase,aviso' : 'iso3,country,year,hours,share_pct,class,caveat', origen.filasCsv(x, q), t().o_calculo, ...origen.avisosAno().map(a => a.txt), x.oculto ? t().o_faltan : null);
}
function csv() {
  if (S.foco) return csvSocios();
  if (SIN_TABLA.includes(S.ind)) return;
  // en la gráfica grande, lo que se ve en ella; en el mapa, la serie de los países elegidos o, sin ellos, todos los del año que se ve
  const filas = [], larga = S.vista === 'evolucion' || S.paises.length, [a0, a1] = S.vista === 'evolucion' ? grande.tramo() : [desde(S.ind), D.hasta];
  if (S.vista === 'evolucion' && !S.paises.length) return csvMundo(a0, a1);
  const isos = S.paises.length ? S.paises : Object.keys(D.ind[S.ind].v);
  const anos = larga ? Array.from({ length: a1 - a0 + 1 }, (_, i) => a0 + i) : [S.ano];
  for (const iso of isos) for (const a of anos) {
    const v = valor(S.ind, iso, a);
    filas.push([iso, q(nombre(iso)), a, v ?? '', q(t().clase[v === null ? '-' : clase(S.ind, iso, a)]), q(explica(S.ind, iso, a)), q(v === null ? '' : avisosDe(S.ind, iso, a).map(z => z.txt).join(' '))].join(','));
  }
  bajaTabla(`${S.ind}_${S.paises.length ? S.paises.join('-') : S.ano}`, t().unidad[D.ind[S.ind].unidad], t().ind[S.ind][1],
    S.lang === 'es' ? 'iso3,pais,ano,valor,clase,de_donde_sale,aviso' : 'iso3,country,year,value,class,where_it_comes_from,caveat', filas, t().ojo[S.ind]);
}
function csvMundo(a0, a1) {
  const filas = [], es = S.lang === 'es';
  for (let a = a0; a <= a1; a++) filas.push(['', q(t().mundo), a, mundo(S.ind, a) ?? ''].join(','));
  bajaTabla(`${S.ind}_${es ? 'mundo' : 'world'}`, t().unidad[D.ind[S.ind].unidad], t().ind[S.ind][1], es ? 'iso3,pais,ano,valor' : 'iso3,country,year,value', filas,
    todaDe(S.ind) ? t()['toda_' + todaDe(S.ind)] : ['personas', 'horas'].includes(D.ind[S.ind].unidad) ? t().suma : t().mezcla, t().ojo[S.ind]);
}
async function png() {
  if (S.vista === 'evolucion') {
    const n = document.querySelector('#g-linea svg');
    return n && baja(await mapa.imagen(grande.paraImagen(), n), `${S.ind}_${grande.tramo().join('-')}.png`);
  }
  baja(await mapa.imagen(enMapa), S.foco ? `${t().origen[S.ind].fichero}_${S.foco}_${S.ano}.png` : `${S.ind}_${S.ano}.png`);
}

// ---- todo --------------------------------------------------------------------------------------------------------------
const oscuro = () => { const e = document.documentElement.dataset.tema; return e ? e === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches; };
function textos() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t()[e.dataset.t]; });
  document.title = t().marca;
  $('idioma').textContent = S.lang === 'es' ? 'EN' : 'ES';
  $('idioma').setAttribute('aria-label', t().otro_idioma);
  $('tema').setAttribute('aria-label', oscuro() ? t().tema_claro : t().tema_oscuro);
  $('pie-version').textContent = t().pie_version(D.version);
  buscador($('busca-mapa'), { texto: t().buscar, alElegir: iso => S.foco ? origen.sePuede(iso) ? enfoca(iso) : avisa(explica(S.ind, iso, S.ano)) : pon(iso) });
  icono(tocando ? 'para' : 'play');
}
function todo() {
  quitaGlobo();
  if (S.vista !== 'mapa' && tocando) para();
  // la gráfica grande vive en la misma página que el mapa: cambia lo de debajo del título
  const donde = S.vista === 'evolucion' ? 'mapa' : S.vista, g = S.vista === 'evolucion';
  for (const v of ['mapa', 'pais', 'datos']) $('v-' + v).hidden = v !== donde;
  document.querySelectorAll('[data-vista]').forEach(a => a.dataset.vista === donde ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('cuerpo').hidden = g; $('grande').hidden = !g;
  $('v-mapa').classList.toggle('con-foco', S.vista === 'mapa' && !!S.foco);
  if (donde === 'mapa') { pintaElige(); pintaPaso(); if (g) pintaGrande(); else pintaMapa(); }
  if (S.vista === 'pais') pintaFicha($('v-pais'), { cambia: i => { if (i) { eligeInd(i); scrollTo(0, 0); } else guarda(); }, pon, quita, enfoca: (iso, ind) => { enfoca(iso, ind); scrollTo(0, 0); } });
  if (S.vista === 'datos') pintaDatos($('v-datos'));
  guarda();
}

async function arranca() {
  try {
    await carga();
    await mapa.prepara();
  } catch (e) {
    $('espera').textContent = 'No se han podido cargar los datos. Recarga la página. / The data could not be loaded. Reload the page.';
    throw e;
  }
  if (!navigator.language?.startsWith('es')) S.lang = 'en';
  try { const l = localStorage.getItem('idioma'); if (IDIOMAS[l]) S.lang = l; } catch (e) { /* sin memoria */ }
  leeEnlace();
  $('espera').remove();
  textos(); todo();

  document.querySelectorAll('[data-vista], .marca').forEach(a => a.addEventListener('click', ev => {
    ev.preventDefault(); ve(a.dataset.vista || 'mapa');
  }));
  $('ir-legal').addEventListener('click', ev => {
    ev.preventDefault(); ve('datos'); $('legal').scrollIntoView();
  });
  addEventListener('hashchange', () => { leeEnlace(); textos(); todo(); });
  $('idioma').addEventListener('click', () => {
    S.lang = S.lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('idioma', S.lang); } catch (e) { /* sin memoria */ }
    mapa.olvida(); textos(); todo();
  });
  $('tema').addEventListener('click', () => {
    const e = oscuro() ? 'claro' : 'oscuro';
    document.documentElement.dataset.tema = e;
    try { localStorage.setItem('tema', e); } catch (x) { /* sin memoria */ }
    textos();
  });
  $('elige-sel').addEventListener('change', ev => eligeInd(ev.target.value));
  $('anos').addEventListener('input', ev => { para(); S.ano = +ev.target.value; pintaMapa(); guarda(); });
  // si el dedo solo pasaba por la barra para bajar la página, el año se queda como estaba
  let antes = null;
  $('anos').addEventListener('pointerdown', () => { antes = S.ano; });
  $('anos').addEventListener('pointercancel', () => { if (antes !== null) { S.ano = antes; antes = null; pintaMapa(); guarda(); } });
  $('play').addEventListener('click', toca);
  $('copiar').addEventListener('click', async () => {
    escribeEnlace();
    try { await navigator.clipboard.writeText(location.href); avisa(t().copiado); } catch (e) { avisa(t().nocopiado); }
  });
  $('csv').addEventListener('click', csv);
  $('png').addEventListener('click', png);
  let w = innerWidth, r;
  addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(r); r = setTimeout(todo, 150); });
  document.documentElement.dataset.listo = 'si';
}
// D3 y TopoJSON entran con defer: los módulos corren después
arranca();
