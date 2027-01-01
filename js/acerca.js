// «Datos y avisos»: qué es cada cifra, de dónde sale, qué no se debe leer y qué no se enseña.
// Los textos fijos no llevan cifras de la base: cambian con cada versión. Las que hacen falta se cuentan aquí mismo.
import { D, S, t, h, vacia, claseDe } from './base.js';
import { GRUPOS } from './textos.js';
import { legal, CORREO } from './legal.js';
import { TABLA_INFANTIL } from './ajustes.js';

/** De cada cien casillas de trabajadores con cifra desde 1991, cuántas calcula la propia OIT. */
function modeladas() {
  const x = D.ind.trabajadores;
  let n = 0, m = 0;
  for (const [iso, v] of Object.entries(x.v)) v.forEach((q, i) => {
    if (q === null || x.desde + i < 1991) return;
    n++;
    const c = x.c[iso];
    if (claseDe(c.length === 1 ? c : c[i]) === 'M') m++;
  });
  return Math.round(100 * m / n);
}
const LICENCIA_INFANTIL = TABLA_INFANTIL
  ? { es: 'Licencia CC BY 4.0.', en: 'Licence: CC BY 4.0.' }
  : { es: 'Su tabla no se ofrece para descargar.', en: 'Its table is not offered for download.' };

