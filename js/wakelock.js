// Ekipa — Screen Wake Lock manager
let sentinel = null;
let isWanted = false;

export async function acquireWakeLock() {
  isWanted = true;
  if (!('wakeLock' in navigator) || sentinel) return;
  try {
    sentinel = await navigator.wakeLock.request('screen');
    sentinel.addEventListener('release', () => { sentinel = null; });
  } catch (e) { sentinel = null; }
}

export async function releaseWakeLock() {
  isWanted = false;
  try { if (sentinel) await sentinel.release(); } catch (e) { /* ignore */ }
  sentinel = null;
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && isWanted && !sentinel) acquireWakeLock();
});
