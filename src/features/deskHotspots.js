// Lazy-loaded Interactive Desk Hotspots for Kali Linux Desk View
// Mounts 3 subtle pins outside the monitor bezel (hidden in Focus Screen & mobile <= 768px)

const EMAIL_ADDRESS = 'kumarazz1521@gmail.com';

const LIGHTING_MODES = [
  { id: 'default', label: 'Studio Default', short: 'Default' },
  { id: 'cyber', label: 'Midnight Cyber', short: 'Cyber' },
  { id: 'amber', label: 'Warm Amber', short: 'Amber' },
];

let layerEl = null;
let lightingEl = null;
let pitchPopoverEl = null;
let pitchPinBtn = null;
let lofiPinBtn = null;
let lampPinBtn = null;
let currentApi = null;
let lightingIdx = 0;
let pitchOpen = false;
let copyResetTimer = null;
let lofiFadeTimer = null;
let viewportMq = null;
let onViewportChange = null;

// Web Audio Lo-Fi Ambient Pad state
let lofiCtx = null;
let lofiMasterGain = null;
let lofiNodes = [];
let lofiActive = false;

function stopLoFiSynth({ closeCtx = false } = {}) {
  if (lofiFadeTimer) {
    window.clearTimeout(lofiFadeTimer);
    lofiFadeTimer = null;
  }
  const hasActiveNodes = lofiActive || lofiMasterGain || lofiNodes.length > 0;
  if (!hasActiveNodes && !(closeCtx && lofiCtx && lofiCtx.state !== 'closed')) return;
  const master = lofiMasterGain;
  const nodes = lofiNodes;
  const ctx = lofiCtx;
  lofiMasterGain = null;
  lofiNodes = [];
  lofiActive = false;
  if (closeCtx) lofiCtx = null;

  const cleanupNodes = () => {
    nodes.forEach((n) => {
      try {
        n.stop?.();
      } catch {
        // Already stopped
      }
      try {
        n.disconnect?.();
      } catch {
        // Already disconnected
      }
    });
    try {
      master?.disconnect?.();
    } catch {
      // Already disconnected
    }
    if (closeCtx && ctx && ctx.state !== 'closed') {
      ctx.close?.().catch(() => {});
    } else if (!closeCtx && ctx && ctx.state === 'running') {
      ctx.suspend?.().catch(() => {});
    }
  };

  try {
    if (ctx && master && ctx.state !== 'closed' && !closeCtx) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      lofiFadeTimer = window.setTimeout(() => {
        lofiFadeTimer = null;
        cleanupNodes();
      }, 280);
    } else {
      cleanupNodes();
    }
  } catch {
    // Silently ignore teardown errors
  }
  syncLoFiUI();
}

function startLoFiSynth() {
  if (currentApi?.isMuted?.()) {
    syncLoFiUI();
    return false;
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!lofiCtx || lofiCtx.state === 'closed') {
      lofiCtx = new AudioCtx();
    }
    if (lofiCtx.state === 'suspended') {
      lofiCtx.resume().catch(() => {});
    }

    const now = lofiCtx.currentTime;
    const master = lofiCtx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.055, now + 0.85);

    const filter = lofiCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, now);
    filter.Q.value = 0.85;

    // Gentle filter breathing LFO
    const lfo = lofiCtx.createOscillator();
    const lfoGain = lofiCtx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, now);
    lfoGain.gain.setValueAtTime(95, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    filter.connect(master);
    master.connect(lofiCtx.destination);

    const nodes = [lfo, lfoGain, filter];

    // Warm Fmaj7 ambient pad chord
    const freqs = [87.31, 130.81, 164.81, 196.0, 220.0];
    freqs.forEach((f, idx) => {
      const osc = lofiCtx.createOscillator();
      const oscGain = lofiCtx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 2) * 4.5, now);
      oscGain.gain.value = idx === 0 ? 0.36 : 0.14;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(now);
      nodes.push(osc, oscGain);
    });

    // Soft vinyl warmth / crackle loop
    const len = lofiCtx.sampleRate * 2;
    const buffer = lofiCtx.createBuffer(1, len, lofiCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const hiss = (Math.random() * 2 - 1) * 0.25;
      const pop = Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.9 : 0;
      data[i] = hiss + pop;
    }
    const noise = lofiCtx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const noiseFilter = lofiCtx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1450, now);
    noiseFilter.Q.value = 0.7;

    const noiseGain = lofiCtx.createGain();
    noiseGain.gain.value = 0.01;

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(now);
    nodes.push(noise, noiseFilter, noiseGain);

    lofiMasterGain = master;
    lofiNodes = nodes;
    lofiActive = true;
    syncLoFiUI();
    currentApi?.onLofiToggle?.(true);
    return true;
  } catch {
    lofiActive = false;
    syncLoFiUI();
    return false;
  }
}

