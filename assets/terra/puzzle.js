import {button, clamp, controls, media, question, range, reveal, setRange, svg, svgPoint, teacher} from './ui.js';
import {fossils, pieces} from './geo.js';

const width = 840;
const height = 490;
const scale = .76;
const start = [[153, 327, -30], [173, 130, 0], [427, 90, 40], [468, 384, 20], [675, 230, -20]];
const objectives = pieces.map(({cx, cy}) => ({x: 123 + cx * scale, y: 34 + cy * scale, angle: 0}));
const positionTolerance = 23;
const angleTolerance = 12;
const offsets = {left: [-14, 0], right: [14, 0], up: [0, -14], down: [0, 14]};
const helpText = [
  'Osservate i margini di Africa e Sudamerica.',
  'Confrontate le due aree in cui compare il Mesosaurus.',
  'Seguite le aree della Glossopteris e osservate dove potrebbe andare l’India.',
  'Confrontate la disposizione con i contorni tratteggiati.'
];
const questionText = 'Quali indizi avete usato per scegliere la posizione dei continenti?';

export function puzzleInitial() {
  return {
    items: start.map(([x, y, angle]) => ({x, y, angle})),
    selected: 0, names: false, clues: false, hint: 0, zoom: 1, panX: 0, panY: 0, previous: null, checked: false, global: false
  };
}

function copy(items) { return items.map(item => ({...item})); }

function transform(item, piece) {
  return `translate(${item.x} ${item.y}) rotate(${item.angle}) scale(${scale}) translate(${-piece.cx} ${-piece.cy})`;
}

function camera(state) {
  const w = width / state.zoom;
  const h = height / state.zoom;
  return [
    clamp((width - w) / 2 + state.panX, 0, width - w),
    clamp((height - h) / 2 + state.panY, 0, height - h),
    w, h
  ].join(' ');
}

function move(item, x, y) {
  item.x = clamp(x, 115, width - 115);
  item.y = clamp(y, 100, height - 100);
}

function pieceGraphic(i, state, names, clueIndices) {
  const p = pieces[i];
  return `<g data-piece="${i}" ${i === state.selected ? 'data-selected=""' : ''} transform="${transform(state.items[i], p)}">
    <path d="${p.shape}" class="edge" fill="${p.fill}" stroke="#253749" stroke-width="2.5" stroke-linejoin="round" fill-rule="evenodd"/>
    ${clueIndices.length ? `<g clip-path="url(#piece-clip-${i})" pointer-events="none">${clueIndices.map(k => {
      const fossil = fossils[k];
      return `<path d="${fossil.path}" fill="${fossil.fill}" fill-opacity=".92" stroke="#fff4d2"
        stroke-width="1.5" stroke-dasharray="${['','6 4','3 3','8 3 2 3'][k]}"/>`;
    }).join('')}</g>` : ''}
    <path d="${p.coast}" fill="none" stroke="#334858" stroke-width="1.25" pointer-events="none"/>
    <path d="${p.shape}" fill="none" stroke="transparent" stroke-width="15"/>
    <text x="${p.cx}" y="${p.cy}" text-anchor="middle" pointer-events="none" font-size="17" fill="#132836"
      stroke="#fcf1d5" stroke-width="3">${names ? p.name : String.fromCharCode(65 + i)}</text>
  </g>`;
}

function clueLegend(indices) {
  return indices.length ? `<ul class="legend">${indices.map(i => `<li><span class="swatch"
    style="background:${fossils[i].fill}"></span>${fossils[i].name}</li>`).join('')}</ul>` : '';
}

function board(state, captions) {
  const ordered = pieces.map((_, i) => i).filter(i => i !== state.selected).concat(state.selected);
  const clueIndices = !captions ? [] : state.clues ? [0, 1, 2, 3] : state.hint === 2 ? [2] : state.hint >= 3 ? [2, 3] : [];
  return `${svg(camera(state), 'Tavola per disporre cinque sagome. I comandi sotto permettono di spostarle e ruotarle.', `
    <defs>
      ${pieces.map((p, i) => `<clipPath id="piece-clip-${i}"><path d="${p.shape}"/></clipPath>`).join('')}
      <pattern id="board-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" stroke="#376075" stroke-width=".6" fill="none"/></pattern>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#board-grid)"/>
    ${captions && state.hint >= 4 ? objectives.map((item, i) => `<path d="${pieces[i].shape}" transform="${transform(item, pieces[i])}"
      fill="none" stroke="#f8d49a" stroke-dasharray="6 6" stroke-width="3"/>`).join('') : ''}
    ${ordered.map(i => pieceGraphic(i, state, captions && state.names, clueIndices)).join('')}
  `, 'puzzle')}
    ${clueLegend(clueIndices)}
    <p class="model-note">Tavola didattica USGS · Scala comune ai cinque pezzi · Il bordo esterno mostra il limite della piattaforma.</p>`;
}

