import {button, clamp, controls, media, playback, questions, reducedMotion, teacher} from './ui.js';
import {earth} from './m01.js';
import {wegener} from './m02.js';
import {plates} from './m03.js';
import {credits} from './credits.js';

const modules = [earth, wegener, plates];
const root = document.querySelector('#schermata');
const toolbar = document.querySelector('#strumenti');
const output = document.querySelector('#avviso');
const printArea = document.querySelector('#scheda-stampa');
const lesson = document.querySelector('#lezione');
let current = -1;
let view = 'lab';
let captions = true;
let info = null;
let frame = 0;
let cancelInteraction = null;
let fallbackFullscreen = false;
const lessons = modules.map(module => ({
  phase: 0,
  experiments: module.phases.map(phase => phase.initial?.() || {}),
  questions: module.phases.map(() => ({})),
  notes: module.notes.map(() => ({step: 0, fill: false, key: false})),
  note: 0
}));

function context() {
  const module = modules[current];
  const lesson = lessons[current];
  const phase = module.phases[lesson.phase];
  const state = (view === 'questions' ? lesson.questions : lesson.experiments)[lesson.phase];
  return {module, lesson, phase, state, captions, view, draw, announce,
    setCancel(fn) { cancelInteraction = fn; }, stop, playback, questions};
}

function announce(text) {
  output.textContent = text;
}

function stop() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (current >= 0) context().state.playing = false;
}

function leaveScene() {
  stop();
  cancelInteraction?.();
  cancelInteraction = null;
}

function goPhase(index, changeView = true) {
  leaveScene();
  const {module, lesson} = context();
  lesson.phase = clamp(index, 0, module.phases.length - 1);
  const {phase} = context();
  if (phase.note != null) lesson.note = phase.note;
  if (changeView) view = phase.note != null ? 'notes' : 'lab';
  draw('phase-title');
}

function home() {
  leaveScene();
  current = -1;
  info = null;
  draw('home-title');
}

function switchModule(index) {
  leaveScene();
  current = index;
  info = null;
  const {phase, lesson} = context();
  view = phase.note != null ? 'notes' : 'lab';
  if (phase.note != null) lesson.note = phase.note;
  draw('phase-title');
}

function menu() {
  const icons = [
    '<circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="7"/><path d="M32 6v52M6 32h52"/>',
    '<path d="M11 20 24 9l8 13-6 10-10 2-1 13-6-4Zm25-2 17-5 5 15-12 8-1 16-9 5-7-10 7-10Z"/><path d="M14 54h12m-5-5 5 5-5 5"/>',
    '<path d="M5 38h15l13-14 11 14h15M5 45h18l10-8 9 8h17M5 52h54M11 17h13l-4-4m4 4-4 4m33-4H40l4-4m-4 4 4 4"/>'
  ];
  return `<section class="hero" aria-labelledby="home-title">
    <div class="hero-text flow">
      <h1 id="home-title" tabindex="-1">Laboratorio della Terra</h1>
      <p class="intro">Un pianeta in continua trasformazione</p>
      <h2>Perché la Terra cambia?</h2>
    </div>
    <img src="${media}terra.webp" alt="La Terra fotografata dall’Apollo 17">
  </section>
  <div class="module-grid">${modules.map((module, index) => `<section class="module-card">
    <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${icons[index]}</svg>
    <p>${module.duration} min</p><h2>${module.title}</h2><p>${module.goal}</p>
    ${button('module', 'Apri modulo', {value: index, name: 'Apri ' + module.title})}
  </section>`).join('')}</div>`;
}

function notebook(ctx) {
  const {module, lesson} = ctx;
  const sheet = module.notes[lesson.note];
  const state = lesson.notes[lesson.note];
  const options = {step: state.step, fill: state.fill || !captions, key: state.key && captions};
  return `<div class="panel notebook flow">
    ${module.notes.length > 1 ? controls(...module.notes.map((item, index) =>
      button('sheet', item.short, {value: index, pressed: lesson.note === index}))) : ''}
    ${controls(
      button('variant', 'Da completare', {pressed: state.fill || !captions, disabled: !captions}),
      ...(state.fill && captions ? [button('note-key', state.key ? 'Nascondi termini' : 'Rivela termini', {pressed: state.key})] : []),
      button('print', 'Stampa schema completo'),
      button('print', 'Stampa da completare', {value: 'fill'})
    )}
    ${noteSheet(module, sheet, options, 'phase-title')}
    ${controls(
      button('remove-note', 'Indietro', {disabled: state.step === 0, name: 'Indietro negli appunti'}),
      button('add-note', 'Aggiungi appunto', {primary: true, disabled: state.step >= sheet.count}),
      button('all-notes', 'Mostra tutto', {disabled: state.step >= sheet.count}),
      button('reset-notes', 'Ripristina quaderno', {disabled: state.step === 0})
    )}
  </div>`;
}

function noteSheet(module, sheet, options, titleId) {
  return `<section class="note-sheet flow" aria-labelledby="${titleId}">
    <h2 id="${titleId}" tabindex="-1">${sheet.title}</h2>
    ${sheet.render(options)}
    <p class="note-meta">Sandra Leonardi · Geografia On The Road · Palumbo · ${module.pages}</p>
  </section>`;
}