function syncLoFiUI() {
  if (!lofiPinBtn) return;
  const muted = Boolean(currentApi?.isMuted?.());
  lofiPinBtn.classList.toggle('is-active', lofiActive);
  const label = lofiActive ? '● Lo-Fi ON' : muted ? 'Lo-Fi (Muted)' : 'Lo-Fi Synth';
  const lblEl = lofiPinBtn.querySelector('.dh-pin-label');
  if (lblEl) lblEl.textContent = label;
  const tip = lofiActive
    ? 'Stop Lo-Fi Ambient Pad'
    : muted
      ? 'Unmute global sound to enable Lo-Fi Synth'
      : 'Play soothing Web Audio Lo-Fi Synth';
  lofiPinBtn.title = tip;
  lofiPinBtn.setAttribute('aria-pressed', String(lofiActive));
  lofiPinBtn.setAttribute('aria-label', tip);
}

function applyLightingMode() {
  const mode = LIGHTING_MODES[lightingIdx] || LIGHTING_MODES[0];
  if (lightingEl) {
    lightingEl.dataset.lighting = mode.id;
  }
  if (lampPinBtn) {
    const lblEl = lampPinBtn.querySelector('.dh-pin-label');
    if (lblEl) lblEl.textContent = `Lamp: ${mode.short}`;
    lampPinBtn.classList.toggle('is-active', mode.id !== 'default');
    const tip = `Room Lighting: ${mode.label} (click to cycle)`;
    lampPinBtn.title = tip;
    lampPinBtn.setAttribute('aria-label', tip);
  }
}

function setPitchOpen(open) {
  pitchOpen = Boolean(open);
  if (pitchPopoverEl) {
    pitchPopoverEl.classList.toggle('hidden', !pitchOpen);
  }
  if (pitchPinBtn) {
    pitchPinBtn.classList.toggle('is-active', pitchOpen);
    pitchPinBtn.setAttribute('aria-expanded', String(pitchOpen));
  }
}

export function closeHotspotPopover() {
  if (!pitchOpen) return false;
  setPitchOpen(false);
  return true;
}

export function syncMute(muted) {
  if (muted && lofiActive) {
    stopLoFiSynth();
  } else {
    syncLoFiUI();
  }
}

export function destroyDeskHotspots() {
  if (copyResetTimer) {
    window.clearTimeout(copyResetTimer);
    copyResetTimer = null;
  }
  if (viewportMq && onViewportChange) {
    viewportMq.removeEventListener?.('change', onViewportChange);
    viewportMq = null;
    onViewportChange = null;
  }
  stopLoFiSynth({ closeCtx: true });
  pitchOpen = false;
  layerEl?.remove();
  lightingEl?.remove();
  layerEl = null;
  lightingEl = null;
  pitchPopoverEl = null;
  pitchPinBtn = null;
  lofiPinBtn = null;
  lampPinBtn = null;
  currentApi = null;
}