function isClose(item, target) {
  const angle = Math.abs(((item.angle - target.angle + 540) % 360) - 180);
  return Math.hypot(item.x - target.x, item.y - target.y) <= positionTolerance && angle <= angleTolerance;
}

export function puzzleView(ctx) {
  const {state, captions} = ctx;
  if (state.global && captions) return `
    ${button('global', 'Torna alle sagome')}
    <figure><img class="scene" src="${media}paleo-250.webp" alt="Ricostruzione globale di circa 250 milioni di anni fa">
      <figcaption>Pangea, 250 milioni di anni fa. Il puzzle ricostruisce il Gondwana, la parte meridionale. Carta Scotese e Wright, CC BY 4.0.</figcaption></figure>`;
  return `${teacher('Proviamo a riunire le terre. Non guardate soltanto la forma dei margini: confrontate anche le testimonianze fossili.')}
    ${board(state, captions)}
    ${controls(...pieces.map(({name}, i) => button('piece', captions ? name : 'Sagoma ' + String.fromCharCode(65 + i), {
      value: i, pressed: state.selected === i
    })))}
    ${controls(
      button('move', '←', {value: 'left', name: 'Sposta a sinistra'}), button('move', '→', {value: 'right', name: 'Sposta a destra'}),
      button('move', '↑', {value: 'up', name: 'Sposta in alto'}), button('move', '↓', {value: 'down', name: 'Sposta in basso'}),
      button('rotate', 'Ruota a sinistra', {value: 'left'}), button('rotate', 'Ruota a destra', {value: 'right'}),
      button('undo', 'Annulla', {disabled: !state.previous}), button('reset', 'Ripristina')
    )}
    ${range('zoom-map', 'Zoom della tavola', state.zoom, 1, 2, .25, state.zoom + '×')}
    ${controls(
      button('pan', '←', {value: 'left', name: 'Inquadra a sinistra', disabled: state.zoom <= 1}),
      button('pan', '→', {value: 'right', name: 'Inquadra a destra', disabled: state.zoom <= 1}),
      button('pan', '↑', {value: 'up', name: 'Inquadra in alto', disabled: state.zoom <= 1}),
      button('pan', '↓', {value: 'down', name: 'Inquadra in basso', disabled: state.zoom <= 1}),
      button('center', 'Centra tavola')
    )}
    <p class="muted">Tastiera: scegli una sagoma, poi usa le frecce o i comandi di spostamento.</p>
    ${captions ? `
      ${controls(button('names', 'Nomi', {pressed: state.names}), button('clues', 'Fossili', {pressed: state.clues}),
        button('hint', 'Aiuto', {disabled: state.hint >= helpText.length}), button('solve', 'Mostra disposizione di riferimento'),
        button('check', 'Confronta disposizione'), button('global', 'Osserva l’intera Pangea'))}
      ${state.hint ? `<p class="answer">${helpText[state.hint - 1]}</p>` : ''}
      ${state.checked ? `<p class="answer" role="status">${state.items.every((item, i) => isClose(item, objectives[i])) ?
        'La disposizione è vicina a quella della tavola del Gondwana. Motivate la ricostruzione usando più indizi.' :
        'Alcune sagome sono lontane dalla disposizione di riferimento. Confrontate ancora margini e fossili.'}</p>` : ''}
      ${question(questionText)}
      ${reveal(ctx, 'Margini, fossili e rocce, combinati. L’incastro da solo non basta per spiegare la ricostruzione.', 'risposta')}
    ` : question(questionText)}`;
}

export function puzzleAction(ctx, action, value) {
  const {state} = ctx;
  const selected = state.items[state.selected];
  if (action === 'piece') {
    state.selected = Number(value);
  } else if (action === 'move' || action === 'rotate' || action === 'solve') {
    state.previous = copy(state.items);
    state.checked = false;
    if (action === 'move') {
      const [x, y] = offsets[value];
      move(selected, selected.x + x, selected.y + y);
    } else if (action === 'rotate') {
      selected.angle = (selected.angle + (value === 'left' ? -10 : 10) + 360) % 360;
    } else {
      state.items = copy(objectives);
      state.checked = true;
    }
  } else if (action === 'undo' && state.previous) {
    state.items = state.previous;
    state.previous = null;
    state.checked = false;
  } else if (action === 'hint') {
    state.hint = Math.min(helpText.length, state.hint + 1);
  } else if (action === 'check') {
    state.checked = true;
  } else if (action === 'names' || action === 'clues' || action === 'global') {
    state[action] = !state[action];
  } else if (action === 'pan' || action === 'center') {
    const [x, y] = action === 'center' ? [0, 0] : offsets[value];
    const maxX = (width - width / state.zoom) / 2;
    const maxY = (height - height / state.zoom) / 2;
    state.panX = action === 'center' ? 0 : clamp(state.panX + x * 4, -maxX, maxX);
    state.panY = action === 'center' ? 0 : clamp(state.panY + y * 4, -maxY, maxY);
    if (action === 'center') state.zoom = 1;
  } else {
    return false;
  }
  return true;
}

