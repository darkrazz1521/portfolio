import gsap from 'gsap';

export function playMonitorDive(audio) {
  const comicLayer = document.getElementById('comic-layer');
  const monitorLayer = document.getElementById('monitor-layer');
  const monitorImg = document.getElementById('monitor-img');
  const monitorGlow = document.querySelector('.monitor-glow');
  const speedLines = document.querySelector('.speed-lines');
  const flash = document.getElementById('flash-overlay');

  comicLayer.classList.add('hidden');
  monitorLayer.classList.remove('hidden');

  let resolveScene;
  const promise = new Promise((resolve) => {
    resolveScene = resolve;
  });

  gsap.set(monitorImg, {
    scale: 1.0,
    transformOrigin: '50% 42%',
    filter: 'brightness(0.95) contrast(1.06) blur(0px)',
  });
  gsap.set(monitorGlow, { opacity: 0.2, scale: 0.65 });
  gsap.set(speedLines, { opacity: 0, scale: 0.85 });

  const tl = gsap.timeline({
    onComplete: () => {
      monitorLayer.classList.add('hidden');
      resolveScene();
    },
  });

  // 1. Clean reveal of the dark room & glowing monitor
  tl.to(flash, {
    opacity: 0,
    duration: 0.5,
    ease: 'power2.out',
  });

  // 2. Slow, suspenseful push-in so the shot breathes
  tl.to(
    monitorImg,
    {
      scale: 1.14,
      duration: 1.05,
      ease: 'power1.inOut',
    },
    '<'
  );

  tl.to(
    monitorGlow,
    {
      opacity: 0.78,
      scale: 1.15,
      duration: 1.05,
      ease: 'power1.inOut',
    },
    '<'
  );

  // 3. Smooth, weighty acceleration straight into the monitor screen
  tl.add(() => {
    audio.playMonitorDive(1.65);
  }, '-=0.25');

  tl.to(monitorImg, {
    scale: 9.2,
    filter: 'brightness(2.3) contrast(1.2) blur(4px)',
    duration: 1.55,
    ease: 'power3.in',
  });

  tl.to(
    speedLines,
    {
      opacity: 0.65,
      scale: 1.4,
      duration: 1.3,
      ease: 'power2.in',
    },
    '<+0.2'
  );

  tl.to(
    monitorGlow,
    {
      scale: 6.2,
      opacity: 1,
      duration: 1.45,
      ease: 'power3.in',
    },
    '<'
  );

  // 4. Smooth bright breach into the 3D world
  tl.to(
    flash,
    {
      backgroundColor: '#2a080e',
      opacity: 0.55,
      duration: 0.25,
      ease: 'power2.in',
    },
    '-=0.22'
  );

  return {
    promise,
    kill: () => {
      tl.kill();
      monitorLayer.classList.add('hidden');
      resolveScene();
    },
  };
}

export function playMonitorRollback(audio) {
  const monitorLayer = document.getElementById('monitor-layer');
  const monitorImg = document.getElementById('monitor-img');
  const monitorGlow = document.querySelector('.monitor-glow');
  const speedLines = document.querySelector('.speed-lines');
  const flash = document.getElementById('flash-overlay');

  let resolveScene;
  let resolved = false;
  const resolveOnce = () => {
    if (resolved) return;
    resolved = true;
    resolveScene();
  };
  const promise = new Promise((resolve) => {
    resolveScene = resolve;
  });

  // Ensure no flash covers the seamless zoom-out handoff
  gsap.killTweensOf(flash);
  gsap.set(flash, { opacity: 0 });

  // Mirror the exact end state of Scene 2 (scale 9.2, bright, blurred, glowing)
  // Keep #walk-overlay visible underneath as #monitor-layer fades smoothly in
  gsap.set(monitorLayer, { opacity: 0 });
  gsap.set(monitorImg, {
    scale: 9.2,
    transformOrigin: '50% 42%',
    filter: 'brightness(2.3) contrast(1.2) blur(4px)',
  });
  gsap.set(monitorGlow, { opacity: 1, scale: 6.2 });
  gsap.set(speedLines, { opacity: 0.65, scale: 1.4 });

  monitorLayer.classList.remove('hidden');

  const tl = gsap.timeline({
    onComplete: () => {
      // Leave #monitor-layer at exact scale 1.0 until Scene 5 takes over seamlessly
      resolveOnce();
    },
  });

  // 1. Fade #monitor-layer cleanly over the frozen Scene 4 frame
  tl.to(
    monitorLayer,
    {
      opacity: 1,
      duration: 0.28,
      ease: 'power2.out',
    },
    0
  );

  // 2. Play reverse warp whoosh and smoothly fly BACK OUT from scale 9.2 -> 1.0 over 1.5s
  tl.add(() => {
    audio?.playMonitorRollback?.(1.5);
  }, 0);

  tl.to(
    monitorImg,
    {
      scale: 1.0,
      filter: 'brightness(1) contrast(1) blur(0px)',
      duration: 1.5,
      ease: 'power3.out',
    },
    0
  );

  tl.to(
    monitorGlow,
    {
      scale: 0.65,
      opacity: 0.14,
      duration: 1.4,
      ease: 'power3.out',
    },
    0
  );

  tl.to(
    speedLines,
    {
      scale: 0.85,
      opacity: 0,
      duration: 1.15,
      ease: 'power2.out',
    },
    0
  );

  return {
    promise,
    kill: () => {
      tl.kill();
      gsap.set(monitorLayer, { opacity: 1 });
      monitorLayer.classList.add('hidden');
      resolveOnce();
    },
  };
}