function manual(ctx) {
  return `<section class="panel notebook flow">
    <h2 id="phase-title" tabindex="-1">Il manuale</h2>
    <p><cite>Geografia On The Road</cite>, Sandra Leonardi, Palumbo Editore. Unità 2, «La crosta rocciosa del pianeta Terra».</p>
    <p><strong>Pagine ${ctx.module.pages.replace(/^pp\. /, '')}.</strong> ${ctx.module.reading}</p>
    <p>${ctx.module.study}</p>
  </section>`;
}

function teaching(ctx) {
  const {phase} = ctx;
  if (view === 'notes') return notebook(ctx);
  if (view === 'book') return manual(ctx);
  const title = view === 'questions' ? 'Domande guida' : (typeof phase.title === 'function' ? phase.title(ctx) : phase.title);
  return `<section class="panel flow">
    <h2 id="phase-title" tabindex="-1">${title}</h2>
    ${view === 'questions' ?
      questions(ctx, phase.questions || [{q: ctx.module.guide}]) :
      (phase.render?.(ctx) || questions(ctx, phase.questions || [{q: ctx.module.guide}]))}
  </section>`;
}

function layout(ctx) {
  return `<div class="lesson">
    <aside class="lesson-side">
      <h1>${ctx.module.title}</h1>
      <nav class="phases" aria-label="Fasi della lezione">${ctx.module.phases.map((phase, index) =>
        `<button id="fase-${index}" data-phase="${index}" ${index === ctx.lesson.phase ? 'aria-current="step"' : ''}>${phase.tab}</button>`
      ).join('')}</nav>
    </aside>
    <div class="group">
      ${teaching(ctx)}
      <nav class="pager" aria-label="Sequenza della lezione">
        ${button('previous', 'Indietro', {disabled: ctx.lesson.phase === 0, name: 'Fase precedente'})}
        ${button('next', 'Avanti', {disabled: ctx.lesson.phase === ctx.module.phases.length - 1, name: 'Fase successiva'})}
      </nav>
    </div>
  </div>`;
}

function infoPage() {
  const title = info === 'credits' ? 'Fonti e crediti' : 'Guida docente';
  return `<section class="panel flow">
    <h1 id="info-title" tabindex="-1">${title}</h1>
    ${info === 'credits' ? credits : `
      ${teacher('Proietta la scena sulla LIM. Leggi la domanda, raccogli le ipotesi e invita uno studente a intervenire.')}
      <p>Nei modelli puoi usare il mouse, il tocco o la tastiera. Mostra la spiegazione quando la classe ha discusso il risultato. Disattiva le didascalie per proporre le figure durante un’interrogazione.</p>
      <p>Nel quaderno, mostra un appunto alla volta. Le due stampe A4 comprendono lo schema intero. Scegli la variante da completare per ridurre la copiatura.</p>
      <p>Prevedi circa 30 minuti per il Sistema Terra, 30 per Wegener e 40 per le placche. Se hai circa 80 minuti al netto delle interrogazioni, prevedi una sosta dopo Wegener.</p>
      <p>Il libro rimane il riferimento per lo studio. Il docente decide quali pagine assegnare e quando.</p>`}
    ${button('close-info', 'Torna alla lezione')}
  </section>`;
}

function draw(focus = document.activeElement?.id) {
  toolbar.hidden = current < 0 || info !== null;
  document.querySelector('#didascalie').setAttribute('aria-pressed', String(captions));
  toolbar.querySelectorAll('[data-view]').forEach(control => {
    control.setAttribute('aria-pressed', String(control.dataset.view === view));
  });
  const ctx = current >= 0 ? context() : null;
  const modeNames = {lab: 'esperimento', questions: 'domande', notes: 'quaderno', book: 'manuale'};
  lesson.dataset.mode = ctx ? modeNames[view] : 'menu';
  root.innerHTML = info ? infoPage() : ctx ? layout(ctx) : menu();
  cancelInteraction = null;
  if (ctx && !info && view === 'lab') ctx.phase.mount?.(ctx);
  const target = focus && document.getElementById(focus);
  if (target && !target.disabled && target.getClientRects().length) {
    target.focus({preventScroll: !['phase-title', 'home-title', 'info-title'].includes(focus)});
  } else if (['add-note', 'remove-note', 'all-notes', 'reset-notes'].includes(focus)) {
    const next = ['add-note', 'remove-note'].map(id => document.getElementById(id)).find(el => el && !el.disabled);
    next?.focus({preventScroll: true});
  }
}

function updateFullscreen() {
  const active = Boolean(document.fullscreenElement || fallbackFullscreen);
  const control = document.querySelector('#schermo');
  control.setAttribute('aria-pressed', String(active));
  control.textContent = active ? 'Esci da schermo intero' : 'Schermo intero';
}

async function fullscreen() {
  if (fallbackFullscreen) {
    fallbackFullscreen = false;
    document.body.classList.remove('presentation');
  } else if (document.fullscreenElement) {
    await document.exitFullscreen();
  } else {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      fallbackFullscreen = true;
      document.body.classList.add('presentation');
      announce('Vista presentazione attiva.');
    }
  }
  updateFullscreen();
}