export function puzzleInput(ctx, id, value) {
  if (id !== 'zoom-map') return;
  const {state} = ctx;
  state.zoom = value;
  const maxX = (width - width / value) / 2;
  const maxY = (height - height / value) / 2;
  state.panX = clamp(state.panX, -maxX, maxX);
  state.panY = clamp(state.panY, -maxY, maxY);
  setRange(id, value, value + '×');
  document.querySelector('.puzzle').setAttribute('viewBox', camera(state));
  document.querySelectorAll('[data-action="pan"]').forEach(button => { button.disabled = value <= 1; });
}

export function mountPuzzle(ctx) {
  const board = document.querySelector('.puzzle');
  if (!board) return;
  const {state} = ctx;
  let drag = null;

  function finish(cancelled) {
    if (!drag) return;
    const previous = drag;
    drag = null;
    if (board.hasPointerCapture(previous.id)) board.releasePointerCapture(previous.id);
    if (cancelled) {
      state.items[previous.index] = previous.origin;
      state.selected = previous.selected;
      board.querySelector('[data-selected]')?.removeAttribute('data-selected');
      board.querySelector(`[data-piece="${state.selected}"]`)?.setAttribute('data-selected', '');
      previous.element.setAttribute('transform', transform(previous.origin, pieces[previous.index]));
      return;
    }
    const next = state.items[previous.index];
    if (Math.hypot(next.x - previous.origin.x, next.y - previous.origin.y) > 1) {
      state.previous = previous.snapshot;
      state.checked = false;
      ctx.announce('Sagoma spostata.');
    } else {
      state.items[previous.index] = previous.origin;
    }
    ctx.draw('piece-' + previous.index);
  }

  ctx.setCancel(() => finish(true));
  board.addEventListener('pointerdown', event => {
    const element = event.target.closest('[data-piece]');
    if (!element || drag || event.button !== 0) return;
    const index = Number(element.dataset.piece);
    const origin = {...state.items[index]};
    const point = svgPoint(board, event);
    drag = {id: event.pointerId, element, index, origin, point, selected: state.selected, snapshot: copy(state.items)};
    state.selected = index;
    board.querySelector('[data-selected]')?.removeAttribute('data-selected');
    element.setAttribute('data-selected', '');
    board.append(element);
    board.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  board.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const point = svgPoint(board, event);
    const item = state.items[drag.index];
    move(item, drag.origin.x + point.x - drag.point.x, drag.origin.y + point.y - drag.point.y);
    drag.element.setAttribute('transform', transform(item, pieces[drag.index]));
  });
  board.addEventListener('pointerup', event => {
    if (drag?.id === event.pointerId) finish(false);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    board.addEventListener(type, event => {
      if (drag?.id === event.pointerId) finish(true);
    });
  }
  board.closest('.panel').addEventListener('keydown', event => {
    const direction = event.key.startsWith('Arrow') ? event.key.slice(5).toLowerCase() : '';
    if (event.target.dataset.action !== 'piece' || !offsets[direction]) return;
    event.preventDefault();
    state.selected = Number(event.target.dataset.value);
    puzzleAction(ctx, 'move', direction);
    ctx.draw();
  });
}

export function evidenceMap(index) {
  return svg('20 20 745 545', 'Distribuzione documentata dei fossili sulle sagome dei continenti meridionali', `
    <rect width="780" height="575" fill="#173c52"/>
    <defs><clipPath id="evidence-world">${pieces.map(p => `<path d="${p.shape}"/>`).join('')}</clipPath></defs>
    ${pieces.map(p => `<path d="${p.shape}" fill="${p.fill}" stroke="#183245" stroke-width="1.8"/>`).join('')}
    <path d="${fossils[index].path}" fill="${fossils[index].fill}" stroke="#fff" stroke-dasharray="4 3" stroke-width="2"
      clip-path="url(#evidence-world)"/>
  `) + clueLegend([index]);
}

export const puzzleQuestions = [{q: questionText, a: 'Margini, fossili e rocce offrono indizi che si sostengono a vicenda.'}];
