export const media = './assets/terra/media/';
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function button(action, label, {value, pressed, disabled, primary, name} = {}) {
  const key = value == null ? '' : `-${value}`;
  return `<button id="${action}${key}" data-action="${action}" ${value == null ? '' : `data-value="${value}"`}
    ${pressed == null ? '' : `aria-pressed="${pressed}"`} ${disabled ? 'disabled' : ''}
    ${primary ? 'class="primary"' : ''} ${name ? `aria-label="${name}"` : ''}>${label}</button>`;
}

export const controls = (...items) => `<div class="control-row">${items.join('')}</div>`;
export const model = 'Modello semplificato, non in scala';
export const photo = (file, alt = '') => `<img class="photo ${file === 'terra' ? 'photo-earth' : ''}" src="${media}${file}.webp" alt="${alt}">`;
export const question = text => `<p class="question">${text}</p>`;
export const answer = text => `<div class="answer">${text}</div>`;
export const teacher = text => `<div class="teacher-note"><img src="./prof.webp" alt=""><p>${text}</p></div>`;
export const blank = (label = 'parola da completare') => `<span class="blank" role="img" aria-label="${label}"></span>`;

export function svg(viewBox, title, contents, className = '') {
  return `<svg class="scene ${className}" viewBox="${viewBox}" role="img" aria-label="${title}">${contents}</svg>`;
}

export function range(id, label, value, min, max, step = 1, formatted = value) {
  return `<div class="range-line"><label for="${id}">${label}</label>
    <input id="${id}" data-range="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
    <output id="${id}-output" for="${id}">${formatted}</output></div>`;
}

export function setRange(id, value, formatted = value) {
  document.getElementById(id).value = value;
  document.getElementById(id + '-output').value = formatted;
}

export function reveal(ctx, text, label = 'spiegazione') {
  if (!ctx.captions) return '';
  const shown = Boolean(ctx.state.explain);
  return button('explain', (shown ? 'Nascondi ' : 'Mostra ') + label, {pressed: shown}) + (shown ? answer(text) : '');
}

export function questions(ctx, entries) {
  const index = clamp(ctx.state.q || 0, 0, entries.length - 1);
  const entry = entries[index];
  return `<div class="flow">
    ${entries.length > 1 ? controls(...entries.map((_, i) => button('question', i + 1, {
      value: i, pressed: index === i, name: `Domanda ${i + 1}`
    }))) : ''}
    ${entry.visual?.(ctx) || ''}
    ${question(entry.q)}
    ${entry.options ? controls(...entry.options.map((option, i) => button('choose', option, {value: i}))) : ''}
    ${ctx.captions && entry.options && ctx.state.choice != null && ctx.state.choice !== entry.correct ?
      '<p class="muted" role="status">Discutiamo e proviamo ancora.</p>' : ''}
    ${entry.a ? reveal(ctx, entry.a, 'risposta') : ''}
  </div>`;
}

export function playback(ctx, {value, max = 100, label = 'Avanzamento', format = value => value + '%', playable = true} = {}) {
  const manual = reducedMotion.matches || !playable;
  return `<div class="group">
    ${range('progress', label, value, 0, max, 1, format(value))}
    ${controls(
      ...(manual ? [] : [button('play', ctx.state.playing ? 'Pausa' : 'Play')]),
      button('step-back', 'Passo indietro'), button('step', 'Passo'), button('reset', 'Ripristina')
    )}
    ${reducedMotion.matches ? '<p class="muted">Movimento ridotto attivo. Usa il cursore o i passi.</p>' : ''}
  </div>`;
}

export function svgPoint(svgElement, event) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(svgElement.getScreenCTM().inverse());
}
