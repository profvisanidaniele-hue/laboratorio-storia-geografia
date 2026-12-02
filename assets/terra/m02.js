import {blank, button, controls, media, photo, question, range, reveal, setRange, svg} from './ui.js';
import {atlanticData} from './geo.js';
import {evidenceMap, mountPuzzle, puzzleAction, puzzleInitial, puzzleInput, puzzleQuestions, puzzleView} from './puzzle.js';

function atlanticMap(state) {
  const distance = state.shift * 1.16;
  return svg('0 0 720 465', 'Carta delle coste dell’Africa e del Sudamerica, alla stessa scala', `
    <rect width="720" height="465" fill="#12394f"/>
    <path d="M0 194.5H720M446.4 0v465" stroke="#87a6b8" stroke-opacity=".46" stroke-dasharray="5 7"/>
    <g id="south-america" transform="translate(${distance} 0)">
      <path d="${atlanticData.southAmerica}" fill="#c7ac79" stroke="#e8d7ac" stroke-width="1.2" fill-rule="evenodd"/>
      ${state.shelf ? `<path d="${atlanticData.southShelf}" fill="none" stroke="#8be7ff" stroke-width="2.4" stroke-dasharray="7 4"/>` : ''}
    </g>
    <g id="africa" transform="translate(${-distance} 0)">
      <path d="${atlanticData.africa}" fill="#c7ac79" stroke="#e8d7ac" stroke-width="1.2" fill-rule="evenodd"/>
      ${state.shelf ? `<path d="${atlanticData.africaShelf}" fill="none" stroke="#8be7ff" stroke-width="2.4" stroke-dasharray="7 4"/>` : ''}
    </g>
  `);
}

const atlanticQuestion = 'Osservate le coste dell’Africa e dell’America meridionale. Che cosa notate?';

function atlantic(ctx) {
  const {state, captions} = ctx;
  return `${question(atlanticQuestion)}
    ${atlanticMap(state)}
    <ul class="legend"><li><span class="swatch" style="background:#c7ac79"></span> Terre emerse e coste attuali</li>
      ${state.shelf ? '<li><span class="line-key divergent"></span> Linea dei 200 m di profondità</li>' : ''}</ul>
    <p class="model-note">Natural Earth · Proiezione equirettangolare. La linea dei 200 m approssima il margine esterno della piattaforma continentale. Lo spostamento serve al confronto delle sagome.</p>
    ${range('atlantic-shift', 'Avvicina le sagome', state.shift, 0, 100, 1, state.shift + '%')}
    ${controls(button('shelf', 'Margini sommersi', {pressed: state.shelf}), button('reset', 'Ripristina'))}
    ${reveal(ctx, `<span>La somiglianza suggerisce un’unione passata. Alfred Wegener (1880–1930) propose la teoria della deriva dei continenti nel 1912.</span>`, 'ipotesi di Wegener')}
    ${state.explain && captions ? `<figure>${photo('wegener', 'Ritratto di Alfred Wegener')}<figcaption>Alfred Wegener, circa 1924–1930.</figcaption></figure>` : ''}`;
}

const clues = [
  {name: 'Forma dei continenti', observation: 'I margini dell’Africa e dell’America meridionale hanno forme compatibili.',
    q: 'Potrebbero essere stati uniti?', a: 'La corrispondenza dei margini suggerisce un’unione passata.',
    visual: () => atlanticMap({shift: 44, shelf: true})},
  {name: 'Fossili animali', observation: 'Fossili del rettile acquatico Mesosaurus sono presenti in Africa meridionale e in Sudamerica.',
    q: 'Come spieghiamo fossili simili sulle due sponde di un oceano?', a: 'La distribuzione è compatibile con continenti uniti in passato; un oceano vasto era una barriera.',
    visual: ctx => photo('mesosaurus', ctx.captions ? 'Fossile di Mesosaurus' : 'Fossile animale'), fossil: 2},
  {name: 'Fossili vegetali', observation: 'Fossili della Glossopteris sono presenti in diverse terre dell’antico Gondwana.',
    q: 'Perché la stessa pianta è documentata in luoghi lontani?', a: 'Le aree oggi separate potevano appartenere a una stessa massa continentale.',
    visual: ctx => photo('glossopteris', ctx.captions ? 'Fossile di Glossopteris' : 'Fossile vegetale'), fossil: 3},
  {name: 'Rocce', observation: 'Formazioni rocciose e strutture geologiche corrispondenti si ritrovano su continenti diversi.',
    q: 'Potrebbero essersi formate quando le terre erano unite?',
    a: 'La corrispondenza di tipo, età e continuità delle strutture è un ulteriore indizio. Più indizi concordanti sostengono l’ipotesi.',
    visual: ctx => `<figure>${photo('rocce', 'Strati rocciosi osservabili lungo la costa')}
      ${ctx.captions ? '<figcaption>Siccar Point (Scozia). Gli strati più antichi sono stati deformati durante l’orogenesi caledoniana.</figcaption>' : ''}</figure>`}
];

