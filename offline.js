// Saves the app on the device and tells the user when it works offline. On an
// iPhone the Home Screen app has its own storage, so the message in Safari only
// asks for the Home Screen step.
(async () => {
  const bar = document.getElementById('offline');
  const say = (text) => {
    bar.textContent = text;
    bar.hidden = false;
  };
  bar.onclick = () => { bar.hidden = true; };

  if (!('serviceWorker' in navigator)) {
    say('This browser cannot save the app. Open the link in Safari or Chrome.');
    return;
  }
  // An iPad reports itself as a Mac, but no Mac has a touch screen.
  const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const isApp = navigator.standalone === true ||
      matchMedia('(display-mode: standalone)').matches;
  const isNew = !navigator.serviceWorker.controller;
  const needsHomeScreen = isApple && !isApp;
  if (needsHomeScreen) {
    say('To install: tap Share (it can be in the menu next to the address), ' +
        'then View More and Add to Home Screen. Then open Deco Planner from the Home Screen while online.');
  } else if (isNew) {
    say('Saving the app on this device. Keep the app open.');
  }
  try {
    await navigator.serviceWorker.register('offline_worker.js');
    await navigator.serviceWorker.ready;
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
    if (isNew && !needsHomeScreen) {
      say('Ready. The app is saved on this device and works offline.' +
          (isApp ? '' : ' To add an icon, use the browser menu.'));
    }
  } catch (e) {
    // Without a connection an installed app stays as it is.
    if (isNew) say('The app is not saved for offline use. ' + e);
  }
})();
