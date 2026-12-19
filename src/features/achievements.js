// Lazy-loaded Gamified Visitor Achievements System for Kali Linux OS

const STORAGE_KEY = 'raj_os_achievements';

const ACHIEVEMENT_DEFS = [
  {
    id: 'explorer',
    title: 'OS Explorer',
    hint: "Opened 3+ apps inside Raj's Kali OS",
  },
  {
    id: 'recruiter',
    title: 'Talent Scout',
    hint: 'Viewed Resume_CV.pdf or opened Clean Recruiter Mode',
  },
  {
    id: 'red_teamer',
    title: 'Red Teamer',
    hint: 'Tested an attack prompt inside PromptGuard AI Shield',
  },
  {
    id: 'graph_walker',
    title: 'Neural Navigator',
    hint: 'Explored the interactive Neural_Map skill graph',
  },
  {
    id: 'hacker',
    title: 'Terminal Native',
    hint: 'Ran a command in raj@kali Terminal or started CTF',
  },
  {
    id: 'retro_fan',
    title: 'Retro Enthusiast',
    hint: 'Switched the monitor to Retro CRT or High-Contrast mode',
  },
  {
    id: 'night_owl',
    title: 'Pulse Watcher',
    hint: 'Checked live commits in GitHub_Pulse or toggled Lo-Fi Synth',
  },
];

const VALID_IDS = new Set(ACHIEVEMENT_DEFS.map((a) => a.id));

let toastEl = null;
let toastTimer = null;
let panelBackdropEl = null;
let activeApi = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readUnlockedSet() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id) => typeof id === 'string' && VALID_IDS.has(id)));
  } catch {
    return new Set();
  }
}

function saveUnlockedSet(set) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage access errors
  }
}

export function getUnlockedCount() {
  return readUnlockedSet().size;
}

function showUnlockToast(def, count) {
  const host = document.body;
  if (!host) return;
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastEl?.remove();
  toastEl = document.createElement('div');
  toastEl.id = 'os-ach-toast';
  toastEl.className = 'ach-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.innerHTML = `<span class="ach-toast-badge">[🏆]</span><span>Achievement Unlocked: <strong>${esc(def.title)}</strong> (${count}/${ACHIEVEMENT_DEFS.length})</span>`;
  host.appendChild(toastEl);

  window.requestAnimationFrame(() => {
    toastEl?.classList.add('is-visible');
  });
  toastTimer = window.setTimeout(() => {
    toastEl?.classList.remove('is-visible');
    const el = toastEl;
    toastTimer = window.setTimeout(() => {
      if (el === toastEl) toastEl = null;
      el?.remove();
    }, 260);
  }, 3200);
}

function buildPanelInnerHTML(unlockedSet) {
  const total = ACHIEVEMENT_DEFS.length;
  const count = unlockedSet.size;
  const pct = Math.round((count / total) * 100);
  const allDone = count === total;

  const cardsHTML = ACHIEVEMENT_DEFS.map((a) => {
    const done = unlockedSet.has(a.id);
    return `
      <div class="ach-card${done ? ' is-unlocked' : ''}">
        <div class="ach-card-top">
          <span class="ach-card-icon" aria-hidden="true">${done ? '✓' : '🔒'}</span>
          <span class="ach-card-title">${esc(a.title)}</span>
        </div>
        <p class="ach-card-hint">${esc(a.hint)}</p>
      </div>
    `;
  }).join('');

  const eggHTML = allDone
    ? `
      <div class="ach-root-banner">
        <div class="ach-root-title">[ROOT ACCESS GRANTED — 100% EXPLORER]</div>
        <p class="ach-root-sub">You unlocked every hidden detail in Raj Kumar's Kali Linux portfolio.</p>
        <button type="button" class="ach-btn ach-btn-primary" data-ach="contact">Say Hi to Raj →</button>
      </div>
    `
    : '';

  return `
    <header class="linux-win-bar os-feat-bar">
      <div class="lx-win-left">
        <span class="linux-win-title">Visitor_Achievements — ${count} / ${total} Unlocked</span>
      </div>
      <div class="lx-win-controls">
        <button type="button" class="lx-ctl close" data-ach="close" aria-label="Close Achievements panel">×</button>
      </div>
    </header>
    <div class="linux-win-body os-feat-body ach-body">
      <div class="ach-kicker">VISITOR TROPHIES // RAJ-OS · ${count} / ${total} UNLOCKED</div>

      <div class="ach-progress-track" aria-label="Achievement progress">
        <div class="ach-progress-fill" style="width:${pct}%"></div>
      </div>

      ${eggHTML}

      <div class="ach-grid">${cardsHTML}</div>

      <div class="ach-footer">
        <button type="button" class="ach-btn ach-btn-danger" data-ach="reset"${count === 0 ? ' disabled' : ''}>Reset Progress</button>
        <button type="button" class="ach-btn" data-ach="close">Close (Esc)</button>
      </div>
    </div>
  `;
}

