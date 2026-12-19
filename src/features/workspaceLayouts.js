// Lazy-loaded Hyprland-Style Tiling Workspace Presets for Kali Linux OS

const GAP = 10;
const PAD = 10;

const PRESETS = [
  {
    id: 'recruiter',
    label: 'Recruiter Split',
    summary: 'CV + Projects (50% / 50%)',
    primaryApp: 'resume',
    mobileLabel: 'Resume_CV.pdf',
    compute(wsW, wsH) {
      const innerW = Math.max(440, wsW - PAD * 2 - GAP);
      const innerH = Math.max(300, wsH - PAD * 2);
      const leftW = Math.floor(innerW * 0.5);
      const rightW = innerW - leftW;
      return [
        { appId: 'resume', x: PAD, y: PAD, w: leftW, h: innerH },
        { appId: 'projects', x: PAD + leftW + GAP, y: PAD, w: rightW, h: innerH },
      ];
    },
  },
  {
    id: 'ai',
    label: 'AI Security Lab',
    summary: 'PromptGuard + Neural_Map (52% / 48%)',
    primaryApp: 'promptguard',
    mobileLabel: 'PromptGuard',
    compute(wsW, wsH) {
      const innerW = Math.max(440, wsW - PAD * 2 - GAP);
      const innerH = Math.max(300, wsH - PAD * 2);
      const leftW = Math.floor(innerW * 0.52);
      const rightW = innerW - leftW;
      return [
        { appId: 'promptguard', x: PAD, y: PAD, w: leftW, h: innerH },
        { appId: 'neural', x: PAD + leftW + GAP, y: PAD, w: rightW, h: innerH },
      ];
    },
  },
  {
    id: 'hacker',
    label: 'Hacker Deck',
    summary: 'Terminal + GitHub_Pulse + Ask_Raj_AI',
    primaryApp: 'terminal',
    mobileLabel: 'Terminal',
    compute(wsW, wsH) {
      const innerW = Math.max(440, wsW - PAD * 2 - GAP);
      const innerH = Math.max(300, wsH - PAD * 2 - GAP);
      const fullH = Math.max(300, wsH - PAD * 2);
      const leftW = Math.floor(innerW * 0.55);
      const rightW = innerW - leftW;
      const topH = Math.floor(innerH * 0.48);
      const bottomH = innerH - topH;
      return [
        { appId: 'terminal', x: PAD, y: PAD, w: leftW, h: fullH },
        { appId: 'pulse', x: PAD + leftW + GAP, y: PAD, w: rightW, h: topH },
        { appId: 'ai', x: PAD + leftW + GAP, y: PAD + topH + GAP, w: rightW, h: bottomH },
      ];
    },
  },
  {
    id: 'reset',
    label: 'Reset / Cascade',
    summary: 'Single centered Introduction.md window',
    primaryApp: 'intro',
    mobileLabel: 'Introduction.md',
    compute: null,
  },
];

let toastEl = null;
let toastTimer = null;

function showLayoutToast(workspaceEl, message) {
  const host = workspaceEl || document.body;
  if (!host) return;
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastEl?.remove();
  toastEl = document.createElement('div');
  toastEl.id = 'os-layout-toast';
  toastEl.className = 'os-layout-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.textContent = message;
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
    }, 220);
  }, 2000);
}

export function getWorkspacePresets() {
  return PRESETS.map(({ id, label, summary }) => ({ id, label, summary }));
}

export function teardownLayoutToast() {
  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastEl?.remove();
  toastEl = null;
}

export function applyWorkspaceLayout(presetId, api = {}) {
  const key = String(presetId || '').trim().toLowerCase();
  const preset = PRESETS.find((p) => p.id === key);
  if (!preset) return null;

  const isMobile = window.innerWidth <= 768;
  api.playTick?.();
  api.setFocusMode?.(true);
  api.closeAllWindows?.();

  const workspaceEl = api.getWorkspaceEl?.();

  if (isMobile) {
    api.openApp?.(preset.primaryApp);
    api.bringToFront?.(preset.primaryApp);
    showLayoutToast(workspaceEl, `Layout: ${preset.label} · Mobile: opened ${preset.mobileLabel}`);
    return preset;
  }

  if (preset.id === 'reset' || !preset.compute) {
    api.openApp?.('intro');
    api.bringToFront?.('intro');
    showLayoutToast(workspaceEl, '⊞ Layout Reset: Introduction.md');
    return preset;
  }

  // Use target fullscreen dimensions (avoids stale mid-transition Desk View sizes)
  const measured = api.getWorkspaceSize?.();
  const wsW = Math.max(
    measured?.wsW || workspaceEl?.clientWidth || window.innerWidth || 1280,
    460
  );
  const wsH = Math.max(
    measured?.wsH || workspaceEl?.clientHeight || (window.innerHeight - 30) || 690,
    320
  );

  const tiles = preset.compute(wsW, wsH);
  for (const tile of tiles) {
    api.openApp?.(tile.appId);
    api.positionWindow?.(tile.appId, {
      x: tile.x,
      y: tile.y,
      w: tile.w,
      h: tile.h,
    });
  }
  api.bringToFront?.(tiles[0].appId);

  showLayoutToast(workspaceEl, `⊞ Tiled: ${preset.label}`);
  return preset;
}
