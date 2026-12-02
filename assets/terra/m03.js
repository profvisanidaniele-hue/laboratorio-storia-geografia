import {answer, blank, button, controls, model, photo, question, reveal, setRange, svg} from './ui.js';
import {worldLand, plateLines} from './geo.js';

const palette = {
  mantle: '#9a523a', continental: '#c99465', oceanic: '#776c71',
  ocean: '#346c92', magma: '#ffb755', ink: '#f5ead7'
};

const examples = [
  {tab: 'Esperimento A', name: 'Collisione continentale', photo: 'himalaya', location: 'Himalaya', lon: 86.9, lat: 28,
    fig: 'Everest e Himalaya dall’ISS · NASA', q: 'Che cosa accade quando due placche continentali si scontrano?',
    a: 'La crosta si comprime, si deforma e può sollevarsi formando montagne. L’orogenesi è il processo di formazione delle montagne.',
    case: 'L’Himalaya si è formato per la collisione fra la placca indiana e quella eurasiatica.'},
  {tab: 'Esperimento B', name: 'Subduzione', photo: 'ande', location: 'Ande', lon: -78.44, lat: -.68,
    fig: 'Cotopaxi, Ecuador · Wikimedia Commons', q: 'Che cosa accade quando una placca oceanica incontra una continentale?',
    a: 'La litosfera oceanica, più densa, può immergersi sotto quella continentale. Si possono formare una fossa oceanica e vulcani. Si verificano terremoti. La fusione parziale avviene nel mantello sopra la placca in discesa.',
    case: 'Sotto il margine occidentale del Sudamerica, la placca di Nazca si immerge sotto la placca sudamericana.'},
  {tab: 'Esperimento C', name: 'Divergenza oceanica', photo: 'islanda', location: 'Islanda', lon: -21.12, lat: 64.26,
    fig: 'Fessura a Þingvellir · R. J. G. Lewis', q: 'Che cosa succede quando due placche oceaniche si allontanano?',
    a: 'Risale materiale del mantello. Una parte fonde, il magma si raffredda e si forma nuova crosta oceanica, che si sposta verso i lati.',
    case: 'Il sistema della dorsale medio-atlantica emerge in Islanda. All’attività della dorsale si aggiunge quella di un punto caldo.'},
  {tab: 'Esperimento D', name: 'Scorrimento laterale', photo: 'san-andreas', location: 'San Andreas', lon: -119.75, lat: 34.93,
    fig: 'Faglia di San Andreas, California · Carol M. Highsmith / Library of Congress',
    q: 'Che cosa può accadere quando due placche scorrono lateralmente?',
    a: 'L’attrito può ostacolare il movimento. L’energia accumulata può liberarsi improvvisamente, provocando un terremoto. Il moto laterale non crea né distrugge sistematicamente crosta.',
    case: 'In California la faglia di San Andreas separa la placca pacifica da quella nordamericana.'}
];

const plateLabels = [
  ['Pacifico', -137, -18], ['Nordamerica', -107, 47], ['Sudamerica', -38, -22],
  ['Nazca', -102, -33], ['Africa', 18, 8], ['Eurasia', 81, 55],
  ['India', 79, 10], ['Australia', 134, -20], ['Antartide', 8, -68]
];
const boundaryStyles = {
  convergent: ['#ffb37d', ''],
  divergent: ['#73dbea', '7 3'],
  transform: ['#f3d87c', '1.6 3.8']
};
const project = (lon, lat) => [lon * 2 + 360, 180 - lat * 2];

