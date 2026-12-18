import * as THREE from 'three';
import gsap from 'gsap';

const HOLD_AFTER_WALK_MS = 1000;

export function playWalkOverlay() {
  const overlay = document.getElementById('walk-overlay');
  const canvasHost = document.getElementById('walk-canvas-wrap');
  const video = document.getElementById('walk-video');
  const outgoingText = document.getElementById('walk-text-outgoing');
  const incomingText = document.getElementById('walk-text-incoming');
  const rajBadge = document.getElementById('walk-raj-badge');

  if (!overlay || !canvasHost || !video) {
    return {
      promise: Promise.resolve(),
      dispose: () => {},
      kill: () => {},
    };
  }

  canvasHost.innerHTML = '';
  overlay.classList.remove('hidden');

  // Reset wipe positions cleanly before frame 0
  if (outgoingText) {
    outgoingText.style.clipPath = 'inset(0 0% 0 0%)';
    outgoingText.style.webkitClipPath = 'inset(0 0% 0 0%)';
  }
  if (incomingText) {
    incomingText.style.clipPath = 'inset(0 100% 0 0%)';
    incomingText.style.webkitClipPath = 'inset(0 100% 0 0%)';
  }
  gsap.set(overlay, { opacity: 0 });
  if (rajBadge) {
    gsap.set(rajBadge, { opacity: 0, x: -16, scale: 0.94 });
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    premultipliedAlpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  const videoTex = new THREE.VideoTexture(video);
  videoTex.colorSpace = THREE.SRGBColorSpace;
  videoTex.minFilter = THREE.LinearFilter;
  videoTex.magFilter = THREE.LinearFilter;
  videoTex.generateMipmaps = false;

  // Tuned broadcast chroma-key + luma-preserving despill for clean hair/jacket/white-tee edges
  const uniforms = {
    uVideo: { value: videoTex },
    uThreshold: { value: 0.072 },
    uSmoothness: { value: 0.095 },
    uDespill: { value: 0.96 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uVideo;
      uniform float uThreshold;
      uniform float uSmoothness;
      uniform float uDespill;
      varying vec2 vUv;

      void main() {
        vec3 col = texture2D(uVideo, vUv).rgb;
        float maxRB = max(col.r, col.b);
        float avgRB = (col.r + col.b) * 0.5;
        float greenness = col.g - maxRB;

        // Crisp matte extraction tuned to avoid green fringe against crimson #dc1424
        float alpha = 1.0 - smoothstep(uThreshold, uThreshold + uSmoothness, greenness);

        // Suppress residual green bounce-light on white shirt & dark hair fringes
        float spill = smoothstep(uThreshold * 0.35, uThreshold + uSmoothness * 1.15, greenness);
        float cleanG = min(col.g, mix(maxRB, avgRB, 0.18));
        col.g = mix(col.g, cleanG, spill * uDespill);

        // Gentle warm neutralization on semi-transparent edge pixels to remove dark/olive halo
        float edgeMask = (1.0 - alpha) * step(0.02, alpha);
        col = mix(col, vec3(col.r * 1.04, col.g * 0.92, col.b * 0.96), edgeMask * 0.35);

        // Remove tiny corner watermark star strictly outside the walker's standing region
        float wmDist = length((vUv - vec2(0.955, 0.08)) * vec2(1.78, 1.0));
        alpha *= smoothstep(0.048, 0.068, wmDist);

        // Soft bottom edge blend
        alpha *= smoothstep(0.0, 0.035, vUv.y);

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
      }
    `,
  });

  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(quadGeo, material);
  scene.add(quad);

  // Track exact rendered video rectangle so CSS clip-path tracks Raj's body on any viewport aspect ratio
  let viewW = window.innerWidth;
  let viewH = Math.max(window.innerHeight, 1);
  let videoDrawLeft = 0;
  let videoDrawWidth = viewW;

  function resize() {
    viewW = window.innerWidth;
    viewH = Math.max(window.innerHeight, 1);
    renderer.setSize(viewW, viewH, false);

    const videoAspect =
      video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 16 / 9;
    const winAspect = viewW / viewH;

    if (winAspect > videoAspect) {
      // Letterboxed horizontally inside ultrawide screens
      const scaleX = videoAspect / winAspect;
      quad.scale.set(scaleX, 1, 1);
      quad.position.set(0, 0, 0);
      videoDrawWidth = viewW * scaleX;
      videoDrawLeft = (viewW - videoDrawWidth) * 0.5;
    } else {
      // Anchor hero cleanly to the bottom edge on narrow/portrait screens
      const scaleY = winAspect / videoAspect;
      quad.scale.set(1, scaleY, 1);
      quad.position.set(0, -(1 - scaleY), 0);
      videoDrawWidth = viewW;
      videoDrawLeft = 0;
    }
  }

  window.addEventListener('resize', resize);
  video.addEventListener('loadedmetadata', resize);
  resize();

  let rafId = null;
  let holdTimer = null;
  let fallbackTimer = null;
  let disposed = false;
  let frozen = false;
  let resolved = false;
  let currentSeamPct = 0;

  let resolveWalk;
  const promise = new Promise((resolve) => {
    resolveWalk = resolve;
  });

  function resolveOnce() {
    if (resolved) return;
    resolved = true;
    resolveWalk();
  }

  function applyWipeAtSeam(seamPct) {
    const clamped = Math.max(0, Math.min(100, seamPct));
    if (outgoingText) {
      const outClip = `inset(0 0% 0 ${clamped.toFixed(2)}%)`;
      outgoingText.style.clipPath = outClip;
      outgoingText.style.webkitClipPath = outClip;
    }
    if (incomingText) {
      const rightInset = Math.max(0, 100 - clamped);
      const inClip = `inset(0 ${rightInset.toFixed(2)}% 0 0%)`;
      incomingText.style.clipPath = inClip;
      incomingText.style.webkitClipPath = inClip;
    }
  }

  function syncWipeFromVideo() {
    if (frozen) {
      applyWipeAtSeam(100);
      return;
    }
    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    const rawProgress = dur > 0 ? Math.max(0, Math.min(1, video.currentTime / dur)) : 0;

    // Matched to walk-start.webp (torso ~0.12) -> walk-end.webp (standing torso ~0.70)
    // Centered inside the walker's body so both outgoing/incoming edges stay tucked behind him
    const eased = rawProgress * 0.88 + rawProgress * rawProgress * (3 - 2 * rawProgress) * 0.12;
    const walkerU = 0.14 + eased * 0.6;

    const seamPx = videoDrawLeft + walkerU * videoDrawWidth;
    const targetPct = Math.max(0, Math.min(100, (seamPx / Math.max(viewW, 1)) * 100));

    // Smooth micro-jitter in video.currentTime reporting across browsers
    currentSeamPct += (targetPct - currentSeamPct) * 0.42;
    applyWipeAtSeam(currentSeamPct);
  }

  function freezeAndHold() {
    if (disposed || frozen) return;
    frozen = true;
    if (fallbackTimer) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    // Keep the final decoded standing pose frozen on the canvas while fully revealing incoming text
    video.pause();
    applyWipeAtSeam(100);

    holdTimer = window.setTimeout(() => {
      holdTimer = null;
      resolveOnce();
    }, HOLD_AFTER_WALK_MS);
  }

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    if (!frozen && video.readyState >= 2) {
      videoTex.needsUpdate = true;
    }
    syncWipeFromVideo();
    renderer.render(scene, camera);
  }

  function cleanup() {
    if (disposed) return;
    disposed = true;
    if (holdTimer) {
      window.clearTimeout(holdTimer);
      holdTimer = null;
    }
    if (fallbackTimer) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    gsap.killTweensOf(overlay);
    if (rajBadge) gsap.killTweensOf(rajBadge);
    video.pause();
    window.removeEventListener('resize', resize);
    video.removeEventListener('loadedmetadata', resize);
    video.onended = null;
    overlay.classList.add('hidden');
    gsap.set(overlay, { opacity: 1 });
    canvasHost.innerHTML = '';
    quadGeo.dispose();
    videoTex.dispose();
    material.dispose();
    renderer.dispose();
  }

  // Smooth fade-in from Scene 3's locked crimson [RAJ] KUMAR frame
  gsap.to(overlay, {
    opacity: 1,
    duration: 0.36,
    ease: 'power2.out',
  });
  if (rajBadge) {
    gsap.to(rajBadge, {
      opacity: 1,
      x: 0,
      scale: 1,
      duration: 0.55,
      delay: 0.14,
      ease: 'power3.out',
    });
  }

  video.currentTime = 0;
  video.onended = freezeAndHold;

  animate();

  // Safety guard so a stalled codec never freezes the sequence indefinitely
  fallbackTimer = window.setTimeout(() => {
    freezeAndHold();
  }, 12000);

  video.play().catch(() => {
    // Autoplay/decode fallback: reveal cleanly and continue after hold
    freezeAndHold();
  });

  return {
    promise,
    dispose: cleanup,
    kill: () => {
      cleanup();
      resolveOnce();
    },
  };
}
