(() => {
  const maxHypotheses = 5;
  const byId = id => document.getElementById(id);
  const timeline = byId('timeline');
  const range = byId('position');
  const add = byId('position-add');
  const counter = byId('counter');
  const reveal = byId('reveal');
  const undo = byId('undo');
  const reset = byId('reset');
  const hypotheses = [];

  function updateCursor() {
    const percentage = Number(range.value) / 10;
    range.setAttribute('aria-valuetext', percentage.toLocaleString('it-IT') + '% della linea');
    timeline.style.setProperty('--cursor', percentage + '%');
  }

  function render() {
    timeline.querySelectorAll('.tick').forEach(tick => tick.remove());
    hypotheses.forEach((value, index) => {
      const tick = document.createElement('span');
      tick.className = 'tick';
      tick.dataset.n = index + 1;
      tick.style.left = value + '%';
      timeline.append(tick);
    });
    const remaining = maxHypotheses - hypotheses.length;
    const positions = hypotheses.map(value => Math.round(value) + '%').join(', ');
    counter.textContent = remaining
      ? (remaining === 1 ? 'Manca un’ipotesi.' : 'Mancano ' + remaining + ' ipotesi.')
      : 'Tutte le ipotesi sono state inserite. Ora puoi rivelare la risposta.';
    if (positions) counter.textContent += ' Posizioni inserite: ' + positions + '.';
    reveal.disabled = remaining > 0;
    add.disabled = !remaining;
    undo.disabled = reset.disabled = !hypotheses.length;
  }

  function record(percentage) {
    if (hypotheses.length === maxHypotheses) return;
    hypotheses.push(percentage);
    render();
  }

  timeline.parentElement.addEventListener('click', event => {
    const bounds = timeline.getBoundingClientRect();
    const proportion = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    range.value = Math.round(proportion * 1000);
    updateCursor();
    record(proportion * 100);
  });
  range.addEventListener('input', updateCursor);
  add.addEventListener('click', () => {
    record(Number(range.value) / 10);
    (reveal.disabled ? range : reveal).focus();
  });
  undo.addEventListener('click', () => {
    hypotheses.pop();
    render();
    if (undo.disabled) range.focus();
  });
  reset.addEventListener('click', () => {
    hypotheses.length = 0;
    render();
    range.focus();
  });
  reveal.addEventListener('click', () => {
    byId('stage1').style.display = 'none';
    byId('stage2').style.display = 'block';
    document.dispatchEvent(new Event('timeline:reveal'));
    byId('result-title').focus();
  });
  byId('back').addEventListener('click', () => {
    byId('stage2').style.display = 'none';
    byId('stage1').style.display = 'block';
    range.focus();
  });
  updateCursor();
  render();
})();
