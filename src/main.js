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
const enterBtn = document.getElementById('enter-btn');
const preloaderSkipBtn = document.getElementById('preloader-skip-btn');
const introStage = document.getElementById('intro-stage');
const monitorOSRoot = document.getElementById('monitor-os-root');
const flash = document.getElementById('flash-overlay');
const skipBtn = document.getElementById('skip-btn');
const soundToggle = document.getElementById('sound-toggle');

inject();

const audio = new SoundEngine();
let activeScene = null;
let activeCorridor = null;
let activeWalk = null;
let rollbackCleanupTimer = null;
let sequenceAborted = false;

const monitorOS = initMonitorOS(() => startSequence(), audio);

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
  if (rollbackCleanupTimer) {
    window.clearTimeout(rollbackCleanupTimer);
    rollbackCleanupTimer = null;
  }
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

function enterMonitorOS({ seamless = false } = {}) {
  sequenceAborted = true;
  if (!seamless) {
    cleanupAllIntroScenes();
    preloader.classList.add('hidden');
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
  monitorOS.openDefault({ seamless });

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

async function startSequence() {
  sequenceAborted = false;
  cleanupAllIntroScenes();
  monitorOS.reset();
  audio.init();

  // Re-sync sequence flag after cleanupAllIntroScenes reset
  sequenceAborted = false;
  preloader.classList.add('hidden');
  monitorOSRoot.classList.add('hidden');
  introStage.classList.remove('hidden');
  flash.style.opacity = '0';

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

enterBtn.addEventListener('click', startSequence);
preloaderSkipBtn?.addEventListener('click', () => enterMonitorOS({ seamless: false }));
skipBtn.addEventListener('click', () => enterMonitorOS({ seamless: false }));

soundToggle.addEventListener('click', () => {
  const isMuted = audio.toggleMute();
  soundToggle.textContent = isMuted ? 'SFX: OFF' : 'SFX: ON';
});

preloadAssets().then(() => {
  loaderStatus.textContent = 'ALL SYSTEMS ONLINE // READY';
  enterBtn.classList.remove('hidden');
});