export function initDeskHotspots(api = {}) {
  destroyDeskHotspots();
  const rootEl = api.getRootEl?.();
  if (!rootEl) return;
  currentApi = api;

  const deskStage = rootEl.querySelector('.desk-stage') || rootEl;

  // Room lighting tint overlay placed BELOW .linux-screen-viewport (z-index: 5 < 20)
  lightingEl = document.createElement('div');
  lightingEl.id = 'desk-lighting-overlay';
  lightingEl.className = 'desk-lighting-overlay';
  lightingEl.dataset.lighting = LIGHTING_MODES[lightingIdx].id;
  lightingEl.setAttribute('aria-hidden', 'true');
  deskStage.appendChild(lightingEl);

  // Pointer-events-none hotspot pin overlay pinned to outer desk margins
  layerEl = document.createElement('div');
  layerEl.id = 'desk-hotspots-layer';
  layerEl.className = 'desk-hotspots-layer';
  layerEl.setAttribute('aria-label', 'Interactive desk hotspots');
  layerEl.innerHTML = `
    <div class="dh-anchor dh-left">
      <button
        type="button"
        class="desk-hotspot-pin"
        data-dh="pitch"
        aria-expanded="false"
        aria-controls="dh-pitch-popover"
        aria-label="Open Quick Pitch sticky note"
        title="Quick Pitch — 3-bullet recruiter summary"
      >
        <span class="dh-dot" aria-hidden="true"></span>
        <span class="dh-pin-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3.5h12v9l-4 4H4z"/><path d="M12 12.5v4l4-4h-4z"/><line x1="7" y1="7.5" x2="13" y2="7.5"/><line x1="7" y1="10.5" x2="11" y2="10.5"/></svg>
        </span>
        <span class="dh-pin-label">Quick Pitch</span>
      </button>

      <aside id="dh-pitch-popover" class="dh-popover hidden" role="dialog" aria-label="Raj Kumar Quick Pitch">
        <div class="dh-pop-head">
          <span class="dh-pop-tag">STICKY NOTE // QUICK PITCH</span>
          <button type="button" class="dh-pop-close" data-dh="close-pitch" aria-label="Close Quick Pitch">×</button>
        </div>
        <h3 class="dh-pop-title">Raj Kumar</h3>
        <ul class="dh-pop-list">
          <li><strong>B.Tech CSE (AI/ML &amp; DevOps)</strong> at LPU — CGPA <strong>7.98</strong>, Oracle Data Platform certified.</li>
          <li><strong>NPTEL Top 1%</strong> among 46,098 candidates (<strong>94%</strong> score, IIT Kharagpur Cloud Computing).</li>
          <li><strong>Production AI &amp; Full-Stack builder</strong> — MathVision, SentinelNet (0.999858 AUC), FlowForge, ReviewSense.</li>
        </ul>
        <div class="dh-pop-actions">
          <button type="button" class="dh-btn" data-dh="copy-email">Copy Email</button>
          <button type="button" class="dh-btn dh-btn-primary" data-dh="open-resume">Open Resume →</button>
        </div>
      </aside>
    </div>

    <div class="dh-anchor dh-top-right">
      <button
        type="button"
        class="desk-hotspot-pin"
        data-dh="lamp"
        aria-label="Cycle room lighting overlay"
        title="Room Lighting: Studio Default (click to cycle)"
      >
        <span class="dh-dot" aria-hidden="true"></span>
        <span class="dh-pin-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3a4.5 4.5 0 0 0-2.6 8.2c.4.3.6.8.6 1.3V13h4v-.5c0-.5.2-1 .6-1.3A4.5 4.5 0 0 0 10 3z"/><line x1="8" y1="15.5" x2="12" y2="15.5"/><line x1="8.8" y1="17.5" x2="11.2" y2="17.5"/></svg>
        </span>
        <span class="dh-pin-label">Lamp: Default</span>
      </button>
    </div>

    <div class="dh-anchor dh-right">
      <button
        type="button"
        class="desk-hotspot-pin"
        data-dh="lofi"
        aria-pressed="false"
        aria-label="Play soothing Web Audio Lo-Fi Synth"
        title="Play soothing Web Audio Lo-Fi Synth"
      >
        <span class="dh-dot" aria-hidden="true"></span>
        <span class="dh-pin-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11.5v-2a6.5 6.5 0 0 1 13 0v2"/><rect x="3" y="11" width="3.2" height="5.2" rx="1.2"/><rect x="13.8" y="11" width="3.2" height="5.2" rx="1.2"/></svg>
        </span>
        <span class="dh-pin-label">Lo-Fi Synth</span>
      </button>
    </div>
  `;

  rootEl.appendChild(layerEl);

  pitchPinBtn = layerEl.querySelector('[data-dh="pitch"]');
  pitchPopoverEl = layerEl.querySelector('#dh-pitch-popover');
  lofiPinBtn = layerEl.querySelector('[data-dh="lofi"]');
  lampPinBtn = layerEl.querySelector('[data-dh="lamp"]');

  applyLightingMode();
  syncLoFiUI();

  if (window.matchMedia) {
    viewportMq = window.matchMedia('(max-width: 1120px)');
    onViewportChange = (ev) => {
      if (ev.matches) {
        setPitchOpen(false);
        if (lofiActive) stopLoFiSynth();
      }
    };
    viewportMq.addEventListener?.('change', onViewportChange);
    if (viewportMq.matches && lofiActive) stopLoFiSynth();
  }

  layerEl.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-dh]');
    if (!actionBtn) return;
    e.stopPropagation();
    const action = actionBtn.dataset.dh;

    if (action === 'pitch') {
      currentApi?.playTick?.();
      setPitchOpen(!pitchOpen);
    } else if (action === 'close-pitch') {
      currentApi?.playTick?.();
      setPitchOpen(false);
    } else if (action === 'copy-email') {
      currentApi?.playTick?.();
      navigator.clipboard?.writeText?.(EMAIL_ADDRESS).catch(() => {});
      actionBtn.textContent = 'Copied!';
      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        if (actionBtn.isConnected) actionBtn.textContent = 'Copy Email';
        copyResetTimer = null;
      }, 1500);
    } else if (action === 'open-resume') {
      currentApi?.playTick?.();
      setPitchOpen(false);
      currentApi?.openResume?.();
    } else if (action === 'lofi') {
      if (lofiActive) {
        stopLoFiSynth();
        currentApi?.playTick?.();
      } else {
        startLoFiSynth();
      }
    } else if (action === 'lamp') {
      currentApi?.playTick?.();
      lightingIdx = (lightingIdx + 1) % LIGHTING_MODES.length;
      applyLightingMode();
    }
  });
}