const TXT = {
  es: {
    h1: 'Datos y avisos',
    intro: 'Esta base de datos forma parte de una investigación de la Universidad de Granada sobre la historia global del trabajo agrario y su relación con la producción de alimentos, el comercio internacional y las desigualdades laborales.',
    marcas: 'Cómo leer una cifra',
    marcas_l: [
      ['Dato.', 'La fuente da una cifra para ese país y ese año. Puede llevar un ajuste nuestro; si lo lleva, se dice.'],
      ['Modelo de la fuente.', 'La publica la fuente, pero la calcula ella, sin una encuesta de ese año.'],
      ['Estimación.', 'La calcula la base: con la línea entre dos datos, con el crecimiento de otra serie o con la renta del país.'],
      ['Gris.', 'Falta el dato propio del país, la cifra tiene un fallo conocido o el país era entonces parte de otro. No quiere decir cero.'],
    ],
    tabla: 'Qué hay de cada cosa', cols: ['Indicador', 'Años', 'Países', 'De dónde sale'],
    de: {
      trabajadores: 'OIT, a través del Banco Mundial, desde 1991. Antes, ese nivel llevado hacia atrás con el crecimiento que dan Groningen, Mitchell, MOxLAD, Maddison u Our World in Data.',
      horas: 'Trabajadores por horas por persona.',
      jornada: 'Encuestas de la OIT. En parte de los países se multiplican por un número fijo, para acercarlas a lo que se mide en el campo.',
      valor: 'Banco Mundial, entre los trabajadores de la base.',
      salario: 'OIT. Donde falta, movido con la renta del país.',
      pobreza: 'OIT. Es un modelo suyo.',
      sinproteccion: 'OIT. Un dato se repite cinco años como mucho.',
      infantil: 'Encuestas del Banco Mundial (7 a 14 años) y de la OIT (5 a 17). Entre dos encuestas, línea recta; antes de la primera y después de la última, el dato se mueve con la renta del país.',
      fuera: 'Horas de cada producto seguidas por el comercio hasta quien lo consume, también cuando se compra para volver a vender. Con balances de la FAO. Sin forraje.',
      compra: 'Lo mismo, en horas.', vende: 'Lo mismo, en horas.',
    },
    no: 'Lo que no se puede concluir',
    no_l: () => [
      'El trabajo infantil no vale para ordenar países ni regiones, ni para decir que un país rico está mejor o peor que otro. Para 2020, la base se queda por debajo del total que estima la OIT.',
      `No todos los trabajadores desde 1991 son dato de encuesta. De cada cien casillas de país y año, la OIT calcula ella misma unas ${modeladas()}.`,
      'En algunos países puede faltar gente en parte de los años. Su ficha dice cuáles. No los compares con los demás.',
      'La pobreza y la falta de protección social son de todo el país, no solo de quien trabaja en el campo.',
      'El mapa de dónde viene el trabajo es un cálculo de la base. El total de un país es más seguro que su reparto entre países, sobre todo antes de 1991.',
      'El reparto entre cultivos de China y Vietnam no es un dato de campo antes de 2010.',
    ],
    fuera_t: 'Lo que no se enseña, y por qué',
    fuera_l: [
      'Trabajo forzoso. El índice de Walk Free tiene todos los derechos reservados.',
      'Trabajo infantil de los países sin encuesta. La base lo estima solo con la renta.',
      'Trabajo infantil de Yemen desde 2015. La base avisa de que le sale demasiado alto.',
      'Pobreza de muchos países de renta alta. La OIT no da cifra y la base supone un cero.',
      'Lo que compran algunos países en años con un fallo conocido, como México, y el comercio de aquellos a los que les faltan compras o ventas, como Singapur. Tampoco se enseña desde el país que les vende o les compra.',
      'Horas por hectárea o por tonelada de cada cultivo. Antes de 2010 no se pueden leer como una medida.',
      'Los años 2022 a 2024, que en la base son provisionales.',
    ],
    version: 'Versión y cita',
    version_p: v => `Base de trabajo agrario, versión ${v}, cerrada el 31 de diciembre de 2026. Las cifras de esta web salen de ella; aquí solo se redondean o se pasan a porcentaje. Los años llegan hasta 2021.`,
    cita: 'Infante-Amate, J. y Escalante Moreno, H. Agricultores del Mundo: base de datos global sobre trabajo agrario en perspectiva histórica. Universidad de Granada. DOI Zenodo pendiente.',
    equipo: 'Equipo', eq: [['Juan Infante-Amate', 'Universidad de Granada', 'https://orcid.org/0000-0003-1446-7181'], ['Helios Escalante Moreno', 'Universidad de Granada', 'https://orcid.org/0000-0001-8615-1050']],
    dinero: 'Investigación vinculada a proyectos del Ministerio de Ciencia, Innovación y Universidades / Agencia Estatal de Investigación y a contrato predoctoral FPI asociado.',
    fuentes: 'Fuentes', fuentes_p: 'El equipo de esta web ha convertido, ajustado o completado estos datos. Cite la fuente de cada cifra, además de esta web.', enlace: 'Enlace',
    mapa: 'Mapa: hecho con Natural Earth, en la copia de world-atlas. Letra: Archivo, licencia SIL OFL. Las fronteras son las del mapa y no dicen nada sobre su legalidad.',
  },
  en: {
    h1: 'Data and caveats',
    intro: 'This database is part of a University of Granada research project on the global history of agricultural labour and its links with food production, international trade and labour inequalities.',
    marcas: 'How to read a figure',
    marcas_l: [
      ['Data.', 'The source gives a figure for that country and year. It may carry an adjustment of ours; if so, we say it.'],
      ['Model by the source.', 'The source publishes it, but works it out itself, without a survey for that year.'],
      ['Estimate.', 'Worked out by the dataset: from the line between two figures, the growth of another series or the income of the country.'],
      ['Grey.', 'The country has no data of its own, the figure has a known fault or the country was then part of another. It does not mean zero.'],
    ],
    tabla: 'What there is for each indicator', cols: ['Indicator', 'Years', 'Countries', 'Where it comes from'],
    de: {
      trabajadores: 'ILO, through the World Bank, from 1991. Before that, the same level taken back with the growth given by Groningen, Mitchell, MOxLAD, Maddison or Our World in Data.',
      horas: 'Workers times hours per person.',
      jornada: 'ILO surveys. In some countries they are multiplied by a fixed number, to bring them closer to what is measured in the field.',
      valor: 'World Bank, divided by the workers of the dataset.',
      salario: 'ILO. Where it is missing, moved with the income of the country.',
      pobreza: 'ILO. It is a model of theirs.',
      sinproteccion: 'ILO. A figure is repeated for five years at most.',
      infantil: 'Surveys from the World Bank (ages 7 to 14) and the ILO (ages 5 to 17). Between two surveys, a straight line; before the first and after the last, the figure moves with the income of the country.',
      fuera: 'Hours of each product followed through trade to whoever consumes it, also when it is bought to be sold again. With FAO balances. Fodder not included.',
      compra: 'The same, in hours.', vende: 'The same, in hours.',
    },
    no: 'What cannot be concluded',
    no_l: () => [
      'Child labour is not fit for ranking countries or regions, or for saying that one rich country does better or worse than another. For 2020 the dataset falls below the total estimated by the ILO.',
      `Not all workers from 1991 are survey data. Of every hundred country-years, the ILO works out about ${modeladas()} itself.`,
      'In some countries workers may be missing in some years. Their page says which. Do not compare them with the others.',
      'Poverty and lack of social protection are for the whole country, not only for those working in agriculture.',
      'The map of where the work comes from is worked out by the dataset. The total of a country is more certain than its split between countries, above all before 1991.',
      'The split between crops in China and Vietnam is not a field measurement before 2010.',
    ],
    fuera_t: 'What is not shown, and why',
    fuera_l: [
      'Forced labour. The Walk Free index has all rights reserved.',
      'Child labour in countries without a survey. The dataset estimates it from income alone.',
      'Child labour in Yemen from 2015. The dataset warns that it comes out too high.',
      'Poverty in many high-income countries. The ILO gives no figure and the dataset assumes zero.',
      'What some countries buy in years with a known fault, such as Mexico, and the trade of those with missing purchases or sales, such as Singapore. It is not shown from the country that sells to them or buys from them either.',
      'Hours per hectare or per tonne of each crop. Before 2010 they cannot be read as a measurement.',
      'The years 2022 to 2024, which are provisional in the dataset.',
    ],
    version: 'Version and citation',
    version_p: v => `Agricultural labour dataset, version ${v}, closed on 31 December 2026. The figures on this site come from it; here they are only rounded or turned into percentages. Years run to 2021.`,
    cita: 'Infante-Amate, J. and Escalante Moreno, H. Workers of the World: a global database on agricultural labour in historical perspective. University of Granada. Zenodo DOI forthcoming.',
    equipo: 'Team', eq: [['Juan Infante-Amate', 'University of Granada', 'https://orcid.org/0000-0003-1446-7181'], ['Helios Escalante Moreno', 'University of Granada', 'https://orcid.org/0000-0001-8615-1050']],
    dinero: 'Funding: research linked to projects from the Spanish Ministry of Science, Innovation and Universities / State Research Agency and to an associated predoctoral FPI contract.',
    fuentes: 'Sources', fuentes_p: 'The team behind this website has converted, adjusted or completed these data. Please cite the source of each figure as well as this website.', enlace: 'Link',
    mapa: 'Made with Natural Earth, from the world-atlas copy. Typeface: Archivo, SIL OFL licence. Borders are those of the map and say nothing about their legal status.',
  },
};
// [cita, enlace]. La cita va como la pide cada casa; lo demás, en el idioma de la página.
const FUENTES = {
  es: [
    ['International Labour Organization. ILOSTAT database. Geneva: ILO (horas por persona, salario, pobreza y protección social). Las horas, consultadas el 17 de junio de 2026. Licencia CC BY 4.0.', 'https://ilostat.ilo.org/'],
    ['International Labour Organization. ILOSTAT database. Geneva: ILO (trabajo infantil, de 5 a 17 años). Fichero bajado el 16 de agosto de 2024. ' + LICENCIA_INFANTIL.es, 'https://ilostat.ilo.org/'],
    ['The World Bank: World Development Indicators: ILO Modelled Estimates, International Labour Organization (trabajadores). Licencia CC BY 4.0.', 'https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS'],
    ['The World Bank: World Development Indicators: Country official statistics; OECD National Accounts data files; World Bank staff estimates (valor añadido). Licencia CC BY 4.0.', 'https://data.worldbank.org/indicator/NV.AGR.TOTL.KD'],
    ['The World Bank: World Development Indicators: Country official statistics; OECD National Accounts data files; World Bank staff estimates (renta por habitante, la que mueve las estimaciones). Licencia CC BY 4.0. Solo se usa para calcular.', 'https://data.worldbank.org/indicator/NY.GDP.PCAP.KD'],
    ['The World Bank: World Development Indicators: International Comparison Program; OECD; Eurostat; IMF; World Bank staff estimates (renta por habitante en paridad de compra, para los precios de los salarios). Licencia CC BY 4.0. Solo se usa para calcular.', 'https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.KD'],
    ['The World Bank: World Development Indicators: Understanding Children\'s Work, ILO, UNICEF y World Bank (trabajo infantil, de 7 a 14 años). Edición del 19 de septiembre de 2024. ' + LICENCIA_INFANTIL.es, 'https://data.worldbank.org/indicator/SL.AGR.0714.ZS'],
    ['United Nations (2024). World Population Prospects 2024 (niños de cada edad). Licencia CC BY 3.0 IGO. Solo se usa para calcular.', 'https://population.un.org/wpp/'],
    ['FAO. 2025. FAOSTAT: Production: Crops and livestock products. Consultado el 12 de junio de 2026. Licencia CC BY 4.0.', 'https://www.fao.org/faostat/en/#data/QCL'],
    ['FAO. 2025. FAOSTAT: Emissions from Livestock. Consultado el 11 de septiembre de 2025. Licencia CC BY 4.0.', 'https://www.fao.org/faostat/en/#data/GLE'],
    ['FAO. FAOSTAT: balances y comercio de productos agrarios. Los balances se hacen con el programa whep (Covaci, Aguilera, Beckmann, Infante y Morgan) y el comercio entre países sale de nuestra base bilateral_trade 2.0.0. Licencia CC BY 4.0.', 'https://www.fao.org/faostat/en/#data'],
    ['Source: UN Comtrade. Solo para saber con qué país se comercia, hasta 1990. Agregado y convertido por el equipo de esta web.', 'https://comtradeplus.un.org/'],
    ['European Commission. Farm Accountancy Data Network (FADN), base pública (horas de cada producto en Europa). Solo se usa para calcular.', 'https://agridata.ec.europa.eu/extensions/FADNPublicDatabase/FADNPublicDatabase.html'],
    ['Bentze, T. (2024). LSMS-ISA harmonised dataset on agricultural productivity and welfare in Sub-Saharan Africa v.1.1. Zenodo (horas de cada producto en África). Licencia CC BY 4.0. Solo se usa para calcular.', 'https://doi.org/10.5281/zenodo.14016696'],
    ['Horas de cada producto en los demás países: estadísticas de costes agrarios, como las de la India, China y Azerbaiyán, y estudios publicados. La base guarda la referencia de cada uno.', null],
    ['Timmer, M. P., de Vries, G. J., & de Vries, K. (2015). Patterns of Structural Change in Developing Countries. En J. Weiss, & M. Tribe (Eds.), Routledge Handbook of Industry and Development (pp. 65-83). Routledge. Es la base GGDC 10-Sector Database.', 'https://www.rug.nl/ggdc/structuralchange/previous-sector-database/10-sector-2014'],
    ['Kruse, H., E. Mensah, K. Sen, and G. J. de Vries (2022). A manufacturing renaissance? Industrialization trends in the developing world. IMF Economic Review. Es la base GGDC/UNU-WIDER Economic Transformation Database. Licencia CC BY 4.0.', 'https://doi.org/10.1057/s41308-022-00183-7'],
    ['Bolt, J. y van Zanden, J. L. (2024), Maddison Project Database 2023. Licencia CC BY 4.0. Solo se usa para calcular.', 'https://doi.org/10.1111/joes.12618'],
    ['Mitchell, B. R., International Historical Statistics. Palgrave Macmillan. Solo se usa para calcular; sus tablas no se ofrecen.', null],
    ['MOxLAD, Montevideo-Oxford Latin American Economic History Database. Solo se usa para calcular.', null],
    ['Empleo por sector, a través de Our World in Data. Solo se usa para calcular.', 'https://ourworldindata.org/agricultural-employment'],
  ],
  en: [
    ['International Labour Organization. ILOSTAT database. Geneva: ILO (hours per person, wages, poverty and social protection). Hours accessed on 17 June 2026. Licence: CC BY 4.0.', 'https://ilostat.ilo.org/'],
    ['International Labour Organization. ILOSTAT database. Geneva: ILO (child labour, ages 5 to 17). File downloaded on 16 August 2024. ' + LICENCIA_INFANTIL.en, 'https://ilostat.ilo.org/'],
    ['The World Bank: World Development Indicators: ILO Modelled Estimates, International Labour Organization (workers). Licence: CC BY 4.0.', 'https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS'],
    ['The World Bank: World Development Indicators: Country official statistics; OECD National Accounts data files; World Bank staff estimates (value added). Licence: CC BY 4.0.', 'https://data.worldbank.org/indicator/NV.AGR.TOTL.KD'],
    ['The World Bank: World Development Indicators: Country official statistics; OECD National Accounts data files; World Bank staff estimates (income per person, the one that moves the estimates). Licence: CC BY 4.0. Used only for calculation.', 'https://data.worldbank.org/indicator/NY.GDP.PCAP.KD'],
    ['The World Bank: World Development Indicators: International Comparison Program; OECD; Eurostat; IMF; World Bank staff estimates (income per person at purchasing power parity, for the prices of wages). Licence: CC BY 4.0. Used only for calculation.', 'https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.KD'],
    ['The World Bank: World Development Indicators: Understanding Children\'s Work, ILO, UNICEF and World Bank (child labour, ages 7 to 14). Edition of 19 September 2024. ' + LICENCIA_INFANTIL.en, 'https://data.worldbank.org/indicator/SL.AGR.0714.ZS'],
    ['United Nations (2024). World Population Prospects 2024 (children of each age). Licence: CC BY 3.0 IGO. Used only for calculation.', 'https://population.un.org/wpp/'],
    ['FAO. 2025. FAOSTAT: Production: Crops and livestock products. Accessed on 12 June 2026. Licence: CC BY 4.0.', 'https://www.fao.org/faostat/en/#data/QCL'],
    ['FAO. 2025. FAOSTAT: Emissions from Livestock. Accessed on 11 September 2025. Licence: CC BY 4.0.', 'https://www.fao.org/faostat/en/#data/GLE'],
    ['FAO. FAOSTAT: balances and trade of agricultural products. The balances are built with the whep software (Covaci, Aguilera, Beckmann, Infante and Morgan) and trade between countries comes from our bilateral_trade 2.0.0 dataset. Licence: CC BY 4.0.', 'https://www.fao.org/faostat/en/#data'],
    ['Source: UN Comtrade. Only to know which country trades with which, until 1990. Aggregated and converted by the team behind this website.', 'https://comtradeplus.un.org/'],
    ['European Commission. Farm Accountancy Data Network (FADN), public database (hours for each product in Europe). Used only for calculation.', 'https://agridata.ec.europa.eu/extensions/FADNPublicDatabase/FADNPublicDatabase.html'],
    ['Bentze, T. (2024). LSMS-ISA harmonised dataset on agricultural productivity and welfare in Sub-Saharan Africa v.1.1. Zenodo (hours for each product in Africa). Licence: CC BY 4.0. Used only for calculation.', 'https://doi.org/10.5281/zenodo.14016696'],
    ['Hours for each product in other countries: farm cost statistics, such as those of India, China and Azerbaijan, and published studies. The dataset keeps the reference of each one.', null],
    ['Timmer, M. P., de Vries, G. J., & de Vries, K. (2015). Patterns of Structural Change in Developing Countries. In J. Weiss, & M. Tribe (Eds.), Routledge Handbook of Industry and Development (pp. 65-83). Routledge. This is the GGDC 10-Sector Database.', 'https://www.rug.nl/ggdc/structuralchange/previous-sector-database/10-sector-2014'],
    ['Kruse, H., E. Mensah, K. Sen, and G. J. de Vries (2022). A manufacturing renaissance? Industrialization trends in the developing world. IMF Economic Review. This is the GGDC/UNU-WIDER Economic Transformation Database. Licence: CC BY 4.0.', 'https://doi.org/10.1057/s41308-022-00183-7'],
    ['Bolt, J. and van Zanden, J. L. (2024), Maddison Project Database 2023. Licence: CC BY 4.0. Used only for calculation.', 'https://doi.org/10.1111/joes.12618'],
    ['Mitchell, B. R., International Historical Statistics. Palgrave Macmillan. Used only for calculation; its tables are not offered.', null],
    ['MOxLAD, Montevideo-Oxford Latin American Economic History Database. Used only for calculation.', null],
    ['Employment by sector, through Our World in Data. Used only for calculation.', 'https://ourworldindata.org/agricultural-employment'],
  ],
};

