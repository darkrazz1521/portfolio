// Lazy-loaded Guided Recruiter Auto-Tour for Kali Linux Desktop OS

const STOP_DURATION_MS = 7000;

const TOUR_STOPS = [
  {
    id: 'intro',
    counter: '1/5',
    caption: '1/5 · Meet Raj Kumar — B.Tech CSE (AI/ML & DevOps), Top 1% NPTEL',
    open: (api) => api.openApp?.('intro'),
  },
  {
    id: 'mathvision',
    counter: '2/5',
    caption: '2/5 · MathVision — Handwritten Math OCR (DenseNet + FastAPI + Live Demo)',
    open: (api) => api.openProjectCaseStudy?.('mathvision'),
  },
  {
    id: 'neural',
    counter: '3/5',
    caption: '3/5 · Neural_Map — Interactive Obsidian-Style Skill & Project Graph',
    open: (api) => api.openApp?.('neural'),
  },
  {
    id: 'promptguard',
    counter: '4/5',
    caption: '4/5 · PromptGuard — Live Adversarial Prompt-Injection & PII Shield',
    open: (api) => api.openApp?.('promptguard'),
  },
  {
    id: 'resume',
    counter: '5/5',
    caption: '5/5 · Resume & Direct Contact — Ready for AI/ML & Full-Stack Roles',
    open: (api) => api.openApp?.('resume'),
  },
];

let activeState = null;

function reducedMotionActive() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function clearStepTimer(state) {
  if (state.timerId !== null) {
    window.clearTimeout(state.timerId);
    state.timerId = null;
  }
}

function resetProgressBar(state, durationMs) {
  const fillEl = state.fillEl;
  if (!fillEl) return;
  fillEl.classList.remove('is-running', 'is-paused');
  fillEl.style.animation = 'none';
  fillEl.style.transform = reducedMotionActive() ? 'scaleX(1)' : 'scaleX(0)';
  if (!reducedMotionActive()) {
    // Force reflow so the keyframe restarts cleanly from 0%
    void fillEl.offsetWidth;
    fillEl.style.animation = '';
    fillEl.style.setProperty('--at-dur', `${durationMs}ms`);
    fillEl.classList.add('is-running');
    if (state.paused) fillEl.classList.add('is-paused');
  }
}

function scheduleNext(state, delayMs) {
  clearStepTimer(state);
  state.remainingMs = Math.max(0, delayMs);
  state.stepStartedAt = performance.now();
  if (state.paused) return;
  state.timerId = window.setTimeout(() => {
    state.timerId = null;
    if (activeState !== state || state.paused) return;
    if (state.index >= TOUR_STOPS.length - 1) {
      stopAutoTour();
      return;
    }
    goToStep(state, state.index + 1, { withTick: true });
  }, state.remainingMs);
}

function goToStep(state, nextIndex, { withTick = false } = {}) {
  const clamped = Math.max(0, Math.min(TOUR_STOPS.length - 1, nextIndex));
  state.index = clamped;
  const stop = TOUR_STOPS[clamped];

  if (withTick) state.api.playTick?.();
  stop.open(state.api);

  state.captionEl.textContent = stop.caption;
  state.prevBtn.disabled = clamped === 0;
  state.nextBtn.textContent = clamped === TOUR_STOPS.length - 1 ? 'Done' : 'Next';
  resetProgressBar(state, STOP_DURATION_MS);
  scheduleNext(state, STOP_DURATION_MS);
}

function togglePause(state) {
  if (state.paused) {
    state.paused = false;
    state.toggleBtn.textContent = 'Pause';
    state.toggleBtn.setAttribute('aria-label', 'Pause tour');
    state.fillEl.classList.remove('is-paused');
    scheduleNext(state, state.remainingMs || STOP_DURATION_MS);
  } else {
    const elapsed = Math.max(0, performance.now() - state.stepStartedAt);
    state.remainingMs = Math.max(120, state.remainingMs - elapsed);
    state.paused = true;
    clearStepTimer(state);
    state.toggleBtn.textContent = 'Resume';
    state.toggleBtn.setAttribute('aria-label', 'Resume tour');
    state.fillEl.classList.add('is-paused');
  }
  state.api.playTick?.();
}

export function stopAutoTour() {
  if (!activeState) return;
  const state = activeState;
  activeState = null;
  clearStepTimer(state);
  state.hudEl.remove();
  state.api.onStateChange?.(false);
}

export function startAutoTour(api = {}) {
  stopAutoTour();
  const workspace = api.getWorkspaceEl?.();
  if (!workspace) return;

  api.setFocusMode?.(true);

  const hudEl = document.createElement('div');
  hudEl.id = 'os-auto-tour-hud';
  hudEl.className = 'at-hud';
  hudEl.setAttribute('role', 'region');
  hudEl.setAttribute('aria-label', 'Guided Recruiter Tour');
  hudEl.innerHTML = `
    <div class="at-progress-track" aria-hidden="true">
      <div class="at-progress-fill" data-at-fill="1"></div>
    </div>
    <div class="at-row">
      <div class="at-caption" data-at-caption="1" aria-live="polite"></div>
      <div class="at-controls">
        <button type="button" class="at-btn" data-at="prev" aria-label="Previous tour stop">Prev</button>
        <button type="button" class="at-btn at-btn-primary" data-at="toggle" aria-label="Pause tour">Pause</button>
        <button type="button" class="at-btn" data-at="next" aria-label="Next tour stop">Next</button>
        <button type="button" class="at-btn at-btn-exit" data-at="exit" aria-label="Exit guided tour">Exit (Esc)</button>
      </div>
    </div>
  `;

  workspace.appendChild(hudEl);

  const state = {
    api,
    hudEl,
    fillEl: hudEl.querySelector('[data-at-fill]'),
    captionEl: hudEl.querySelector('[data-at-caption]'),
    prevBtn: hudEl.querySelector('[data-at="prev"]'),
    toggleBtn: hudEl.querySelector('[data-at="toggle"]'),
    nextBtn: hudEl.querySelector('[data-at="next"]'),
    index: 0,
    paused: false,
    timerId: null,
    stepStartedAt: 0,
    remainingMs: STOP_DURATION_MS,
  };
  activeState = state;

  hudEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-at]');
    if (!btn || activeState !== state) return;
    e.stopPropagation();
    const action = btn.dataset.at;
    if (action === 'prev') {
      if (state.index > 0) goToStep(state, state.index - 1, { withTick: true });
    } else if (action === 'next') {
      if (state.index >= TOUR_STOPS.length - 1) {
        state.api.playTick?.();
        stopAutoTour();
      } else {
        goToStep(state, state.index + 1, { withTick: true });
      }
    } else if (action === 'toggle') {
      togglePause(state);
    } else if (action === 'exit') {
      state.api.playTick?.();
      stopAutoTour();
    }
  });

  api.onStateChange?.(true);
  goToStep(state, 0, { withTick: true });
}
