// Schermo sempre acceso, anche se per minuti non si tocca niente. Solo cose del browser: al server non arriva niente.
// Con HTTPS, o sul PC (127.0.0.1), basta wakeLock. In HTTP i telefoni non lo danno: resta la tecnica di NoSleep.js
// (richtr, licenza MIT), un video minuscolo che gira. Ha una traccia audio (di silenzio) e non è `muted`, altrimenti il
// browser lascia spegnere lo schermo; niente `loop`, che Safari non conta: si torna indietro a mano. Dura meno di
// 5 secondi, così Android non mostra i comandi multimediali.
export function keepAwake() {
  let lock = null, video = null;
  if (!navigator.wakeLock) {
    video = document.createElement('video');
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    video.preload = 'auto';
    video.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none';
    for (const type of ['mp4', 'webm']) video.append(Object.assign(document.createElement('source'), { src: `/static/media/awake.${type}`, type: `video/${type}` }));
    video.addEventListener('timeupdate', () => { if (video.currentTime > 1) video.currentTime = 0; });
    document.body.append(video);
  }
  const on = async () => {
    if (document.hidden) return;
    try {
      if (video) { if (video.paused) await video.play(); }
      else if (!lock || lock.released) lock = await navigator.wakeLock.request('screen');
    } catch { /* serve prima un tocco: ci si riprova al prossimo */ }
  };
  // il video parte solo dopo un tocco; poi riparte da solo al ritorno nella pagina o se si ferma
  for (const k of ['pointerup', 'touchend', 'click']) addEventListener(k, on, true);
  document.addEventListener('visibilitychange', on);
  video?.addEventListener('pause', () => setTimeout(on, 500));
  video?.addEventListener('ended', on);
  on();
}