export function pinta(el) {
  const x = TXT[S.lang], leg = legal(S.lang);
  const enlace = (n, u) => u ? h('a', { href: u, target: '_blank', rel: 'noopener' }, n) : n;
  vacia(el, h('div.texto', {},
    h('h1', {}, x.h1), h('p.entrada', {}, x.intro),
    h('h2', {}, x.marcas), h('ul', {}, x.marcas_l.map(([a, b]) => h('li', {}, h('b', {}, a), ' ', b))),
    h('h2', {}, x.no), h('ul', {}, x.no_l().map(a => h('li', {}, a))),
    h('h2', {}, x.fuera_t), h('ul', {}, x.fuera_l.map(a => h('li', {}, a))),
    h('h2', {}, x.tabla),
    h('div.ancha', { tabindex: 0 }, h('table', {}, h('thead', {}, h('tr', {}, x.cols.map(c => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, GRUPOS.flatMap(g => g[1]).map(i => h('tr', {}, h('th', { scope: 'row' }, t().ind[i][0]), h('td.n', {}, `${D.ind[i].desde}-${D.hasta}`),
        h('td.n', {}, String(Object.keys(D.ind[i].v).length)), h('td', {}, x.de[i])))))),
    h('h2', {}, x.fuentes), h('p', {}, x.fuentes_p), h('ul', {}, FUENTES[S.lang].map(([n, u]) => h('li', {}, n, u ? [' ', enlace(x.enlace, u)] : null))), h('p', {}, x.mapa),
    h('h2', {}, x.version), h('p', {}, x.version_p(D.version)), h('p.cita', {}, x.cita),
    h('h2', {}, x.equipo), h('ul', {}, x.eq.map(([n, u, o]) => h('li', {}, enlace(n, o), ', ', u))), h('p', {}, x.dinero),
    h('h2', { id: 'legal' }, t().legal_titulo), leg.map(p => h('p', {}, p.split(CORREO).flatMap((q, i) => i ? [h('a', { href: 'mailto:' + CORREO }, CORREO), q] : q)))));
}
