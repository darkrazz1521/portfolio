import { inject } from '@vercel/analytics';
import './style.css';
import { SoundEngine } from './audio.js';

const PRELOAD_IMAGES = [
  '/assets/eyes.webp',
  '/assets/headphones.webp',
  '/assets/hands.webp',
  '/assets/coffee.webp',
  '/assets/cables.webp',
  '/assets/last-key.webp',
  '/assets/monitor.webp',
  '/assets/monitor-person.webp',
];

const DEEP_LINK_ROUTES = new Set([
  'os',
  'resume',
  'cv',
  'projects',
  'contact',
  'ai',
  'github',
  'terminal',
  'ctf',
  'graph',
  'neural-map',
  'promptguard',
  'guard',
  'pulse',
  'commits',
  'clean',
  'simple',
  'match',
  'jd',
  'timeline',
  'gitlog',
  'chess',
]);

const preloader = document.getElementById('preloader');
const progressFill = document.getElementById('progress-fill');
const loaderStatus = document.getElementById('loader-status');
const preloaderSkipBtn = document.getElementById('preloader-skip-btn');
const introStage = document.getElementById('intro-stage');
const monitorOSRoot = document.getElementById('monitor-os-root');
const comicVideo = document.getElementById('comic-video');
const walkVideo = document.getElementById('walk-video');
const flash = document.getElementById('flash-overlay');
const skipBtn = document.getElementById('skip-btn');
const soundToggle = document.getElementById('sound-toggle');

const OS_SESSION_KEY = 'raj_os_active';

inject();

const audio = new SoundEngine();
let gsapRef = null;
let monitorOS = null;
let monitorOSPromise = null;
let activeScene = null;
let activeCorridor = null;
let activeWalk = null;
let rollbackCleanupTimer = null;
let autoLaunchTimer = null;
let preloaderHideTimer = null;
let sequenceToken = 0;
let osEnterToken = 0;
let userInteractedAudio = false;

function normalizeHash(rawHash) {
  return String(rawHash || '')
    .trim()
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .toLowerCase();
}

function hasKnownDeepLink(rawHash) {
  const clean = normalizeHash(rawHash);
  if (!clean) return false;
  if (DEEP_LINK_ROUTES.has(clean)) return true;
  return clean.startsWith('projects/') || clean.startsWith('for/');
}

function loadGsap() {
  if (gsapRef) return Promise.resolve(gsapRef);
  return import('gsap').then((mod) => {
    gsapRef = mod.default || mod;
    return gsapRef;
  });
}

function loadMonitorOS() {
  if (monitorOS) return Promise.resolve(monitorOS);
  if (!monitorOSPromise) {
    monitorOSPromise = import('./scenes/monitorOS.js')
      .then(({ initMonitorOS }) => {
        monitorOS = initMonitorOS(() => {
          clearOSActive();
          startSequence();
        }, audio);
        return monitorOS;
      })
      .catch((err) => {
        monitorOSPromise = null;
        throw err;
      });
  }
  return monitorOSPromise;
}