function clock(ctx, configuration) {
  const {state} = ctx;
  if (state.playing) {
    stop();
    draw();
    return;
  }
  if (reducedMotion.matches) return;
  if (state.progress >= configuration.max) state.progress = 0;
  state.playing = true;
  draw();
  let elapsed = performance.now();
  function tick(now) {
    if (now - elapsed >= configuration.interval) {
      elapsed = now;
      state.progress = clamp(state.progress + 1, 0, configuration.max);
      configuration.update(ctx);
      if (state.progress >= configuration.max) {
        stop();
        draw();
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

function experimentAction(ctx, action, value) {
  const {phase, lesson, state} = ctx;
  const animation = phase.animation;
  if (action === 'reset') {
    leaveScene();
    lesson.experiments[lesson.phase] = phase.initial?.() || {};
  } else if (action === 'play' && animation) {
    clock(ctx, animation);
    return;
  } else if ((action === 'step' || action === 'step-back') && animation) {
    stop();
    const delta = action === 'step' ? animation.step : -animation.step;
    state.progress = clamp(state.progress + delta, 0, animation.max);
  } else if (action === 'question') {
    state.q = Number(value);
    state.explain = false;
    state.choice = null;
  } else if (action === 'explain' && captions) {
    state.explain = !state.explain;
    if (state.explain) announce('Risposta mostrata.');
  } else if (action === 'choose' && captions) {
    const entries = phase.questions;
    state.choice = Number(value);
    state.explain = state.choice === entries?.[state.q || 0]?.correct;
  } else if (!phase.action?.(ctx, action, value)) {
    return;
  }
  draw();
}

function noteAction(ctx, action, value) {
  const {lesson, module} = ctx;
  const state = lesson.notes[lesson.note];
  const sheet = module.notes[lesson.note];
  switch (action) {
    case 'sheet': lesson.note = Number(value); break;
    case 'variant': state.fill = !state.fill; state.key = false; break;
    case 'note-key': state.key = !state.key; break;
    case 'add-note': state.step = Math.min(state.step + 1, sheet.count); break;
    case 'remove-note': state.step = Math.max(state.step - 1, 0); break;
    case 'all-notes': state.step = sheet.count; break;
    case 'reset-notes': state.step = 0; state.key = false; break;
    case 'print':
      printArea.innerHTML = noteSheet(module, sheet, {step: sheet.count, fill: value === 'fill', key: false}, 'print-title');
      window.print();
      return true;
    default: return false;
  }
  if (action.endsWith('note') || action.endsWith('notes')) announce(`Appunti mostrati: ${state.step} di ${sheet.count}.`);
  draw();
  return true;
}

document.addEventListener('click', event => {
  const control = event.target.closest('button');
  if (!control) return;
  const {action, value, view: nextView, phase} = control.dataset;
  if (action === 'home') return home();
  if (action === 'module') return switchModule(Number(value));
  if (action === 'fullscreen') return void fullscreen();
  if (action === 'teacher' || action === 'credits') {
    leaveScene();
    info = action;
    return draw('info-title');
  }
  if (action === 'close-info') {
    const target = info === 'credits' ? 'fonti' : 'guida';
    info = null;
    return draw(target);
  }
  if (current < 0) return;
  if (action === 'captions') {
    leaveScene();
    captions = !captions;
    announce(captions ? 'Didascalie attive.' : 'Modalità interrogazioni. Didascalie e risposte nascoste.');
    return draw();
  }
  if (nextView) {
    leaveScene();
    view = nextView;
    return draw();
  }
  const ctx = context();
  if (phase != null) return goPhase(Number(phase));
  if (action === 'previous' || action === 'next') return goPhase(ctx.lesson.phase + (action === 'next' ? 1 : -1));
  if (view === 'notes' && noteAction(ctx, action, value)) return;
  if (view === 'book' || view === 'notes') return;
  experimentAction(ctx, action, value);
});

document.addEventListener('input', event => {
  const {range} = event.target.dataset;
  if (current < 0 || !range) return;
  const ctx = context();
  const value = Number(event.target.value);
  if (range === 'progress' && ctx.phase.animation) {
    if (ctx.state.playing) {
      stop();
      const play = document.getElementById('play');
      if (play) play.textContent = 'Play';
    }
    ctx.state.progress = value;
    ctx.phase.animation.update(ctx);
  } else {
    ctx.phase.input?.(ctx, range, value);
  }
});

document.addEventListener('change', event => {
  if (current >= 0) context().phase.change?.(context(), event);
});
document.addEventListener('fullscreenchange', updateFullscreen);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && fallbackFullscreen) void fullscreen();
});
function pauseWhenHidden() {
  const playing = current >= 0 && context().state.playing;
  leaveScene();
  if (playing && current >= 0) draw();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseWhenHidden();
});
window.addEventListener('blur', pauseWhenHidden);
reducedMotion.addEventListener('change', () => {
  stop();
  draw();
});
draw();
