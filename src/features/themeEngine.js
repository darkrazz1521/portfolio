// Lazy-loaded Live OS Accent & Theme Engine for Kali Linux Desktop OS

const STORAGE_KEY = 'raj_os_theme';

export const OS_THEMES = [
  {
    id: 'kali',
    label: 'Kali Cyber Cyan',
    desc: 'Default deep slate with cyan & Kali blue accents',
    swatches: ['#090f1d', '#367bf0', '#00d2ff'],
  },
  {
    id: 'matrix',
    label: 'Matrix Emerald',
    desc: 'Obsidian green surfaces with crisp emerald glow',
    swatches: ['#060d0a', '#10b981', '#34d399'],
  },
  {
    id: 'dracula',
    label: 'Dracula Purple',
    desc: 'Midnight plum surfaces with violet & pink accents',
    swatches: ['#13111c', '#a855f7', '#f472b6'],
  },
  {
    id: 'amber',
    label: 'Amber Retro',
    desc: 'Warm dark espresso with phosphor amber accents',
    swatches: ['#120e08', '#f59e0b', '#fbbf24'],
  },
  {
    id: 'sakura',
    label: 'Sakura Pearl',
    desc: 'Light frosted rose surfaces with dark ink text',
    swatches: ['#fdf4f5', '#e11d48', '#fb7185'],
  },
];

const VALID_IDS = new Set(OS_THEMES.map((t) => t.id));

let currentTheme = null;
let pickerEl = null;
let toastEl = null;
let toastTimer = null;
let activeApi = null;
let boundRoot = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readSavedTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && VALID_IDS.has(saved)) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'kali';
}

function saveTheme(themeId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, themeId);
  } catch {
    // Ignore storage access restrictions
  }
}

export function getOsTheme() {
  return currentTheme || readSavedTheme();
}

function showThemeToast(hostEl, label) {
  const host = hostEl || document.body;
  if (!host) return;
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (!toastEl || toastEl.parentElement !== host) {
    toastEl?.remove();
    toastEl = document.createElement('div');
    toastEl.id = 'os-theme-toast';
    toastEl.className = 'te-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    host.appendChild(toastEl);
  }
  toastEl.textContent = `🎨 Theme: ${label}`;
  toastEl.classList.add('is-visible');
  toastTimer = window.setTimeout(() => {
    toastEl?.classList.remove('is-visible');
    toastTimer = null;
  }, 2000);
}

function syncPickerActive() {
  if (!pickerEl) return;
  const active = getOsTheme();
  pickerEl.querySelectorAll('[data-te-theme]').forEach((btn) => {
    const isAct = btn.dataset.teTheme === active;
    btn.classList.toggle('is-active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
    const badge = btn.querySelector('.te-active-badge');
    if (badge) badge.textContent = isAct ? 'ACTIVE' : '';
  });
}

export function setOsTheme(themeId, api = {}) {
  const norm = String(themeId || '').trim().toLowerCase();
  const target = VALID_IDS.has(norm) ? norm : 'kali';
  const meta = OS_THEMES.find((t) => t.id === target) || OS_THEMES[0];

  currentTheme = target;
  saveTheme(target);

  const root = api.getRootEl?.() || boundRoot;
  if (root) {
    boundRoot = root;
    if (target === 'kali') {
      delete root.dataset.osTheme;
    } else {
      root.dataset.osTheme = target;
    }
  }

  syncPickerActive();

  if (!api.silent) {
    const toastHost = api.getWorkspaceEl?.() || root || document.body;
    showThemeToast(toastHost, meta.label);
    api.playTick?.();
  }
  return target;
}

export function cycleOsTheme(api = {}) {
  const active = getOsTheme();
  const idx = OS_THEMES.findIndex((t) => t.id === active);
  const next = OS_THEMES[(idx + 1) % OS_THEMES.length];
  return setOsTheme(next.id, api);
}

export function closeThemePicker() {
  if (!pickerEl) return false;
  const el = pickerEl;
  pickerEl = null;
  activeApi = null;
  el.remove();
  return true;
}

export function openThemePicker(api = {}) {
  closeThemePicker();
  activeApi = api;
  const host = api?.getRootEl?.() || document.body;
  if (!host) return;
  if (api?.getRootEl?.()) boundRoot = api.getRootEl();

  const active = getOsTheme();
  const cardsHTML = OS_THEMES.map((t) => {
    const isAct = t.id === active;
    const dots = t.swatches
      .map((hex) => `<span class="te-dot" style="background:${hex}"></span>`)
      .join('');
    return `
      <button type="button" class="te-card${isAct ? ' is-active' : ''}" data-te-theme="${esc(t.id)}" aria-pressed="${isAct}">
        <span class="te-card-top">
          <span class="te-swatches" aria-hidden="true">${dots}</span>
          <span class="te-active-badge">${isAct ? 'ACTIVE' : ''}</span>
        </span>
        <span class="te-card-name">${esc(t.label)}</span>
        <span class="te-card-desc">${esc(t.desc)}</span>
      </button>
    `;
  }).join('');

  pickerEl = document.createElement('div');
  pickerEl.id = 'os-theme-panel';
  pickerEl.className = 'te-backdrop';
  pickerEl.innerHTML = `
    <div class="te-modal" tabindex="-1" role="dialog" aria-modal="true" aria-label="OS Accent and Theme Engine">
      <header class="te-head">
        <div>
          <div class="te-kicker">OS ACCENT &amp; THEME ENGINE // LOCALSTORAGE</div>
          <h2 class="te-title">Switch Desktop Palette</h2>
        </div>
        <button type="button" class="te-close" data-te="close" aria-label="Close Theme Picker">×</button>
      </header>
      <div class="te-grid">${cardsHTML}</div>
      <div class="te-foot">
        <span class="te-foot-hint">Terminal: <code>theme &lt;kali|matrix|dracula|amber|sakura&gt;</code></span>
        <button type="button" class="te-btn" data-te="close">Done (Esc)</button>
      </div>
    </div>
  `;

  pickerEl.addEventListener('click', (e) => {
    if (e.target === pickerEl) {
      closeThemePicker();
      return;
    }
    const themeBtn = e.target.closest('[data-te-theme]');
    if (themeBtn) {
      setOsTheme(themeBtn.dataset.teTheme, {
        ...(activeApi || {}),
        silent: false,
      });
      return;
    }
    if (e.target.closest('[data-te="close"]')) {
      activeApi?.playTick?.();
      closeThemePicker();
    }
  });

  host.appendChild(pickerEl);

  const modalEl = pickerEl.querySelector('.te-modal');
  window.requestAnimationFrame(() => {
    if (pickerEl && modalEl?.isConnected) {
      modalEl.focus({ preventScroll: true });
    }
  });
}

export function teardownThemeEngine() {
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastEl?.remove();
  toastEl = null;
  closeThemePicker();
  if (boundRoot) {
    delete boundRoot.dataset.osTheme;
    boundRoot = null;
  }
  currentTheme = null;
}