function pauseIntroVideos() {
  comicVideo?.pause?.();
  walkVideo?.pause?.();
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function shouldResumeOS() {
  if (hasKnownDeepLink(window.location.hash)) {
    return true;
  }
  if (prefersReducedMotion()) {
    return true;
  }
  try {
    return window.sessionStorage.getItem(OS_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markOSActive(preferredHash = '', osInstance = monitorOS) {
  try {
    window.sessionStorage.setItem(OS_SESSION_KEY, '1');
  } catch {
    // Ignore storage access errors
  }
  const candidateHash = preferredHash || window.location.hash;
  const route = osInstance ? osInstance.parseDeepLink(candidateHash) : null;
  const nextHash = route
    ? route.hash
    : hasKnownDeepLink(candidateHash)
      ? `#${normalizeHash(candidateHash)}`
      : '#os';
  if (window.location.hash.toLowerCase() !== nextHash.toLowerCase()) {
    try {
      window.history.replaceState(null, '', nextHash);
    } catch {
      // Ignore history API restrictions
    }
  }
}

function clearOSActive() {
  try {
    window.sessionStorage.removeItem(OS_SESSION_KEY);
  } catch {
    // Ignore storage access errors
  }
  if (window.location.hash) {
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    } catch {
      // Ignore history API restrictions
    }
  }
}

// Unlock Web Audio API on the first user gesture without throwing autoplay warnings
function unlockAudioOnGesture() {
  if (userInteractedAudio) return;
  userInteractedAudio = true;
  try {
    audio.init();
    audio.ctx?.resume?.().catch(() => {});
  } catch {
    // Ignore audio context init/resume restrictions
  }
  window.removeEventListener('pointerdown', unlockAudioOnGesture);
  window.removeEventListener('keydown', unlockAudioOnGesture);
  window.removeEventListener('touchstart', unlockAudioOnGesture);
}

window.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
window.addEventListener('keydown', unlockAudioOnGesture);
window.addEventListener('touchstart', unlockAudioOnGesture, { passive: true });

function preloadAssets() {
  let loaded = 0;
  const total = PRELOAD_IMAGES.length;

  return new Promise((resolve) => {
    PRELOAD_IMAGES.forEach((src) => {
      const img = new Image();
      const done = () => {
        loaded++;
        const pct = Math.round((loaded / total) * 100);
        progressFill.style.width = `${pct}%`;
        loaderStatus.textContent = `PRELOADING CINEMATIC ASSETS... ${pct}%`;
        if (loaded === total) resolve();
      };
      img.onload = done;
      img.onerror = done;
      img.src = src;
    });
  });
}

function cleanupAllIntroScenes() {
  if (autoLaunchTimer) {
    window.clearTimeout(autoLaunchTimer);
    autoLaunchTimer = null;
  }
  if (preloaderHideTimer) {
    window.clearTimeout(preloaderHideTimer);
    preloaderHideTimer = null;
  }
  if (rollbackCleanupTimer) {
    window.clearTimeout(rollbackCleanupTimer);
    rollbackCleanupTimer = null;
  }
  pauseIntroVideos();
  gsapRef?.killTweensOf?.(flash);
  if (activeScene) {
    activeScene.kill?.();
    activeScene = null;
  }
  if (activeWalk) {
    activeWalk.dispose?.();
    activeWalk = null;
  }
  if (activeCorridor) {
    activeCorridor.dispose?.();
    activeCorridor = null;
  }
  document.getElementById('comic-layer')?.classList.add('hidden');
  document.getElementById('monitor-layer')?.classList.add('hidden');
  document.getElementById('webgl-layer')?.classList.add('hidden');
  document.getElementById('walk-overlay')?.classList.add('hidden');
}

async function enterMonitorOS({ seamless = false, deepLinkHash = '' } = {}) {
  sequenceToken += 1;
  const token = ++osEnterToken;
  const resolvedHash = deepLinkHash || window.location.hash;

  if (!seamless) {
    cleanupAllIntroScenes();
    preloader.classList.add('hidden');
    preloader.classList.remove('is-fading-out');
    introStage.classList.add('hidden');
    flash.style.opacity = '0';
  } else {
    // Keep #monitor-layer visible beneath #monitor-os-root for zero-jump handoff, then remove it
    if (rollbackCleanupTimer) {
      window.clearTimeout(rollbackCleanupTimer);
      rollbackCleanupTimer = null;
    }
    if (activeWalk) {
      activeWalk.dispose?.();
      activeWalk = null;
    }
    if (activeCorridor) {
      activeCorridor.dispose?.();
      activeCorridor = null;
    }
    flash.style.opacity = '0';
  }

  const os = await loadMonitorOS();
  if (token !== osEnterToken) return;

  markOSActive(resolvedHash, os);
  monitorOSRoot.classList.remove('hidden');
  os.openDefault({ seamless, initialHash: resolvedHash });

  if (seamless) {
    // Double-rAF guarantees Scene 5's identical monitor.webp frame paints before hiding #monitor-layer
    window.requestAnimationFrame(() => {
      if (token !== osEnterToken) return;
      window.requestAnimationFrame(() => {
        if (token !== osEnterToken) return;
        if (activeScene) {
          activeScene.kill?.();
          activeScene = null;
        }
        document.getElementById('monitor-layer')?.classList.add('hidden');
        introStage.classList.add('hidden');
      });
    });
  }
}

async function startSequence({ fadePreloader = false } = {}) {
  const mySeq = ++sequenceToken;
  const isStale = () => mySeq !== sequenceToken;
  osEnterToken += 1;
  cleanupAllIntroScenes();
  monitorOS?.reset();
  if (userInteractedAudio) {
    try {
      audio.init();
      audio.ctx?.resume?.().catch(() => {});
    } catch {
      // Ignore audio context init/resume restrictions
    }
  }

  monitorOSRoot.classList.add('hidden');
  introStage.classList.remove('hidden');
  flash.style.opacity = '0';

  if (comicVideo && comicVideo.readyState === 0) comicVideo.load();
  if (walkVideo && walkVideo.readyState === 0) walkVideo.load();

  if (fadePreloader && !preloader.classList.contains('hidden')) {
    preloader.classList.add('is-fading-out');
    preloaderHideTimer = window.setTimeout(() => {
      preloader.classList.add('hidden');
      preloader.classList.remove('is-fading-out');
      preloaderHideTimer = null;
    }, 430);
  } else {
    preloader.classList.add('hidden');
    preloader.classList.remove('is-fading-out');
  }

  // Prefetch Monitor OS chunk silently in background during intro for zero-stutter Scene 5 handoff
  loadMonitorOS().catch(() => {});

  // Scene 1: Comic Montage (lazy load comicMontage + gsap on demand)
  const [{ playComicMontage }] = await Promise.all([
    import('./scenes/comicMontage.js'),
    loadGsap(),
  ]);
  if (isStale()) return;

  activeScene = playComicMontage(audio);
  await activeScene.promise;
  if (isStale()) return;

  // Build Scene 3 (Three.js corridor) in background during Scene 2
  const corridorPromise = import('./scenes/corridor3D.js')
    .then(({ createCorridor3D }) => (isStale() ? null : createCorridor3D(audio)))
    .catch(() => null);

  const disposeCorridorSafe = async () => {
    const c = await corridorPromise;
    if (c) {
      try {
        c.kill?.();
      } catch {
        // Ignore cleanup errors
      }
      try {
        c.dispose?.();
      } catch {
        // Ignore cleanup errors
      }
    }
  };

  // Scene 2: Monitor Warp Dive
  const { playMonitorDive, playMonitorRollback } = await import('./scenes/monitorDive.js');
  if (isStale()) {
    disposeCorridorSafe();
    return;
  }

  activeScene = playMonitorDive(audio);
  await activeScene.promise;
  if (isStale()) {
    disposeCorridorSafe();
    return;
  }

  // Scene 3: 3D Corridor -> [RAJ] KUMAR Reveal (corridor3D stays intact!)
  const corridor = await corridorPromise;
  if (!corridor) return;
  if (isStale()) {
    try {
      corridor.kill?.();
      corridor.dispose?.();
    } catch {
      // Ignore cleanup errors
    }
    return;
  }
  activeCorridor = corridor;
  activeScene = corridor;
  corridor.start();
  await corridor.promise;
  if (isStale()) return;

  // Scene 4: Synced Walk-Across Text Wipe on crimson Hero stage (freezes 1.0s on final pose)
  const { playWalkOverlay } = await import('./scenes/walkOverlay.js');
  if (isStale()) return;

  const walk = playWalkOverlay();
  activeWalk = walk;
  activeScene = walk;
  await walk.promise;
  if (isStale()) return;

  // Reverse Monitor Roll-Back Transition (fades over frozen Scene 4 and zooms out 9.2 -> 1.0)
  const rollback = playMonitorRollback(audio);
  activeScene = rollback;
  // Release underlying WebGL layers once #monitor-layer has finished fading in (0.28s)
  rollbackCleanupTimer = window.setTimeout(() => {
    rollbackCleanupTimer = null;
    if (isStale()) return;
    if (activeWalk === walk) {
      walk.dispose();
      activeWalk = null;
    }
    if (activeCorridor === corridor) {
      corridor.dispose();
      activeCorridor = null;
    }
  }, 360);
  await rollback.promise;
  if (isStale()) return;

  // Scene 5: Seamless Kali Linux XFCE Desktop right inside that exact same monitor.webp frame
  await enterMonitorOS({ seamless: true });
}

preloaderSkipBtn?.addEventListener('click', () => enterMonitorOS({ seamless: false }));
skipBtn.addEventListener('click', () => enterMonitorOS({ seamless: false }));

soundToggle.addEventListener('click', () => {
  const isMuted = audio.toggleMute();
  soundToggle.textContent = isMuted ? 'SFX: OFF' : 'SFX: ON';
});

// Prevent hidden autoplay video decode while waiting on preloader / straight-to-OS refresh
pauseIntroVideos();

window.addEventListener('hashchange', async () => {
  if (!hasKnownDeepLink(window.location.hash)) return;
  const targetHash = window.location.hash;
  if (monitorOSRoot.classList.contains('hidden')) {
    await enterMonitorOS({ seamless: false, deepLinkHash: targetHash });
  } else {
    const os = await loadMonitorOS();
    const route = os.parseDeepLink(targetHash);
    if (!route) return;
    markOSActive(route.hash, os);
    os.openDeepLink(route.hash);
  }
});

if (shouldResumeOS()) {
  preloader.classList.add('hidden');
  enterMonitorOS({ seamless: false, deepLinkHash: window.location.hash });
} else {
  const bootSeq = sequenceToken;
  preloadAssets().then(() => {
    if (bootSeq !== sequenceToken) return;
    loaderStatus.textContent = 'ALL SYSTEMS ONLINE // LAUNCHING...';
    autoLaunchTimer = window.setTimeout(() => {
      autoLaunchTimer = null;
      if (bootSeq !== sequenceToken) return;
      startSequence({ fadePreloader: true });
    }, 220);
  });
}