function plateMap({borders = false, names = false, active = null, geography = false} = {}) {
  const fix = active == null ? null : examples[active];
  const pins = fix ? [fix] : [];
  return `${svg('0 0 720 360', names || geography ? 'Planisfero. ' + (names ? 'Placche: ' + plateLabels.map(([label]) => label).join(', ') + '. ' : '') + (fix && geography ? 'Località indicata: ' + fix.location + '.' : '') : 'Planisfero', `
    <rect width="720" height="360" fill="#163a53"/>
    <path d="M0 180h720M360 0v360" stroke="#607e92" stroke-opacity=".6" stroke-dasharray="4 7" fill="none"/>
    <path d="${worldLand}" fill="#b9af91" stroke="#e1d6b8" stroke-width=".6" fill-rule="evenodd"/>
    ${borders ? Object.entries(boundaryStyles).map(([type, [color, dash]]) =>
      `<path d="${plateLines[type]}" fill="none" stroke="#172531" stroke-width="4" stroke-linejoin="round"/>
        <path d="${plateLines[type]}" fill="none" stroke="${color}" stroke-width="2.25" stroke-dasharray="${dash}" stroke-linecap="round"/>`
    ).join('') : ''}
    ${names ? plateLabels.map(([label, lon, lat]) => {
      const [x, y] = project(lon, lat);
      return `<text x="${x}" y="${y}" text-anchor="middle" fill="#fff5da" stroke="#112433" stroke-width="4" font-size="17">${label}</text>`;
    }).join('') : ''}
    ${pins.map(item => {
      const [x, y] = project(item.lon, item.lat);
      return `<g transform="translate(${x} ${y})">
        <circle r="8" fill="#ffda8c" stroke="#172c3a" stroke-width="3"/><circle r="2" fill="#172c3a"/>
        ${geography ? `<text x="12" y="5" fill="#fff" stroke="#102231" stroke-width="4" font-size="18">${item.location}</text>` : ''}
      </g>`;
    }).join('')}
  `)}
    <p class="model-note">Proiezione equirettangolare · Natural Earth e Bird 2003 / Nordpil</p>
    ${borders ? `<ul class="legend">
      <li><span class="line-key convergent"></span> Convergenza</li>
      <li><span class="line-key divergent"></span> Divergenza</li>
      <li><span class="line-key transform"></span> Trascorrenza</li>
    </ul>` : ''}`;
}

function mapControls(ctx) {
  return controls(button('borders', 'Confini delle placche', {pressed: Boolean(ctx.state.borders)}),
    ...(ctx.captions ? [button('plate-names', 'Nomi delle placche', {pressed: Boolean(ctx.state.names)})] : []));
}

function mapAction(ctx, action) {
  if (action === 'borders') ctx.state.borders = !ctx.state.borders;
  else if (action === 'plate-names') ctx.state.names = !ctx.state.names;
  else return false;
  return true;
}

function overview(ctx) {
  return `${question('I confini delle placche coincidono con quelli dei continenti?')}
    ${plateMap({borders: ctx.state.borders, names: ctx.captions && ctx.state.names})}
    ${mapControls(ctx)}
    ${reveal(ctx, 'Una placca può comprendere terre emerse e fondali oceanici. Le placche sono porzioni rigide della litosfera. I continenti fanno parte delle placche, che si muovono di pochi centimetri all’anno, con velocità variabili.')}`;
}

