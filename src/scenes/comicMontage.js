import gsap from 'gsap';

const PANELS = [
  {
    type: 'image',
    src: '/assets/eyes.webp',
    sfxText: 'FOCUS.',
    pos: { left: '8%', bottom: '12%', rotate: -6 },
    duration: 0.95,
    fromScale: 1.25,
    toScale: 1.04,
    tilt: -2,
    flashColor: '#ff1e38',
    sound: 'impact',
  },
  {
    type: 'image',
    src: '/assets/headphones.webp',
    sfxText: 'LOCK IN!',
    pos: { right: '7%', top: '12%', rotate: 7 },
    duration: 0.9,
    fromScale: 1.18,
    toScale: 1.03,
    tilt: 2.5,
    flashColor: '#ffffff',
    sound: 'impact',
  },
  {
    type: 'video',
    src: '/assets/hands.mp4',
    sfxText: 'CLACK! CLACK!',
    pos: { left: '6%', top: '10%', rotate: -5 },
    duration: 1.25,
    fromScale: 1.06,
    toScale: 1.14,
    tilt: -1.5,
    flashColor: '#ffb800',
    sound: 'typing',
  },
  {
    type: 'image',
    src: '/assets/coffee.webp',
    sfxText: 'FUEL UP!',
    pos: { right: '8%', bottom: '12%', rotate: 6 },
    duration: 0.85,
    fromScale: 1.22,
    toScale: 1.05,
    tilt: 2,
    flashColor: '#ffb800',
    sound: 'impact',
  },
  {
    type: 'image',
    src: '/assets/cables.webp',
    sfxText: 'LINKED!',
    pos: { left: '10%', bottom: '14%', rotate: -7 },
    duration: 0.9,
    fromScale: 1.16,
    toScale: 1.06,
    tilt: -2.5,
    flashColor: '#ff1e38',
    sound: 'zap',
  },
  {
    type: 'image',
    src: '/assets/last-key.webp',
    sfxText: 'EXECUTE!',
    pos: { right: '10%', top: '14%', rotate: 5 },
    duration: 1.05,
    fromScale: 1.08,
    toScale: 1.26,
    tilt: 0,
    flashColor: '#ffffff',
    sound: 'final',
  },
];

export function playComicMontage(audio) {
  const comicLayer = document.getElementById('comic-layer');
  const frameWrap = document.getElementById('comic-frame-wrap');
  const imgEl = document.getElementById('comic-img');
  const videoEl = document.getElementById('comic-video');
  const sfxText = document.getElementById('comic-sfx-text');
  const flash = document.getElementById('flash-overlay');

  comicLayer.classList.remove('hidden');

  let resolveScene;
  const promise = new Promise((resolve) => {
    resolveScene = resolve;
  });

  const tl = gsap.timeline({
    onComplete: () => {
      videoEl.pause();
      resolveScene();
    },
  });

  PANELS.forEach((panel) => {
    tl.add(() => {
      // Switch between image and hands.mp4 video
      if (panel.type === 'video') {
        imgEl.style.opacity = '0';
        videoEl.style.opacity = '1';
        videoEl.currentTime = 0;
        videoEl.playbackRate = 1.25;
        videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
        videoEl.style.opacity = '0';
        imgEl.src = panel.src;
        imgEl.style.opacity = '1';
      }

      // Position comic callout text cleanly
      sfxText.textContent = panel.sfxText;
      sfxText.style.left = panel.pos.left || 'auto';
      sfxText.style.right = panel.pos.right || 'auto';
      sfxText.style.top = panel.pos.top || 'auto';
      sfxText.style.bottom = panel.pos.bottom || 'auto';

      // Trigger synced SFX
      if (panel.sound === 'impact') audio.playImpact(140);
      if (panel.sound === 'typing') {
        audio.playImpact(110, 0.18);
        audio.playTypingBurst(9, 0.11);
      }
      if (panel.sound === 'zap') {
        audio.playImpact(150);
        audio.playZap(0.4);
      }
      if (panel.sound === 'final') {
        audio.playImpact(180, 0.45);
        audio.playZap(0.5);
      }
    });

    // Brief comic flash on every cut
    tl.fromTo(
      flash,
      { backgroundColor: panel.flashColor, opacity: 0.72 },
      { opacity: 0, duration: 0.22, ease: 'power2.out' }
    );

    // Camera slam + kinetic drift
    tl.fromTo(
      frameWrap,
      { scale: panel.fromScale, rotation: panel.tilt, x: 0, y: 0 },
      {
        scale: panel.toScale,
        rotation: panel.tilt * 0.35,
        duration: panel.duration,
        ease: 'power2.out',
      },
      '<'
    );

    // Micro screen-shake on hit
    tl.to(
      frameWrap,
      {
        x: '+=10',
        y: '-=8',
        duration: 0.045,
        repeat: 3,
        yoyo: true,
        ease: 'none',
      },
      '<'
    );

    // Comic callout slam-in animation
    tl.fromTo(
      sfxText,
      { opacity: 0, scale: 2.1, rotation: panel.pos.rotate - 12 },
      {
        opacity: 1,
        scale: 1,
        rotation: panel.pos.rotate,
        duration: 0.22,
        ease: 'back.out(2.2)',
      },
      '<+0.04'
    );

    tl.to(
      sfxText,
      { opacity: 0, scale: 0.9, duration: 0.14, ease: 'power1.in' },
      `>-0.14`
    );
  });

  // Final bright flash handing off to Scene 2 (Monitor Dive)
  tl.to(flash, {
    backgroundColor: '#ffffff',
    opacity: 1,
    duration: 0.16,
    ease: 'power2.in',
  });

  return {
    promise,
    kill: () => {
      tl.kill();
      videoEl.pause();
      resolveScene();
    },
  };
}
