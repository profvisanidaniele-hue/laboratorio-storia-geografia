import {answer, blank, button, controls, media, model, photo, question, range, reveal, setRange, svg} from './ui.js';

const spheres = [
  ['Litosfera', 'La parte rocciosa rigida esterna della Terra.', 'Rocce e rilievi.', '#bd8b61',
    'M90 373 133 390 163 424 202 447 241 472 282 495 262 521 226 549 207 564 174 554 146 520 126 486 109 458 90 425Z M155 540 190 548 216 557 234 553 260 540 286 533 281 552 259 568 239 582 221 585 193 578 172 570Z'],
  ['Idrosfera', 'L’insieme delle acque terrestri.', 'Acque.', '#51d1ed',
    'M0 619 77 609 144 611 208 606 277 603 399 605 510 603 576 601 572 615 617 630 684 638 760 639 872 642 992 646 1104 643 1190 637 1300 644V975H0Z'],
  ['Atmosfera', 'L’involucro di gas che circonda la Terra.', 'Gas e aria.', '#b1d6e7',
    'M0 0H1300V296L1260 248 1219 223 1188 221 1144 244 1110 252 1071 246 1008 237 959 200 920 172 884 178 854 222 813 243 797 252 774 193 752 165 727 154 693 174 656 182 606 198 558 227 522 230 488 268 453 232 424 234 401 188 384 195 350 229 326 236 300 210 267 180 234 191 199 214 169 213 143 185 127 136 119 117 79 116 47 103 20 109 0 116Z'],
  ['Biosfera', 'L’insieme degli esseri viventi e degli ambienti in cui vivono.', 'Esseri viventi.', '#8cd07a',
    'M618 612 620 578 647 543 674 517 706 501 732 489 760 484 804 475 849 460 899 451 946 444 999 434 1041 421 1089 413 1127 401 1163 383 1197 367 1226 345 1264 329 1300 307V607L1211 603 1169 606 1100 608 1052 610 1005 610 956 614 886 610 813 612 743 615 673 618Z']
];

const layers = [
  ['Crosta', 'Sottile strato roccioso esterno.', 'Crosta: sottile strato roccioso esterno.', '#be956c'],
  ['Mantello', 'Spesso strato formato prevalentemente da rocce solide che possono deformarsi lentamente.', 'Mantello: spesso strato formato prevalentemente da rocce solide.', '#d57b40'],
  ['Nucleo esterno', 'Formato principalmente da metalli allo stato liquido.', 'Nucleo esterno: formato principalmente da metalli allo stato liquido.', '#f4b655'],
  ['Nucleo interno', 'Formato principalmente da metalli allo stato solido.', 'Nucleo interno: formato principalmente da metalli allo stato solido.', '#ffe2a0']
];

const lithosphere = 'La litosfera comprende la crosta e la parte superiore rigida del mantello.';

function landscape(ctx) {
  const {state, captions} = ctx;
  const active = state.sphere;
  return `${question('Dove riconoscete le quattro sfere in questo paesaggio?')}
    ${svg('0 0 1300 975', 'Lago Moraine tra le montagne, sotto il cielo, con una foresta sulla riva', `
      <image href="${media}moraine.webp" width="1300" height="975"/>
      ${active != null ? `<path d="${spheres[active][4]}" fill="${spheres[active][3]}" fill-opacity=".29"
        stroke="${spheres[active][3]}" stroke-width="8" stroke-dasharray="15 7"/>` : ''}
    `)}
    ${controls(...spheres.map(([name, , , color], i) => button('sphere', `<span class="sphere-label" style="--sphere:${color}">${captions ? name : 'Area ' + (i + 1)}</span>`, {value: i, pressed: active === i})),
      button('reset', 'Ripristina'))}
    ${captions && active != null ? answer(spheres[active][1] + (active === 3 ? ' Qui evidenziamo gli alberi.' : active === 2 ? ' Le nuvole sono nell’atmosfera e contengono acqua.' : '')) : ''}`;
}

