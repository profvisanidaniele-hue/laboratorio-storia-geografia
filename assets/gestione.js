(() => {
  const get = id => document.getElementById(id);
  const form = get('form');
  const pending = new Map();
  const base = new URL('./', location.href);
  let entries = clone(window.LAB_CATALOG || []);
  let original = JSON.stringify(entries);
  let editing = null;
  let dirty = false;
  let busy = false;

  function clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function say(id, text, error = false) {
    get(id).textContent = text;
    get(id).classList.toggle('warning', error);
  }

  function slugify(text) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function updateUrl() {
    const file = editing?.file || (get('slug').value && get('slug').value + '.html');
    get('url').textContent = file ? 'Link previsto: ' + new URL(file, base).href : '';
  }

  function resetForm() {
    form.reset();
    editing = null;
    get('slug').readOnly = false;
    get('formTitle').textContent = 'Inserisci una nuova attività';
    get('save').textContent = 'Aggiungi al catalogo';
    get('fileHint').textContent = 'Obbligatorio per una nuova attività. Carica su GitHub anche le eventuali risorse locali.';
    say('formStatus', '');
    updateUrl();
  }

  function edit(entry) {
    editing = entry;
    get('formTitle').textContent = 'Modifica attività';
    for (const [field, key] of Object.entries({title: 'title', description: 'description', tag: 'tag', class: 'classLevel', subject: 'subject'})) {
      get(field).value = entry[key];
    }
    get('slug').value = entry.file.replace(/\.html$/i, '');
    get('slug').readOnly = true;
    get('hidden').checked = entry.hidden;
    get('file').value = '';
    get('save').textContent = 'Salva modifiche';
    get('fileHint').textContent = 'Facoltativo: carica un HTML per aggiornare il contenuto mantenendo il link.';
    say('formStatus', '');
    updateUrl();
    get('title').focus();
  }

  function button(label, action, className = '') {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = className;
    node.textContent = label;
    node.addEventListener('click', action);
    return node;
  }

  function setDirty() {
    dirty = JSON.stringify(entries) !== original || pending.size > 0;
    render();
  }

  function remove(entry) {
    if (!confirm('Rimuovere la scheda? Il file già pubblicato resterà accessibile dal suo indirizzo.')) return;
    if (editing === entry) resetForm();
    entries = entries.filter(item => item !== entry);
    pending.delete(entry.file);
    setDirty();
  }

  async function copy(file) {
    const url = new URL(file, base).href;
    try {
      await navigator.clipboard.writeText(url);
      say('formStatus', 'Link copiato negli appunti.');
    } catch {
      prompt('Copia il link', url);
    }
  }

  function render() {
    const list = get('list');
    const active = document.activeElement;
    const activeFile = active.closest('.activity')?.dataset.file;
    const activeAction = active.dataset.action;
    list.replaceChildren();
    for (const entry of entries) {
      const row = document.createElement('div');
      row.className = 'activity';
      row.dataset.file = entry.file;
      const title = document.createElement('strong');
      title.textContent = entry.title;
      const info = document.createElement('p');
      info.textContent = [entry.file, 'Classe ' + entry.classLevel, entry.subject, entry.hidden ? 'Nascosta' : 'Visibile',
        pending.has(entry.file) ? 'HTML da pubblicare' : ''].filter(Boolean).join(' · ');
      const actions = document.createElement('div');
      actions.className = 'row';
      const toggle = button(entry.hidden ? 'Mostra' : 'Nascondi', () => {
        entry.hidden = !entry.hidden;
        if (editing === entry) get('hidden').checked = entry.hidden;
        setDirty();
      });
      toggle.dataset.action = 'toggle';
      if (activeFile === entry.file && activeAction === 'toggle') queueMicrotask(() => toggle.focus());
      actions.append(button('Modifica', () => edit(entry)), toggle,
        button('Condividi link', () => copy(entry.file)),
        button('Rimuovi scheda', () => remove(entry), 'danger'));
      row.append(title, info, actions);
      list.append(row);
    }
    say('summary', entries.length + ' schede · ' + entries.filter(entry => !entry.hidden).length + ' visibili');
    get('download').disabled = !dirty;
    get('folder').disabled = !dirty || typeof window.showDirectoryPicker !== 'function';
    say('pending', dirty ? 'File da pubblicare: catalogo.js' + (pending.size ? ' e ' + pending.size + ' HTML.' : '.') : 'Nessuna modifica in preparazione.');
    get('outputs').replaceChildren();
    for (const [file, contents] of pending) {
      const line = document.createElement('div');
      line.className = 'row';
      const label = document.createElement('span');
      label.textContent = file;
      line.append(label, button('Scarica', () => download(contents, file)));
      get('outputs').append(line);
    }
  }

  async function readPublishedCatalog() {
    if (location.protocol === 'file:') return clone(window.LAB_CATALOG);
    const response = await fetch(new URL('catalogo.js', base), {cache: 'no-store'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const text = await response.text();
    const prefix = 'globalThis.LAB_CATALOG = ';
    if (!text.startsWith(prefix) || !text.trimEnd().endsWith(';')) throw new Error('Catalogo non riconosciuto');
    const data = JSON.parse(text.trimEnd().slice(prefix.length, -1));
    if (!Array.isArray(data)) throw new Error('Catalogo non riconosciuto');
    return data;
  }

  async function confirmCurrentCatalog() {
    if (JSON.stringify(await readPublishedCatalog()) !== original) {
      throw new Error('Il catalogo online è cambiato. Conserva una copia dei tuoi testi e rileggi il catalogo prima di continuare.');
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const file = get('file').files[0];
    const fileName = editing?.file || get('slug').value + '.html';
    const title = get('title').value.trim();
    const description = get('description').value.trim();
    if (!title || !description) return say('formStatus', 'Inserisci titolo e descrizione.', true);
    if (!editing && !file) return say('formStatus', 'Seleziona un file HTML.', true);
    if (file && (!/\.html?$/i.test(file.name) || file.size > 25 * 1024 * 1024)) {
      return say('formStatus', 'Carica un file HTML entro 25 MB.', true);
    }
    const reserved = ['index.html', 'gestione.html', 'offline.html', 'spagna.html'];
    if (!editing && (!/^[a-z0-9][a-z0-9-]*\.html$/.test(fileName) ||
      reserved.includes(fileName) || entries.some(entry => entry.file === fileName) || pending.has(fileName))) {
      return say('formStatus', 'Scegli un nome di file nuovo e valido.', true);
    }
    busy = true;
    form.inert = get('list').inert = true;
    get('reload').disabled = true;
    get('save').disabled = true;
    try {
      if (!editing && location.protocol !== 'file:') {
        const response = await fetch(new URL(fileName, base), {method: 'HEAD', cache: 'no-store'});
        if (response.ok) throw new Error('Esiste già un file con questo nome.');
        if (response.status !== 404) throw new Error('Impossibile controllare il nome del file.');
      }
      const entry = editing || {file: fileName, cover: 'default', offline: false};
      Object.assign(entry, {title, description, tag: get('tag').value.trim() || 'Attività interattiva',
        classLevel: get('class').value, subject: get('subject').value, hidden: get('hidden').checked});
      if (!editing) entries.push(entry);
      if (file) pending.set(fileName, file);
      resetForm();
      setDirty();
      say('formStatus', 'Scheda preparata. Salva i file per pubblicarla.');
    } catch (error) {
      say('formStatus', 'Modifica non salvata. ' + error.message, true);
    } finally {
      busy = false;
      form.inert = get('list').inert = false;
      get('reload').disabled = false;
      get('save').disabled = false;
      get('title').focus();
    }
  });

  function catalogFile() {
    return new Blob(['globalThis.LAB_CATALOG = ' + JSON.stringify(entries, null, 2) + ';\n'],
      {type: 'text/javascript;charset=utf-8'});
  }

  function download(contents, name) {
    const anchor = document.createElement('a');
    const url = URL.createObjectURL(contents);
    anchor.href = url;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  get('download').addEventListener('click', async () => {
    try {
      await confirmCurrentCatalog();
      download(catalogFile(), 'catalogo.js');
      say('publishStatus', 'Catalogo pronto. Scarica anche gli HTML elencati sopra.');
    } catch (error) {
      say('publishStatus', error.message, true);
    }
  });
  get('folder').addEventListener('click', async () => {
    try {
      const directory = await window.showDirectoryPicker({mode: 'readwrite'});
      await confirmCurrentCatalog();
      for (const [name, blob] of [...pending, ['catalogo.js', catalogFile()]]) {
        const handle = await directory.getFileHandle(name, {create: true});
        const writer = await handle.createWritable();
        await writer.write(blob);
        await writer.close();
      }
      say('publishStatus', 'File salvati. Caricali insieme in un nuovo ramo GitHub.');
    } catch (error) {
      if (error.name !== 'AbortError') say('publishStatus', 'Salvataggio interrotto. ' + error.message, true);
    }
  });
  get('reload').addEventListener('click', async () => {
    if (dirty && !confirm('Scartare le modifiche in preparazione?')) return;
    try {
      entries = await readPublishedCatalog();
      original = JSON.stringify(entries);
      pending.clear();
      resetForm();
      setDirty();
      say('publishStatus', 'Catalogo aggiornato.');
    } catch (error) {
      say('publishStatus', 'Errore nella lettura del catalogo. ' + error.message, true);
    }
  });
  get('title').addEventListener('input', () => {
    if (editing) return;
    get('slug').value = slugify(get('title').value);
    updateUrl();
  });
  get('slug').addEventListener('input', updateUrl);
  get('file').addEventListener('change', () => {
    if (editing || !get('file').files[0] || get('title').value) return;
    get('title').value = get('file').files[0].name.replace(/\.html?$/i, '').replace(/[_-]/g, ' ');
    get('title').dispatchEvent(new Event('input'));
  });
  get('cancel').addEventListener('click', resetForm);
  window.addEventListener('beforeunload', event => { if (dirty) event.preventDefault(); });
  get('save').disabled = !Array.isArray(window.LAB_CATALOG);
  render();
})();