function clueCards(ctx) {
  const index = ctx.state.clue || 0;
  const item = clues[index];
  return `${controls(...clues.map(({name}, i) => button('clue', ctx.captions ? name : 'Indizio ' + (i + 1), {value: i, pressed: index === i})))}
    ${ctx.captions ? `<p>${item.observation}</p>` : ''}
    ${item.visual(ctx)}
    ${question(ctx.captions ? item.q : 'Che cosa osservate? Che cosa potrebbe dirci questo indizio?')}
    ${ctx.captions && item.fossil != null ? controls(button('distribution', 'Distribuzione sulla carta', {pressed: Boolean(ctx.state.distribution)})) : ''}
    ${ctx.captions && ctx.state.distribution && item.fossil != null ? evidenceMap(item.fossil) + '<p class="model-note">Fasce fossilifere schematiche sulla tavola USGS.</p>' : ''}
    ${reveal(ctx, item.a, 'conclusione')}`;
}

const records = [
  {age: 250, summary: 'Pangea, grande supercontinente circondato in gran parte dalla Panthalassa.'},
  {age: 200, summary: 'Inizia la frammentazione della Pangea.'},
  {age: 150, summary: 'Le masse continentali si separano; si sviluppano nuovi bacini oceanici.'},
  {age: 65, summary: 'I continenti si avvicinano alle posizioni odierne; alcune posizioni sono ancora diverse.'},
  {age: 0, summary: 'I continenti occupano le posizioni che conosciamo; le placche continuano a muoversi.'}
];
const timelineQuestions = [
  {q: 'Che cosa si apre tra Africa e Sudamerica?', a: 'L’Atlantico meridionale.'},
  {q: 'Verso dove si sposta l’India?', a: 'Verso nord, verso l’Asia.'},
  {q: 'Il movimento è terminato?', a: 'Le placche continuano a muoversi.'}
];
function ageLabel(index, full = false) {
  const {age} = records[index];
  return age === 0 ? 'Oggi' : age + (full ? ' milioni di anni fa' : ' Ma');
}

function timelinePicture(progress, labels, focus) {
  const {age} = records[progress];
  const overlays = focus ? focus[age] || [] : [];
  return svg('0 0 720 360', 'Carta della tappa: ' + ageLabel(progress, true), `
    <image width="720" height="360" href="${media}paleo-${age}.webp"/>
    ${labels ? overlays.map(([lon, lat, name]) => `<g transform="translate(${360 + lon * 2} ${180 - lat * 2})">
      <circle r="7" stroke="#ffe0a2" stroke-width="3" fill="#163947"/>
      <text x="12" y="5" fill="#fff" stroke="#102231" stroke-width="4" font-size="16">${name}</text>
    </g>`).join('') : ''}
  `);
}

const tracking = {
  atlantic: {150: [[-23, 8, 'Atlantico centrale']], 65: [[-22, -24, 'Atlantico meridionale']], 0: [[-23, -25, 'Atlantico meridionale']]},
  india: {250: [[46.1, -51.7, 'India']], 200: [[34.7, -25.7, 'India']], 150: [[31.9, -36.2, 'India']], 65: [[61.6, -22.9, 'India']], 0: [[78, 20, 'India']]}
};

function timeView(ctx) {
  const {state, captions} = ctx;
  return `<p id="age-title" class="question">${ageLabel(state.progress, true)}</p>
    <div id="timeline-picture">${timelinePicture(state.progress, captions, tracking[state.track])}</div>
    <ul class="legend"><li><span class="swatch" style="background:#94a477"></span> Terre emerse</li>
      <li><span class="swatch" style="background:#5097b0"></span> Mari poco profondi</li>
      <li><span class="swatch" style="background:#1c3759"></span> Oceani profondi</li></ul>
    <p class="model-note">Modelli paleogeografici · Scotese e Wright (2018), CC BY 4.0 · Proiezione equirettangolare a scala comune.</p>
    ${ctx.playback(ctx, {value: state.progress, max: 4, label: 'Tappa geologica', format: ageLabel})}
    ${ctx.captions && state.explain ? `<p class="answer" id="age-summary">${records[state.progress].summary}</p>` : ''}
    ${ctx.captions ? controls(button('explain', state.explain ? 'Nascondi lettura' : 'Mostra lettura', {pressed: Boolean(state.explain)}),
      button('track', 'Segui l’Atlantico', {value: 'atlantic', pressed: state.track === 'atlantic'}),
      button('track', 'Segui l’India', {value: 'india', pressed: state.track === 'india'})) : ''}`;
}

function updateTime(ctx) {
  const {state, captions} = ctx;
  document.querySelector('#age-title').textContent = ageLabel(state.progress, true);
  document.querySelector('#timeline-picture').innerHTML = timelinePicture(state.progress, captions, tracking[state.track]);
  const summary = document.querySelector('#age-summary');
  if (summary) summary.textContent = records[state.progress].summary;
  setRange('progress', state.progress, ageLabel(state.progress));
}

