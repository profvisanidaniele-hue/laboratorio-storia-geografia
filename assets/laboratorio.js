(() => {
  const install = document.getElementById('install-app');
  const offline = document.getElementById('offline-info');
  const update = document.getElementById('update-app');
  const feedback = document.getElementById('catalog-feedback');
  let installPrompt;

  document.querySelectorAll('[data-print]').forEach(button =>
    button.addEventListener('click', () => window.print()));

  if (install) {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      installPrompt = event;
      install.hidden = false;
    });
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && !navigator.standalone) {
      install.textContent = 'Come installare';
      install.hidden = false;
    }
    install.addEventListener('click', async () => {
      if (installPrompt) {
        await installPrompt.prompt();
        installPrompt = null;
        install.hidden = true;
      } else if (ios) {
        feedback.textContent = 'In Safari apri Condividi e scegli Aggiungi alla schermata Home.';
      }
    });
    window.addEventListener('appinstalled', () => {
      install.hidden = true;
    });
  }

  if (!('serviceWorker' in navigator) || !window.isSecureContext || location.protocol === 'file:') return;
  const worker = new URL('../sw.js', document.currentScript.src);
  navigator.serviceWorker.register(worker, {updateViaCache: 'none'}).then(registration => {
    if (!update || !offline) return;
    let updateRequested = false;
    function showUpdate() {
      update.hidden = !registration.waiting;
    }
    update.addEventListener('click', () => {
      if (!registration.waiting) return;
      updateRequested = true;
      registration.waiting.postMessage('ACTIVATE_UPDATE');
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (updateRequested) location.reload();
    });
    registration.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', showUpdate);
    });
    showUpdate();
    const updateOfflineStatus = () => { offline.hidden = !navigator.serviceWorker.controller; };
    navigator.serviceWorker.addEventListener('controllerchange', updateOfflineStatus);
    updateOfflineStatus();
    offline.addEventListener('click', () => {
      const controller = navigator.serviceWorker.controller;
      if (!controller) return;
      const channel = new MessageChannel();
      channel.port1.onmessage = ({data}) => {
        const titles = window.LAB_CATALOG.filter(activity => data.includes(activity.file)).map(activity => activity.title);
        feedback.textContent = 'Disponibili offline: ' + titles.join(' · ') + '.';
        channel.port1.close();
      };
      controller.postMessage('OFFLINE_ACTIVITIES', [channel.port2]);
    });
  }).catch(() => {
    if (feedback && !navigator.onLine) feedback.textContent = 'Connessione assente. Alcune attività potrebbero richiedere Internet.';
  });
})();
