// Lazy-loaded Retro CRT & High-Contrast Display Visual Modes for Kali OS

const STORAGE_KEY = 'raj_os_display_mode';

const MODES = [
  { id: 'hd', label: 'Normal HD', toast: 'Display Mode: Normal HD' },
  { id: 'crt', label: 'Retro CRT', toast: 'Display Mode: Retro CRT' },
  { id: 'contrast', label: 'High-Contrast', toast: 'Display Mode: High-Contrast' },
];

const VALID_IDS = new Set(MODES.map((m) => m.id));

let currentMode = null;
let overlayEl = null;
let toastEl = null;
let toastTimer = null;
let boundViewport = null;

function readSavedMode() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_IDS.has(saved)) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'hd';
}

function saveMode(mode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Ignore storage access restrictions
  }
}

export function getDisplayMode() {
  return currentMode || readSavedMode();
}

function ensureOverlay(viewport) {
  if (!viewport) return;
  if (overlayEl && overlayEl.parentElement === viewport) return;
  overlayEl?.remove();
  overlayEl = document.createElement('div');
  overlayEl.id = 'os-crt-overlay';
  overlayEl.className = 'os-crt-overlay';
  overlayEl.setAttribute('aria-hidden', 'true');
  viewport.appendChild(overlayEl);
}

function showToast(viewport, text) {
  if (!viewport) return;
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (!toastEl || toastEl.parentElement !== viewport) {
    toastEl?.remove();
    toastEl = document.createElement('div');
    toastEl.id = 'os-display-toast';
    toastEl.className = 'os-display-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    viewport.appendChild(toastEl);
  }
  toastEl.textContent = text;
  toastEl.classList.add('is-visible');
  toastTimer = window.setTimeout(() => {
    toastEl?.classList.remove('is-visible');
    toastTimer = null;
  }, 2000);
}

export function setDisplayMode(mode, api = {}) {
  const normalized = String(mode || '').trim().toLowerCase();
  const target = VALID_IDS.has(normalized) ? normalized : 'hd';
  const meta = MODES.find((m) => m.id === target) || MODES[0];

  currentMode = target;
  saveMode(target);

  const viewport = api.getViewportEl?.() || boundViewport;
  if (viewport) {
    boundViewport = viewport;
    if (target === 'hd') {
      delete viewport.dataset.displayMode;
      overlayEl?.remove();
      overlayEl = null;
    } else if (target === 'crt') {
      viewport.dataset.displayMode = 'crt';
      ensureOverlay(viewport);
    } else if (target === 'contrast') {
      viewport.dataset.displayMode = 'contrast';
      overlayEl?.remove();
      overlayEl = null;
    }
    if (!api.silent) {
      showToast(viewport, meta.toast);
    }
  }

  if (!api.silent) {
    api.playTick?.();
  }
  return target;
}

export function cycleDisplayMode(api = {}) {
  const active = getDisplayMode();
  const idx = MODES.findIndex((m) => m.id === active);
  const next = MODES[(idx + 1) % MODES.length];
  return setDisplayMode(next.id, api);
}

export function teardownDisplayMode() {
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  overlayEl?.remove();
  overlayEl = null;
  toastEl?.remove();
  toastEl = null;
  if (boundViewport) {
    delete boundViewport.dataset.displayMode;
    boundViewport = null;
  }
  currentMode = null;
}