const types = [
  ['Prove geografiche', 'somiglianza dei margini continentali.', 'somiglianza dei ', ' continentali.'],
  ['Prove paleontologiche', 'fossili simili in continenti lontani.', '', ' simili in continenti lontani.'],
  ['Prove geologiche', 'rocce e strutture geologiche corrispondenti.', '', ' e strutture geologiche corrispondenti.']
];

const notes = {
  title: 'La deriva dei continenti', count: 6,
  render({step, fill, key}) {
    if (!step) return '';
    const missing = fill && !key;
    return `
      <p>${missing ? blank('anno') : '1912'}: Alfred Wegener propone la teoria della deriva dei continenti.</p>
      ${step >= 2 ? `<ol class="time-flow">
        <li>Circa 250 milioni di anni fa: ${missing ? blank() : 'Pangea'}, un unico supercontinente</li>
        <li>Frammentazione e spostamento dei continenti</li><li>Oggi: continenti separati</li>
      </ol>` : ''}
      ${step >= 3 ? `<table><thead><tr><th scope="col">Tipo di prova</th><th scope="col">Che cosa osserviamo</th></tr></thead>
        <tbody>${types.slice(0, step - 2).map(([name, text, before, after]) => `<tr><th scope="row">${name}</th>
          <td>${missing ? before + blank() + after : text}</td></tr>`).join('')}</tbody></table>` : ''}
      ${step >= 6 ? `<p>Wegener non riuscì a spiegare adeguatamente il ${missing ? blank() : 'meccanismo'} dello spostamento dei continenti.</p>` : ''}
      ${missing ? '<p class="word-bank"><strong>Banca parole</strong> · 1912, fossili, margini, meccanismo, Pangea, rocce.</p>' : ''}`;
  }
};

const review = [
  {q: 'Perché la somiglianza dei margini non basta da sola?', a: 'L’ipotesi è sostenuta dalla concordanza di più indizi: margini, fossili e rocce.'},
  {q: 'Che cosa mancava alla teoria di Wegener?', a: 'Un meccanismo adeguato per spiegare lo spostamento dei continenti.'},
  {q: 'Che cosa fa muovere i continenti?'}
];
const guide = 'I continenti sono sempre stati nella posizione in cui li vediamo oggi?';

export const wegener = {
  title: 'Il laboratorio di Wegener', duration: 30,
  goal: 'Confronta i margini, ricomponi il Gondwana e osserva le carte della Pangea.',
  guide, pages: 'pp. 63–64 e 66', reading: 'Confronta la posizione dei continenti e ritrova le prove geografiche e paleontologiche della deriva a p. 66.',
  study: 'Per il ripasso, rileggi le pp. 56–59, 63–64 e 66 nelle parti già affrontate e riprendi gli schemi.',
  notes: [notes],
  phases: [
    {tab: 'Il mistero dei continenti', title: 'Il mistero dei continenti', render: atlantic,
      questions: [{q: guide}, {q: atlanticQuestion, a: clues[0].a}], initial: () => ({shift: 0, shelf: false}),
      action(ctx, action) {
        if (action !== 'shelf') return false;
        ctx.state.shelf = !ctx.state.shelf;
        return true;
      },
      input(ctx, id, value) {
        if (id !== 'atlantic-shift') return;
        ctx.state.shift = value;
        setRange(id, value, value + '%');
        document.querySelector('#south-america').setAttribute('transform', `translate(${value * 1.16} 0)`);
        document.querySelector('#africa').setAttribute('transform', `translate(${-value * 1.16} 0)`);
      }},
    {tab: 'Le carte degli indizi', title: 'Quattro carte degli indizi', render: clueCards, questions: clues,
      action(ctx, action, value) {
        if (action === 'clue') {
          ctx.state.clue = Number(value);
          ctx.state.explain = false;
          ctx.state.distribution = false;
        } else if (action === 'distribution') {
          ctx.state.distribution = !ctx.state.distribution;
        } else {
          return false;
        }
        return true;
      }},
    {tab: 'Puzzle cartografico', title: 'Riuniamo le terre', initial: puzzleInitial, render: puzzleView, mount: mountPuzzle,
      action: puzzleAction, input: puzzleInput, questions: puzzleQuestions},
    {tab: 'Macchina del tempo', title: 'Macchina del tempo', render: timeView, questions: timelineQuestions,
      initial: () => ({progress: 0, track: null}), animation: {max: 4, step: 1, interval: 2800, update: updateTime},
      action(ctx, action, value) {
        if (action !== 'track') return false;
        ctx.state.track = ctx.state.track === value ? null : value;
        return true;
      }},
    {tab: 'Quaderno', title: notes.title, note: 0},
    {tab: 'Verifica collettiva', title: 'Verifica collettiva', questions: review}
  ]
};