function rerenderOpenPanel(unlockedSet) {
  if (!panelBackdropEl) return;
  const activeAct = document.activeElement?.getAttribute?.('data-ach') || '';
  panelBackdropEl.innerHTML = buildPanelInnerHTML(unlockedSet);
  const nextTarget =
    (activeAct && !panelBackdropEl.querySelector(`[data-ach="${activeAct}"]`)?.disabled
      ? panelBackdropEl.querySelector(`[data-ach="${activeAct}"]`)
      : null) ||
    panelBackdropEl.querySelector('[data-ach="close"]') ||
    panelBackdropEl;
  window.requestAnimationFrame(() => nextTarget?.focus?.({ preventScroll: true }));
}

export function unlockAchievement(id, api = {}) {
  if (!VALID_IDS.has(id)) return false;
  const unlocked = readUnlockedSet();
  if (unlocked.has(id)) return false;

  unlocked.add(id);
  saveUnlockedSet(unlocked);
  const def = ACHIEVEMENT_DEFS.find((a) => a.id === id);
  const count = unlocked.size;

  api?.onUpdate?.(count, unlocked);
  api?.playTick?.();
  if (def) showUnlockToast(def, count, api);
  if (panelBackdropEl) rerenderOpenPanel(unlocked);
  return true;
}

export function closeAchievementsPanel() {
  if (!panelBackdropEl) return false;
  const el = panelBackdropEl;
  panelBackdropEl = null;
  el.remove();
  return true;
}

export function openAchievementsPanel(api = {}) {
  closeAchievementsPanel();
  activeApi = api;
  const host = api?.getWorkspaceEl?.() || api?.getRootEl?.() || document.body;
  if (!host) return;

  const unlocked = readUnlockedSet();
  panelBackdropEl = document.createElement('section');
  panelBackdropEl.id = 'os-ach-panel';
  panelBackdropEl.className = 'linux-win os-feat-win ach-win';
  panelBackdropEl.tabIndex = -1;
  panelBackdropEl.setAttribute('role', 'dialog');
  panelBackdropEl.setAttribute('aria-label', 'Visitor Achievements');
  panelBackdropEl.innerHTML = buildPanelInnerHTML(unlocked);

  panelBackdropEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ach]');
    if (!btn) return;
    const action = btn.dataset.ach;
    if (action === 'close') {
      activeApi?.playTick?.();
      closeAchievementsPanel();
    } else if (action === 'reset') {
      activeApi?.playTick?.();
      const empty = new Set();
      saveUnlockedSet(empty);
      activeApi?.onUpdate?.(0, empty);
      rerenderOpenPanel(empty);
    } else if (action === 'contact') {
      activeApi?.playTick?.();
      closeAchievementsPanel();
      activeApi?.openContact?.();
    }
  });

  host.appendChild(panelBackdropEl);
  api.attachWindowChrome?.(panelBackdropEl, panelBackdropEl.querySelector('.os-feat-bar'), {
    w: 620,
    h: 470,
  });

  const winEl = panelBackdropEl;
  window.requestAnimationFrame(() => {
    if (panelBackdropEl === winEl && winEl.isConnected) {
      winEl.focus({ preventScroll: true });
    }
  });
}

export function teardownAchievements() {
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastEl?.remove();
  toastEl = null;
  closeAchievementsPanel();
  activeApi = null;
}
