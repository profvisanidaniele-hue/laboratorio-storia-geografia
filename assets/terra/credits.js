const commons = 'https://commons.wikimedia.org/wiki/File:';
const cc = 'https://creativecommons.org/licenses/';
const nasa = 'https://commons.wikimedia.org/wiki/Template:PD-USGov-NASA';
const pd = 'https://creativecommons.org/publicdomain/mark/1.0/';
const sources = [
  ['Apollo 17 · Terra dallo spazio', commons + 'The_Earth_seen_from_Apollo_17.jpg', 'NASA / equipaggio Apollo 17 · Pubblico dominio', nasa],
  ['Blue Marble · Composito satellitare', commons + 'World.topo.2004-08.png', 'Reto Stöckli e NASA · Pubblico dominio', nasa],
  ['Lago Moraine', commons + 'Moraine_Lake_17092005.jpg', 'Gorgo · Pubblico dominio', pd],
  ['Struttura terrestre', 'https://pubs.usgs.gov/gip/dynamic/inside.html', 'USGS, This Dynamic Earth · Modelli originali'],
  ['Raggi della struttura terrestre', 'https://web.ics.purdue.edu/~braile/edumod/earthint/earthint.htm', 'Larry W. Braile, Purdue University · Riferimento scientifico'],
  ['Terre emerse, coste e linea dei 200 m', 'https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-bathymetry/', 'Natural Earth · Pubblico dominio', 'https://www.naturalearthdata.com/about/terms-of-use/'],
  ['Wegener, tavola USGS', 'https://www.usgs.gov/media/files/wegeners-continental-puzzle-exercise', 'USGS · Pubblico dominio'],
  ['Ritratto di Alfred Wegener', commons + 'Alfred_Wegener_ca.1924-30.jpg', 'Autore ignoto · Pubblico dominio'],
  ['Fossile di Mesosaurus', commons + 'Mesosaurus.jpg', 'Tommy from Arad · CC BY 2.0', cc + 'by/2.0/'],
  ['Fossile di Glossopteris', commons + 'Glossopteris_2026.jpg', 'Anushka10patel · CC BY 4.0 · Dettaglio ritagliato dalla foto', cc + 'by/4.0/'],
  ['Siccar Point', commons + 'Siccar_Point.jpg', 'Anne Burgess · CC BY-SA 2.0 · Versione WebP', cc + 'by-sa/2.0/'],
  ['Serie paleogeografica PALEOMAP PaleoDEMs', 'https://doi.org/10.5281/zenodo.5460860', 'Christopher R. Scotese e Nicky M. Wright (2018) · CC BY 4.0 · Rielaborazione cromatica dei dati', cc + 'by/4.0/'],
  ['Planisfero dei margini delle placche, riferimento USGS', 'https://www.usgs.gov/media/images/tectonic-plate-boundaries', 'USGS · Pubblico dominio'],
  ['Dati dei confini delle placche PB2002', 'https://github.com/fraxen/tectonicplates', 'Peter Bird (2003), Hugo Ahlenius / Nordpil · ODC-BY 1.0 · Proiezione e categorizzazione adattate', 'https://opendatacommons.org/licenses/by/1-0/'],
  ['Movimenti e dinamica delle placche', 'https://pubs.usgs.gov/gip/dynamic/understanding.html', 'USGS, This Dynamic Earth · Modelli originali'],
  ['Everest e Himalaya dall’ISS', commons + 'Everest_and_Himalayas_from_ISS.jpg', 'NASA · Pubblico dominio', nasa],
  ['Cotopaxi, Ecuador', commons + 'Cotopaxi.jpg', 'Emmett Hume · CC BY 2.0', cc + 'by/2.0/'],
  ['Rift di Þingvellir', commons + 'Iceland_Rift.JPG', 'Rjglewis · Pubblico dominio', pd],
  ['Faglia di San Andreas', 'https://www.loc.gov/pictures/item/2013631264/', 'Carol M. Highsmith / Library of Congress · Diritti dedicati al pubblico', pd],
  ['Avatar docente', './index.html', 'Asset già presente nel Laboratorio di Storia e Geografia']
];

export const credits = `<p>Le fotografie e le carte sono conservate con l’attività. I modelli geologici sono schemi originali.</p>
  <ul class="source-list">${sources.map(([name, url, credit, license]) =>
    `<li><a href="${url}">${name}</a> · ${license ? `<a href="${license}">${credit}</a>` : credit}</li>`
  ).join('')}</ul>`;
