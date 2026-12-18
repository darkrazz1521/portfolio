import gsap from 'gsap';
import { inject } from '@vercel/analytics';
import './style.css';
import { SoundEngine } from './audio.js';
import { playComicMontage } from './scenes/comicMontage.js';
import { playMonitorDive, playMonitorRollback } from './scenes/monitorDive.js';
import { createCorridor3D } from './scenes/corridor3D.js';
import { playWalkOverlay } from './scenes/walkOverlay.js';
import { initMonitorOS } from './scenes/monitorOS.js';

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
let activeScene = null;
let activeCorridor = null;
let activeWalk = null;
let rollbackCleanupTimer = null;
let autoLaunchTimer = null;
let preloaderHideTimer = null;
let sequenceAborted = false;
let userInteractedAudio = false;

function pauseIntroVideos() {
  comicVideo?.pause?.();
  walkVideo?.pause?.();
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function shouldResumeOS() {
  if (monitorOS.parseDeepLink(window.location.hash)) {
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

function markOSActive(preferredHash = '') {
  try {
    window.sessionStorage.setItem(OS_SESSION_KEY, '1');
  } catch {
    // Ignore storage access errors
  }
  const route = monitorOS.parseDeepLink(preferredHash || window.location.hash);
  const nextHash = route ? route.hash : '#os';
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

const monitorOS = initMonitorOS(() => {
  clearOSActive();
  startSequence();
}, audio);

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
  gsap.killTweensOf(flash);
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

function enterMonitorOS({ seamless = false, deepLinkHash = '' } = {}) {
  sequenceAborted = true;
  const resolvedHash = deepLinkHash || window.location.hash;
  markOSActive(resolvedHash);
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

  monitorOSRoot.classList.remove('hidden');
  monitorOS.openDefault({ seamless, initialHash: resolvedHash });

  if (seamless) {
    // Double-rAF guarantees Scene 5's identical monitor.webp frame paints before hiding #monitor-layer
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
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
  sequenceAborted = false;
  cleanupAllIntroScenes();
  monitorOS.reset();
  if (userInteractedAudio) {
    try {
      audio.init();
      audio.ctx?.resume?.().catch(() => {});
    } catch {
      // Ignore audio context init/resume restrictions
    }
  }

  // Re-sync sequence flag after cleanupAllIntroScenes reset
  sequenceAborted = false;
  monitorOSRoot.classList.add('hidden');
  introStage.classList.remove('hidden');
  flash.style.opacity = '0';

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

  // Scene 1: Comic Montage
  activeScene = playComicMontage(audio);
  await activeScene.promise;
  if (sequenceAborted) return;

  // Build Scene 3 in background during Scene 2
  const corridorPromise = createCorridor3D(audio);

  // Scene 2: Monitor Warp Dive
  activeScene = playMonitorDive(audio);
  await activeScene.promise;
  if (sequenceAborted) return;

  // Scene 3: 3D Corridor -> [RAJ] KUMAR Reveal (corridor3D stays intact!)
  const corridor = await corridorPromise;
  if (sequenceAborted) {
    corridor.kill();
    return;
  }
  activeCorridor = corridor;
  activeScene = corridor;
  corridor.start();
  await corridor.promise;
  if (sequenceAborted) return;

  // Scene 4: Synced Walk-Across Text Wipe on crimson Hero stage (freezes 1.0s on final pose)
  const walk = playWalkOverlay();
  activeWalk = walk;
  activeScene = walk;
  await walk.promise;
  if (sequenceAborted) return;

  // Reverse Monitor Roll-Back Transition (fades over frozen Scene 4 and zooms out 9.2 -> 1.0)
  const rollback = playMonitorRollback(audio);
  activeScene = rollback;
  // Release underlying WebGL layers once #monitor-layer has finished fading in (0.28s)
  rollbackCleanupTimer = window.setTimeout(() => {
    rollbackCleanupTimer = null;
    if (sequenceAborted) return;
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
  if (sequenceAborted) return;

  // Scene 5: Seamless Kali Linux XFCE Desktop right inside that exact same monitor.webp frame
  enterMonitorOS({ seamless: true });
}

preloaderSkipBtn?.addEventListener('click', () => enterMonitorOS({ seamless: false }));
skipBtn.addEventListener('click', () => enterMonitorOS({ seamless: false }));

soundToggle.addEventListener('click', () => {
  const isMuted = audio.toggleMute();
  soundToggle.textContent = isMuted ? 'SFX: OFF' : 'SFX: ON';
});

// Prevent hidden autoplay video decode while waiting on preloader / straight-to-OS refresh
pauseIntroVideos();

window.addEventListener('hashchange', () => {
  const route = monitorOS.parseDeepLink(window.location.hash);
  if (!route) return;
  if (monitorOSRoot.classList.contains('hidden')) {
    enterMonitorOS({ seamless: false, deepLinkHash: route.hash });
  } else {
    markOSActive(route.hash);
    monitorOS.openDeepLink(route.hash);
  }
});

if (shouldResumeOS()) {
  preloader.classList.add('hidden');
  enterMonitorOS({ seamless: false, deepLinkHash: window.location.hash });
} else {
  preloadAssets().then(() => {
    if (sequenceAborted) return;
    loaderStatus.textContent = 'ALL SYSTEMS ONLINE // LAUNCHING...';
    autoLaunchTimer = window.setTimeout(() => {
      autoLaunchTimer = null;
      if (sequenceAborted) return;
      startSequence({ fadePreloader: true });
    }, 220);
  });
}
