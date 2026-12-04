(() => {
  const catalog = window.LAB_CATALOG || [];
  const covers = window.LAB_COVERS || {};
  const root = document.getElementById('sections');
  const search = document.getElementById('search');
  const count = document.getElementById('count');
  const empty = document.getElementById('no-results');
  const feedback = document.getElementById('catalog-feedback');
  const classFilters = [...document.querySelectorAll('[data-class]')];
  const subjectFilters = [...document.querySelectorAll('[data-subject]')];
  const levels = {
    1: ['Classe prima', '1A'],
    2: ['Classi seconde', '2A · 2B'],
    3: ['Classe terza', '3A'],
  };
  const subjects = {storia: 'Storia', geografia: 'Geografia'};
  const params = new URLSearchParams(location.search);
  let currentLevel = Object.hasOwn(levels,params.get('classe')) ? params.get('classe') : 'all';
  let currentSubject = Object.hasOwn(subjects,params.get('materia')) ? params.get('materia') : 'all';
  search.value = (params.get('q') || '').slice(0, 100);

  function element(tag, className, label) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label) node.textContent = label;
    return node;
  }

  async function copyLink(link) {
    try {
      await navigator.clipboard.writeText(link);
      feedback.textContent = 'Link copiato.';
      return true;
    } catch {
      feedback.textContent = 'Il browser richiede la copia manuale del link.';
      window.prompt('Copia il link', link);
      return false;
    }
  }

  // Attività composte da molti file: non si possono scaricare come HTML unico.
  const onlineOnly = new Set(['laboratorio-terra.html']);

  // Crea una copia autonoma: stili e script locali vengono inseriti nel file.
  async function standalone(file) {
    const base = new URL('./', location.href);
    const read = async path => {
      const response = await fetch(new URL(path, base));
      if (!response.ok) throw new Error(path);
      return response.text();
    };
    let html = await read(file);
    html = html.replace(/<nav class="lab-nav"[\s\S]*?<\/nav>/, '')
      .replace(/<link [^>]*rel="(?:icon|manifest|apple-touch-icon)"[^>]*>\s*/g, '')
      .replace(/<script src="\.\/assets\/laboratorio\.js"[^>]*><\/script>\s*/, '');
    for (const [tag, path] of [...html.matchAll(/<link rel="stylesheet" href="\.\/([^"]+\.css)"[^>]*>/g)]) {
      const css = await read(path);
      html = html.replace(tag, () => '<style>' + css + '</style>');
    }
    const scripts = ["document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>print()));"];
    for (const [tag, path] of [...html.matchAll(/<script src="\.\/([^"]+\.js)"[^>]*><\/script>/g)]) {
      scripts.push((await read(path)).replace(/<\/script/gi, '<\\/script'));
      html = html.replace(tag, '');
    }
    html = html.replaceAll('./assets/', new URL('assets/', base).href);
    const end = html.lastIndexOf('</body>');
    return html.slice(0, end) + scripts.map(code => '<script>' + code + '</script>').join('\n') + html.slice(end);
  }

  async function download(file) {
    try {
      const url = URL.createObjectURL(new Blob([await standalone(file)], {type: 'text/html'}));
      const link = element('a');
      link.href = url;
      link.download = file;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      feedback.textContent = 'File scaricato: ' + file;
    } catch {
      feedback.textContent = 'Download non riuscito. Controlla la connessione e riprova.';
    }
  }

  function card(activity) {
    const article = element('article', 'activity');
    const illustration = element('div', 'illustration');
    illustration.dataset.cover = 'uniform';
    illustration.innerHTML = (Object.hasOwn(covers, activity.cover) && covers[activity.cover]) || covers.default || '';
    const body = element('div', 'body');
    const actions = element('div', 'activity-actions');
    const open = element('a', 'open', 'Apri attività');
    open.href = './' + activity.file;
    open.setAttribute('aria-label', 'Apri ' + activity.title);
    const share = element('button', 'share-link', 'Condividi link');
    share.type = 'button';
    share.setAttribute('aria-label', 'Condividi link: ' + activity.title);
    share.addEventListener('click', async () => {
      if (await copyLink(open.href)) {
        share.textContent = 'Link copiato';
        setTimeout(() => { share.textContent = 'Condividi link'; }, 2000);
      }
    });
    actions.append(open, share);
    if (!onlineOnly.has(activity.file)) {
      const save = element('button', 'share-link download', 'Scarica');
      save.type = 'button';
      save.setAttribute('aria-label', 'Scarica: ' + activity.title);
      save.addEventListener('click', () => download(activity.file));
      actions.append(save);
    }
    body.append(element('span', 'tag', activity.tag), element('h4', '', activity.title), element('p', '', activity.description), actions);
    article.append(illustration, body);
    return article;
  }

  function normalized(value) {
    return value.toLocaleLowerCase('it').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function render() {
    const query = normalized(search.value.trim());
    const sections = document.createDocumentFragment();
    let total = 0;
    for (const [level, [heading, classNames]] of Object.entries(levels)) {
      if (currentLevel !== 'all' && currentLevel !== level) continue;
      const group = element('section', 'class-section');
      const title = element('div', 'section-title');
      const number = element('span', 'number', level);
      number.setAttribute('aria-hidden', 'true');
      const titleText = element('div');
      titleText.append(element('h2', '', heading), element('p', '', classNames));
      title.append(number, titleText);
      group.append(title);
      for (const [subject, subjectName] of Object.entries(subjects)) {
        if (currentSubject !== 'all' && currentSubject !== subject) continue;
        const activities = catalog.filter(activity => !activity.hidden &&
          activity.classLevel === level && activity.subject === subject &&
          normalized([activity.title, activity.description, activity.tag].join(' ')).includes(query));
        if (!activities.length) continue;
        total += activities.length;
        const section = element('section', 'subject');
        section.dataset.area = subject;
        const cards = element('div', 'cards');
        cards.append(...activities.map(card));
        section.append(element('h3', '', subjectName), cards);
        group.append(section);
      }
      if (group.childElementCount > 1) sections.append(group);
    }
    root.replaceChildren(sections);
    count.textContent = total === 1 ? '1 attività disponibile' : total + ' attività disponibili';
    empty.hidden = total > 0;
    for (const filter of classFilters) filter.setAttribute('aria-pressed', String(filter.dataset.class === currentLevel));
    for (const filter of subjectFilters) filter.setAttribute('aria-pressed', String(filter.dataset.subject === currentSubject));
  }

  function pathForSharing() {
    const url = new URL(location.pathname, location.href);
    if (currentLevel !== 'all') url.searchParams.set('classe', currentLevel);
    if (currentSubject !== 'all') url.searchParams.set('materia', currentSubject);
    if (search.value.trim()) url.searchParams.set('q', search.value.trim());
    url.hash = 'catalogo';
    return url;
  }

  for (const filter of classFilters) filter.addEventListener('click', () => {
    currentLevel = filter.dataset.class;
    render();
  });
  for (const filter of subjectFilters) filter.addEventListener('click', () => {
    currentSubject = filter.dataset.subject;
    render();
  });
  search.addEventListener('input', render);
  document.getElementById('share-path').addEventListener('click', () => copyLink(pathForSharing().href));
  render();
})();