const exterior = new Image();
exterior.src = media + 'blue-marble.webp';
let texture;
function globePixels(canvas, longitude) {
  if (!texture) {
    const source = document.createElement('canvas');
    source.width = exterior.naturalWidth;
    source.height = exterior.naturalHeight;
    const context = source.getContext('2d', {willReadFrequently: true});
    context.drawImage(exterior, 0, 0);
    texture = context.getImageData(0, 0, source.width, source.height);
  }
  const context = canvas.getContext('2d');
  const side = canvas.width;
  const radius = side / 2 - 4;
  const pixels = context.createImageData(side, side);
  const tilt = 12 * Math.PI / 180;
  const sinTilt = Math.sin(tilt);
  const cosTilt = Math.cos(tilt);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const px = (x - side / 2) / radius;
      const py = (side / 2 - y) / radius;
      const square = px * px + py * py;
      if (square > 1) continue;
      const z = Math.sqrt(1 - square);
      const lat = Math.asin(py * cosTilt + z * sinTilt);
      const lon = Math.atan2(px, z * cosTilt - py * sinTilt);
      const sourceX = ((lon / (2 * Math.PI) + longitude / 360 + 1.5) % 1 * texture.width) | 0;
      const sourceY = Math.min(texture.height - 1, ((.5 - lat / Math.PI) * texture.height) | 0);
      const i = (y * side + x) * 4;
      const j = (sourceY * texture.width + sourceX) * 4;
      const light = .63 + .37 * z;
      pixels.data[i] = texture.data[j] * light;
      pixels.data[i + 1] = texture.data[j + 1] * light;
      pixels.data[i + 2] = texture.data[j + 2] * light;
      pixels.data[i + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
}

function radial({proportional = false, focus, step = 0, fill = false, forNotebook = false, captions = true} = {}) {
  const radii = proportional ? [154, 153.15, 84.1, 29.5] : [154, 138, 88, 42];
  const lines = [[294, 63, 388, 46], [304, 113, 388, 110], [238, 157, 388, 174], [184, 183, 388, 238]];
  const selected = focus != null ? focus : -1;
  return svg('0 0 650 334', 'Sezione circolare con quattro zone concentriche', `
    ${radii.map((r, i) => `<circle cx="181" cy="167" r="${r}" fill="${forNotebook ? ['#fff', '#e9e9e9', '#bababa', '#ededed'][i] : layers[i][3]}"
      stroke="${forNotebook ? '#263744' : (selected === i && i > 0 ? 'white' : '#453425')}" stroke-width="${proportional && i < 2 ? .4 : 1.5}"/>`).join('')}
    ${selected === 0 && !proportional ? '<circle cx="181" cy="167" r="146" stroke="#fff" stroke-dasharray="11 6" stroke-width="3" fill="none"/>' : ''}
    ${lines.map(([x, y, end, ey], i) => {
      if (!(forNotebook ? step > i : captions && (selected === i))) return '';
      return `<path d="M${x} ${y} L${end - 17} ${ey}h17" fill="none" stroke="${forNotebook ? '#182b3c' : '#f1f5f8'}" stroke-width="2"/>
        <circle cx="${x}" cy="${y}" r="3" fill="${forNotebook ? '#182b3c' : '#f1f5f8'}"/>
        ${fill ? `<path d="M${end + 7} ${ey + 5}h173" stroke="#182b3c" stroke-width="2"/>` :
          `<text x="${end + 7}" y="${ey + 6}" fill="${forNotebook ? '#182b3c' : '#fff'}" font-size="21">${layers[i][0]}</text>`}`;
    }).join('')}
    ${proportional && selected === 0 ? '<circle cx="294" cy="63" r="15" fill="none" stroke="#f1f5f8" stroke-dasharray="3 2" stroke-width="2"/>' : ''}
  `);
}

function lithSection(mark, labels, light = false) {
  const ink = light ? '#192d3a' : '#f7f3e7';
  return svg('0 0 620 224', 'Sezione ingrandita con tre fasce sovrapposte' + (mark ? ' e parentesi sulle prime due' : ''), `
    <path d="M18 45Q108 32 197 44T373 43L403 44V75H18Z" fill="${light ? '#ececec' : '#956c4c'}" stroke="${light ? ink : 'none'}"/>
    <rect x="18" y="75" width="385" height="58" fill="${light ? '#ddd' : '#a45430'}" stroke="${light ? ink : 'none'}"/>
    <rect x="18" y="133" width="385" height="72" fill="${light ? '#f5f5f5' : '#723c30'}" stroke="${light ? ink : 'none'}"/>
    ${labels ? `<text x="34" y="64" font-size="17" fill="${ink}">Crosta</text>
      <text x="34" y="111" font-size="17" fill="${ink}">Parte superiore rigida del mantello</text>
      <text x="34" y="175" font-size="17" fill="${ink}">Mantello sottostante</text>` : ''}
    ${mark ? `<path d="M419 43h14v90h-14m14-45h15" stroke="${ink}" stroke-width="3" fill="none"/>
      ${labels ? `<text x="458" y="94" fill="${ink}" font-size="21">Litosfera</text>` : ''}` : ''}
  `);
}

function globe(ctx) {
  const {state, captions} = ctx;
  return `${question('Se potessimo attraversare la Terra, troveremmo ovunque lo stesso materiale?')}
    <div class="globe-view">${state.open ?
      radial({proportional: state.scale, focus: state.layer, captions}) :
      '<canvas id="globo" width="340" height="340" role="img" aria-label="Globo terrestre ruotabile"></canvas>'}</div>
    ${controls(button('open-globe', state.open ? 'Chiudi sezione' : 'Apri sezione', {pressed: state.open}),
      ...(state.open ? [button('scale', 'Vista proporzionale', {pressed: state.scale})] : []),
      button('reset', 'Ripristina'))}
    ${state.open ? `
      <p class="model-note">${state.scale ? 'Raggi approssimativamente proporzionali. La crosta appare come un bordo sottilissimo.' : model}.</p>
      ${controls(...layers.map(([name], i) => button('layer', captions ? name : 'Zona ' + (i + 1), {value: i, pressed: state.layer === i})))}
      ${captions && state.layer != null ? answer(layers[state.layer][0] + '. ' + layers[state.layer][1]) : ''}
      ${captions && state.scale && state.layer === 0 ? lithSection(false, true) : ''}
    ` : range('longitude', 'Ruota il globo', state.longitude, -180, 180, 5, state.longitude + '°')}`;
}

function paintGlobe(ctx) {
  const canvas = document.querySelector('#globo');
  if (!canvas) return;
  if (exterior.complete && exterior.naturalWidth) globePixels(canvas, ctx.state.longitude);
  else exterior.addEventListener('load', () => {
    if (canvas.isConnected) globePixels(canvas, ctx.state.longitude);
  }, {once: true});
}

const relations = [
  {q: 'Un fiume consuma lentamente le rocce. Quali sfere interagiscono?', a: 'Idrosfera e litosfera.'},
  {q: 'Una pianta assorbe acqua dal terreno. Quali sfere interagiscono?', a: 'Biosfera, idrosfera e litosfera.'},
  {q: 'Dalle nuvole cade la pioggia. Quali sfere interagiscono?', a: 'Atmosfera e idrosfera. Le sfere si influenzano reciprocamente.'}
];

const quiz = [
  {q: 'Quale sfera comprende le acque della Terra?', options: ['Atmosfera', 'Idrosfera', 'Biosfera'], correct: 1, a: 'Idrosfera. Comprende acque marine, continentali, ghiaccio e acqua presente nell’atmosfera.'},
  {q: 'Quale strato si trova tra crosta e nucleo?', options: ['Mantello', 'Atmosfera', 'Litosfera'], correct: 0, a: 'Mantello.'},
  {q: 'Quali parti costituiscono la litosfera?', options: ['Solo crosta', 'Crosta e intero mantello', 'Crosta e parte superiore rigida del mantello'], correct: 2, a: 'Crosta e parte superiore rigida del mantello.'},
  {q: 'Quale parte del nucleo è liquida?', options: ['Nucleo esterno', 'Nucleo interno', 'Entrambe'], correct: 0, a: 'Nucleo esterno.'}
];

const notesA = {
  short: 'A · Le sfere', title: 'Il Sistema Terra', count: 5,
  render({step, fill, key}) {
    const missing = fill && !key;
    const nodes = [[20, 13], [388, 13], [20, 156], [388, 156]];
    const symbols = [
      'M0 19 8 6 13 13 19 2l12 17Z', 'M0 8q4-6 8 0t8 0t8 0m-24 8q4-6 8 0t8 0t8 0',
      'M6 17a5 5 0 1 1 1-10 7 7 0 0 1 13 1 5 5 0 0 1 1 9Z',
      'M15 22V10M15 14Q5 12 3 3q10 0 12 11M15 14Q18 4 28 3q-1 10-13 11'
    ];
    return `
      ${svg('0 0 638 235', 'Mappa del Sistema Terra con quattro nodi collegati al centro', `
        <rect x="236" y="92" width="166" height="49" rx="8" fill="#162f42"/>
        <text x="319" y="122" text-anchor="middle" fill="white" font-size="18">SISTEMA TERRA</text>
        ${nodes.slice(0, step).map(([x, y], i) => `
          <path d="M${x + 115} ${y + 34}L${i % 2 ? 402 : 236} ${i < 2 ? 100 : 132}" fill="none" stroke="#405966" stroke-width="2"/>
          <rect x="${x}" y="${y}" width="230" height="64" rx="7" fill="#fffdf5" stroke="#405966" stroke-width="2"/>
          <rect x="${x + 4}" y="${y + 4}" width="5" height="56" fill="${spheres[i][3]}"/>
          <path d="${symbols[i]}" transform="translate(${x + 20} ${y + 23})" stroke="#162f42" stroke-width="2" fill="none"/>
          ${missing ? `<path d="M${x + 56} ${y + 27}h148" stroke="#405966" stroke-width="2"/>` :
            `<text x="${x + 135}" y="${y + 24}" text-anchor="middle" fill="#162f42" font-size="17">${spheres[i][0].toUpperCase()}</text>`}
          <text x="${x + 135}" y="${y + 49}" text-anchor="middle" fill="#162f42" font-size="17">${spheres[i][2]}</text>
        `).join('')}
      `)}
      ${step ? `<ol class="plain-notes">${spheres.slice(0, step).map(([name, , note]) => `<li>${missing ? blank() : name.toUpperCase()} — ${note}</li>`).join('')}</ol>` : ''}
      ${step >= 5 ? '<p>Le quattro sfere interagiscono continuamente e costituiscono un unico sistema.</p>' : ''}
      ${missing && step ? '<p class="word-bank"><strong>Banca parole</strong> · Atmosfera, biosfera, idrosfera, litosfera.</p>' : ''}`;
  }
};

const notesB = {
  short: 'B · Gli strati', title: 'La struttura interna della Terra', count: 5,
  render({step, fill, key}) {
    const missing = fill && !key;
    if (!step) return '';
    return `${radial({step, forNotebook: true, fill: missing})}
      <p class="muted">Schema semplificato, non in scala.</p>
      <ol>${layers.slice(0, step).map((layer, i) => `<li>${missing ? blank('nome dello strato ' + (i + 1)) + layer[2].slice(layer[2].indexOf(':')) : layer[2]}</li>`).join('')}</ol>
      ${step >= 5 ? `<p>${missing ? `Litosfera = ${blank()} + parte superiore rigida del ${blank()}.` : 'Litosfera = crosta + parte superiore rigida del mantello.'}</p>
        ${lithSection(true, !missing, true)}` : ''}
      ${missing ? '<p class="word-bank"><strong>Banca parole</strong> · Crosta, mantello, nucleo esterno, nucleo interno.</p>' : ''}`;
  }
};

export const earth = {
  title: 'Dentro il Sistema Terra', duration: 30,
  goal: 'Riconosci le quattro sfere e osserva che cosa c’è sotto la superficie.',
  guide: 'Come è fatto il nostro pianeta e quali elementi lo rendono un sistema?',
  pages: 'pp. 56–59', reading: 'Riconosci le sfere e confronta lo schema degli strati con il disegno del manuale.',
  study: 'Per il ripasso, rileggi i paragrafi pertinenti e riprendi gli schemi del quaderno.',
  notes: [notesA, notesB],
  phases: [
    {tab: 'Osserviamo la Terra', title: 'Da che cosa è formato il nostro pianeta?', questions: [{q: 'Che cosa riconoscete osservando la Terra dallo spazio?'}],
      render: () => photo('terra', 'Fotografia della Terra dall’Apollo 17')},
    {tab: 'Le quattro sfere', title: 'Le quattro sfere', render: landscape,
      questions: [{q: 'Dove riconoscete le quattro sfere in questo paesaggio?'}],
      action(ctx, action, value) {
        if (action !== 'sphere') return false;
        ctx.state.sphere = ctx.state.sphere === Number(value) ? null : Number(value);
        return true;
      }},
    {tab: 'Le sfere interagiscono', title: 'Le sfere interagiscono', questions: relations},
    {tab: 'Quaderno A', title: notesA.title, note: 0},
    {tab: 'Al centro della Terra', title: 'Viaggio al centro della Terra', render: globe, mount: paintGlobe,
      questions: [{q: 'Se potessimo attraversare la Terra, troveremmo ovunque lo stesso materiale?', a: 'No. La Terra è formata da strati con proprietà diverse.'},
        {q: 'Quale strato occupa più spazio?', a: 'Il mantello.'},
        {q: 'Il mantello è tutto liquido?', a: 'Le rocce del mantello sono prevalentemente solide e possono deformarsi lentamente.'}],
      initial: () => ({longitude: 30, open: false, scale: false, layer: null}),
      action(ctx, action, value) {
        if (action === 'open-globe') ctx.state.open = !ctx.state.open;
        else if (action === 'scale') ctx.state.scale = !ctx.state.scale;
        else if (action === 'layer') ctx.state.layer = ctx.state.layer === Number(value) ? null : Number(value);
        else return false;
        return true;
      },
      input(ctx, id, value) {
        if (id !== 'longitude') return;
        ctx.state.longitude = value;
        setRange(id, value, value + '°');
        paintGlobe(ctx);
      }},
    {tab: 'Crosta e litosfera', title: 'Crosta o litosfera?', questions: [{q: 'Crosta e litosfera sono la stessa cosa?', a: lithosphere}],
      render(ctx) {
        return `${question('Crosta e litosfera sono la stessa cosa?')}
          ${lithSection(ctx.state.explain && ctx.captions, ctx.state.explain && ctx.captions)}
          <p class="model-note">${model}.</p>
          ${ctx.captions ? button('explain', ctx.state.explain ? 'Nascondi litosfera' : 'Evidenzia litosfera', {pressed: Boolean(ctx.state.explain)}) : ''}
          ${ctx.state.explain && ctx.captions ? answer(lithosphere + ' Il suo limite inferiore cambia da zona a zona.') : ''}`;
      }},
    {tab: 'Quaderno B', title: notesB.title, note: 1},
    {tab: 'Verifica collettiva', title: 'Verifica collettiva', questions: quiz,
      render(ctx) {
        return `<p class="muted">Motivate la vostra scelta prima di selezionare la risposta.</p>
          ${ctx.questions(ctx, quiz)}
          ${ctx.captions && ctx.state.q === 3 && ctx.state.explain ? question('La superficie rocciosa è tutta un pezzo?') : ''}
          ${button('reset', 'Ricomincia la verifica')}`;
      }}
  ]
};