function arrow(x1, y1, x2, y2, color = '#ffdda0') {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const point = delta => `${x2 - 13 * Math.cos(angle + delta)} ${y2 - 13 * Math.sin(angle + delta)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2} M${point(.52)}L${x2} ${y2}L${point(-.52)}"
    fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function geology(figure, p) {
  const {mantle, continental, oceanic, ocean, magma} = palette;
  const edge = '#2c272a';
  const base = `<rect width="720" height="305" rx="8" fill="#24445b"/>
    <path d="M0 145H720V305H0Z" fill="${mantle}"/>
    <path d="M0 278Q130 258 242 281T480 281T720 278" stroke="#fcd9b0" stroke-opacity=".2" fill="none"/>`;
  if (figure === 0) {
    const lift = 93 * p;
    const center = 134 - lift;
    const foot = 185 + 41 * p;
    const gap = 48 * (1 - p);
    const top = `M0 143Q90 126 176 140 Q255 140 292 ${132 - lift * .3} L324 ${137 - lift * .68} L350 ${center + 9} L360 ${center}`;
    const opposite = `M720 143Q630 125 544 140 Q465 140 428 ${132 - lift * .32} L402 ${128 - lift * .67} L372 ${center + 14} L360 ${center}`;
    return base + `
      <path d="M0 140H720V${185 + p * 18}H0Z" fill="#734839"/>
      <path d="${top} l${-gap} ${gap * .13} L${360-gap} ${foot - 4}Q267 207 186 203T0 201Z" fill="${continental}" stroke="${edge}" stroke-width="2"/>
      <path d="${opposite} l${gap} ${gap * .13}L${360+gap} ${foot}Q450 209 535 202T720 201Z" fill="#b78257" stroke="${edge}" stroke-width="2"/>
      ${[20, 38, 50].map(g => `<path d="M0 ${142+g}Q115 ${128+g} 194 ${142+g} Q263 ${158+g} ${360-gap} ${center+g+23*p}
        M720 ${142+g}Q602 ${128+g} 529 ${143+g}Q454 ${156+g} ${360+gap} ${center+g+23*p}"
        stroke="#613b31" stroke-opacity=".72" stroke-width="2" fill="none"/>`).join('')}
      ${arrow(88 + 65*p, 82, 162 + 65*p, 82)}${arrow(634 - 65*p, 82, 560 - 65*p, 82)}`;
  }
  if (figure === 1) {
    const dip = 107 * p;
    const reach = 54 + p * 132;
    const trench = 333 - 14 * p;
    const ridge = 137 - 35 * p;
    return base + `
      <path d="M0 96H${trench+20}V171H0Z" fill="${ocean}"/>
      <path d="M${trench-6} 150Q${trench+10} ${150+p*30} ${trench+39} 148L488 131L506 ${ridge}L530 129Q605 112 720 133V206Q519 205 ${trench+70} 190Z" fill="${continental}" stroke="${edge}" stroke-width="2"/>
      <path d="M0 153H255Q${trench-13} 155 ${trench} ${154+p*23}Q${trench+26} ${160+p*30} ${trench+reach} ${166+dip}
        L${trench+reach-9} ${188+dip}Q${trench+22} ${182+p*29} ${trench-5} ${175+p*21}Q256 176 0 176Z" fill="${oceanic}" stroke="${edge}" stroke-width="2"/>
      <path d="M0 157H235Q${trench-13} 157 ${trench-2} ${157+p*21}T${trench+reach} ${169+dip}" fill="none" stroke="#a9c5d3" stroke-width="4"/>
      <path d="M480 204Q555 184 720 192" fill="none" stroke="#774e36" stroke-width="3"/>
      ${p > .25 ? `<g opacity="${Math.min(1, (p-.25)*3)}">
        <ellipse cx="474" cy="214" rx="30" ry="14" fill="${magma}" opacity=".64"/>
        <path d="M471 213Q482 181 503 174L506 ${ridge+5}" fill="none" stroke="${magma}" stroke-width="5" stroke-dasharray="6 4"/>
        <path d="M497 ${ridge+11}l9 -12 9 12" fill="${magma}"/>
      </g>` : ''}
      ${arrow(87, 130, 170, 130)}${arrow(640, 77, 560, 77)}`;
  }
  if (figure === 2) {
    const spread = 12 + p * 92;
    const left = 360 - spread;
    const right = 360 + spread;
    const peak = 157 - p * 18;
    return base + `
      <rect y="79" width="720" height="84" fill="${ocean}"/>
      <path d="M0 159H${left}L360 ${peak} ${right} 159H720V214H0Z" fill="${oceanic}" stroke="${edge}" stroke-width="2"/>
      <path d="M${left} 159L360 ${peak} ${right} 159V179Q360 ${peak+17} ${left} 179Z" fill="#caa87b" stroke="${edge}" stroke-width="1.5"/>
      ${[.25, .48, .71].map(f => `<path d="M${360-spread*f} ${peak+(159-peak)*f}v20M${360+spread*f} ${peak+(159-peak)*f}v20" stroke="#765c49" stroke-width="2"/>`).join('')}
      <path d="M326 296Q349 247 346 212L350 ${peak+12}Q360 ${peak-3} 370 ${peak+12}L374 212Q371 247 394 296Z" fill="${magma}" opacity="${.52+.48*p}"/>
      ${arrow(360, 268, 360, 194, '#552d29')}
      ${arrow(270-60*p, 123, 194-60*p, 123)}${arrow(450+60*p, 123, 526+60*p, 123)}`;
  }
  const elastic = p < .62 ? 46 * p : 0;
  const slip = p < .62 ? 0 : 35 + (p-.62)*60;
  const leftY = 171 - slip;
  const rightY = 171 + slip;
  return `<rect width="720" height="305" fill="#b59367"/>
    <path d="M0 0H355V305H0Z" fill="#9b7d59"/>
    <path d="M0 72Q215 51 310 78M421 243Q561 210 720 247M31 265Q201 243 295 263" fill="none" stroke="#624e3d" stroke-width="2" opacity=".7"/>
    <path d="M0 ${leftY}Q210 ${leftY-20} 350 ${leftY+elastic} M370 ${rightY-elastic}Q542 ${rightY-10} 720 ${rightY+8}"
      fill="none" stroke="#d8e6e5" stroke-width="10"/>
    <path d="M0 ${leftY}Q210 ${leftY-20} 350 ${leftY+elastic} M370 ${rightY-elastic}Q542 ${rightY-10} 720 ${rightY+8}"
      fill="none" stroke="#304958" stroke-width="3"/>
    <path d="M360 0V305" stroke="#3a2c2c" stroke-width="7" stroke-dasharray="13 4"/>
    ${arrow(253, 120, 253, 47, '#172d3a')}${arrow(470, 157, 470, 230, '#172d3a')}`;
}

function figureLegend(index) {
  const legends = [
    [[palette.continental, 'Crosta continentale'], [palette.mantle, 'Mantello']],
    [[palette.ocean, 'Oceano'], [palette.continental, 'Crosta continentale'], [palette.oceanic, 'Litosfera oceanica'], [palette.magma, 'Materiale parzialmente fuso e magma']],
    [[palette.ocean, 'Oceano'], [palette.oceanic, 'Litosfera oceanica'], ['#caa87b', 'Nuova crosta'], [palette.magma, 'Risalita e fusione parziale']],
    [['#d8e6e5', 'Riferimento in superficie'], ['#3a2c2c', 'Faglia']]
  ];
  return `<ul class="legend">${legends[index].map(([color, name]) =>
    `<li><span class="swatch" style="background:${color}"></span>${name}</li>`
  ).join('')}</ul>`;
}

function section(index, progress) {
  return svg('0 0 720 305', index === 3 ? 'Modello geologico visto dall’alto' : 'Modello geologico in sezione verticale', geology(index, progress / 100));
}

function experiment(ctx, index) {
  const item = examples[index];
  if (ctx.state.place) {
    return `
      ${controls(button('case', 'Torna al modello'))}
      ${plateMap({borders: ctx.state.borders, names: ctx.captions && ctx.state.names, active: index, geography: ctx.captions})}
      ${mapControls(ctx)}
      <figure>${photo(item.photo, ctx.captions ? item.location : 'Paesaggio indicato sulla carta')}
        ${ctx.captions ? `<figcaption>${item.fig}</figcaption>` : ''}</figure>
      ${ctx.captions && ctx.state.explain ? answer(item.case) : ''}
      ${ctx.captions && !ctx.state.explain ? reveal(ctx, item.case, 'collegamento') : ''}`;
  }
  return `${question(ctx.captions ? item.q : 'Quale movimento osservate? Che cosa cambia lungo il margine?')}
    <div id="modello" data-progress="${ctx.state.progress}">${section(index, ctx.state.progress)}</div>
    <p class="model-note">${index === 3 ? 'Vista dall’alto' : 'Sezione verticale'} · ${model} · Tempo accelerato.</p>
    ${ctx.captions && ctx.state.explain ? figureLegend(index) : ''}
    ${ctx.playback(ctx, {value: ctx.state.progress})}
    ${reveal(ctx, item.a)}
    ${controls(button('case', 'Osserva carta e paesaggio'))}`;
}

function mantleFigure(progress) {
  const p = progress / 100;
  const shift = p * 22;
  return svg('0 0 720 258', 'Modello schematico di rocce in movimento sotto due placche', `
    <rect width="720" height="258" rx="8" fill="#263e50"/>
    <rect x="14" y="74" width="692" height="162" fill="#935335"/>
    <path d="M14 80h${400+shift}l100 ${90 + shift} -20 17 -98 -80H14Z" fill="#83828b" stroke="#272738" stroke-width="2"/>
    <path d="M${414+shift} 76H706v38H${442+shift}Z" fill="#b48b60" stroke="#302933" stroke-width="2"/>
    <path d="M38 211Q145 ${204-shift} 240 211T450 204T680 203" fill="none" stroke="#f2bc8f" stroke-opacity=".54" stroke-width="3"/>
    ${arrow(190+shift, 50, 253+shift, 50)}${arrow(479, 131, 518, 171)}
    ${arrow(155+shift, 190, 185+shift, 155)}${arrow(272, 198, 332+shift, 194)}${arrow(589, 190, 565-shift, 202)}
  `);
}

const mantleStatements = [
  'Il calore interno della Terra contribuisce a movimenti lentissimi del mantello.',
  'Le rocce del mantello sono prevalentemente solide, ma si deformano lentamente.',
  'Anche la gravità e la discesa delle placche più dense contribuiscono al movimento.'
];

function updateModel(ctx, render) {
  const modelEl = document.querySelector('#modello');
  if (!modelEl) return;
  modelEl.innerHTML = render(ctx.state.progress);
  modelEl.dataset.progress = ctx.state.progress;
  setRange('progress', ctx.state.progress, ctx.state.progress + '%');
}

const mantlePhase = {
  tab: 'Perché si muovono?', title: 'Che cosa muove le placche?',
  initial: () => ({progress: 0, statements: 0}),
  animation: {max: 100, step: 10, interval: 95, update: ctx => updateModel(ctx, mantleFigure)},
  render(ctx) {
    return `${question('La litosfera è immobile? Il mantello è un mare di magma?')}
      <div id="modello" data-progress="${ctx.state.progress}">${mantleFigure(ctx.state.progress)}</div>
      <p class="model-note">${model} · Tempo accelerato.</p>
      ${ctx.playback(ctx, {value: ctx.state.progress})}
      ${ctx.captions ? `
        ${button('statement', 'Mostra una spiegazione', {disabled: ctx.state.statements === mantleStatements.length})}
        ${ctx.state.statements ? answer(mantleStatements.slice(0, ctx.state.statements).map(line => `<p>${line}</p>`).join('')) : ''}
      ` : ''}`;
  },
  questions: [{q: 'La litosfera è immobile? Il mantello è un mare di magma?', a: mantleStatements.join(' ')}],
  action(ctx, action) {
    if (action !== 'statement') return false;
    ctx.state.statements = Math.min(mantleStatements.length, ctx.state.statements + 1);
    return true;
  }
};

function makeExperiment(item, index) {
  return {
    tab: item.tab, title: ctx => ctx.captions && ctx.state.explain ? item.name : item.tab,
    initial: () => ({progress: 0, place: false, borders: false, names: false}),
    animation: {max: 100, step: 10, interval: 78, update: ctx => updateModel(ctx, value => section(index, value))},
    questions: [{q: item.q, a: item.a}],
    render: ctx => experiment(ctx, index),
    action(ctx, action) {
      if (action !== 'case') return mapAction(ctx, action);
      ctx.state.place = !ctx.state.place;
      ctx.stop();
      return true;
    }
  };
}

function noteIcon(type, missing) {
  const shapes = [
    '<path d="M6 57h35l22-8 17-20 15 13 13 7 28 8h27v21H6Z"/>',
    '<path d="M6 51h42l34-14 34 14h47v27H6Z"/><path d="M73 77l9-38 10 38" fill="#d2d2d2"/>',
    '<path d="M9 10h71v71H9ZM86 10h71v71H86Z"/><path d="M9 31h71M86 56h71"/>'
  ];
  const ink = '#152c3a';
  const arrows = [
    arrow(20, 24, 53, 24, ink) + arrow(145, 24, 112, 24, ink),
    arrow(63, 24, 22, 24, ink) + arrow(103, 24, 144, 24, ink),
    arrow(57, 59, 57, 20, ink) + arrow(110, 31, 110, 69, ink)
  ];
  return svg('0 0 170 88', missing ? 'Schema con frecce da disegnare' : (type === 0 ? 'Frecce verso il centro' : type === 1 ? 'Frecce verso l’esterno' : 'Frecce parallele e opposte'),
    `<g fill="#e8e8e8" stroke="${ink}" stroke-width="2">${shapes[type]}</g>${missing ? '' : arrows[type]}`, 'note-model');
}

const margins = [
  ['convergenti', 'avvicinano', 'Possono formarsi montagne, fosse oceaniche e vulcani.'],
  ['divergenti', 'allontanano', 'Può formarsi nuova crosta.'],
  ['trascorrenti', 'spostano lateralmente', 'Possono verificarsi terremoti.']
];

const notes = {
  title: 'La tettonica delle placche', count: 5,
  render({step, fill, key}) {
    if (!step) return '';
    const missing = fill && !key;
    return `
      <p>${missing ? `La litosfera è divisa in ${blank()} rigide che si muovono lentamente.` : 'La litosfera è divisa in placche rigide che si muovono lentamente.'}</p>
      ${margins.slice(0, step - 1).map(([name, movement, result], i) => `<figure class="note-margin">
        ${noteIcon(i, missing)}
        <figcaption><strong>Margini ${missing ? blank() : name}.</strong> Le placche ${missing ? blank() : i === 2 ? 'scorrono lateralmente' : 'si ' + movement}.
          ${missing ? `Conseguenze <span class="conseguenze">${blank()}</span>` : result}</figcaption>
      </figure>`).join('')}
      ${step > 1 ? '<p class="muted">Modelli semplificati, non in scala.</p>' : ''}
      ${step === 5 ? `<p><strong>Forze ${missing ? blank() : 'endogene'}.</strong> Forze che agiscono dall’interno della Terra e ne trasformano la superficie.</p>` : ''}
      ${missing ? '<p class="word-bank"><strong>Banca parole</strong> · Allontanano, avvicinano, convergenti, divergenti, endogene, fosse oceaniche, lateralmente, montagne, nuova crosta, placche, scorrono, terremoti, trascorrenti, vulcani.</p>' : ''}`;
  }
};

const quiz = [
  {q: 'Quale movimento ha contribuito alla formazione della catena?', a: 'Collisione continentale. La placca indiana si è scontrata con quella eurasiatica.',
    visual: ctx => `${plateMap({active: 0, geography: ctx.captions})}${photo('himalaya', 'Catena montuosa vista dall’orbita')}`},
  {q: 'Che cosa avviene in questa sezione?', a: 'Subduzione, margine convergente. La placca oceanica scende sotto il continente: possono formarsi una fossa e vulcani.', visual: () => section(1, 100)},
  {q: 'Le placche si avvicinano o si allontanano?', a: 'Si allontanano. È un margine divergente, dove si forma nuova crosta.', visual: () => section(2, 100)},
  {q: 'Che tipo di movimento riconosci?', a: 'Trascorrente. Le placche scorrono lungo la faglia e possono verificarsi terremoti.', visual: () => section(3, 100)},
  {q: 'Una placca coincide sempre con un continente?', a: 'No. Una placca può includere terre emerse e fondali oceanici.', visual: ctx => plateMap({borders: ctx.state.borders})}
];
const guide = 'Che cosa fa muovere i continenti e quali conseguenze hanno questi movimenti sulla superficie terrestre?';

export const plates = {
  title: 'Il simulatore della tettonica delle placche', duration: 40,
  goal: 'Metti in movimento le placche e ritrova sulla carta quattro casi reali.',
  guide, pages: 'pp. 63–65 e 66', reading: 'Confronta la carta delle placche con i continenti. Cerca le forze endogene e l’orogenesi (pp. 63–64).',
  study: 'Le pp. 68–69 sono un’anticipazione per vulcani e terremoti. Per il ripasso, torna alle pp. 63–64 e agli schemi.',
  notes: [notes],
  phases: [
    {tab: 'Placche e continenti', title: 'La Terra è un gigantesco mosaico', render: overview, action: mapAction,
      questions: [{q: guide}, {q: 'I confini delle placche coincidono con quelli dei continenti?', a: 'Una placca può comprendere terre emerse e fondali oceanici.'}]},
    mantlePhase,
    ...examples.map(makeExperiment),
    {tab: 'Quaderno', title: notes.title, note: 0},
    {tab: 'Verifica collettiva', title: 'Verifica collettiva', questions: quiz, action: mapAction,
      render(ctx) {
        return ctx.questions(ctx, quiz) +
          (ctx.state.q === 4 ? mapControls(ctx) : '') +
          (ctx.captions && ctx.state.q === 4 && ctx.state.explain ?
            answer('Le forze interne contribuiscono a costruire e trasformare i rilievi. Anche acqua, vento e ghiaccio modificano la superficie.') : '');
      }}
  ]
};
