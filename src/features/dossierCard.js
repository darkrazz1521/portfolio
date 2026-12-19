// Lazy-loaded Downloadable Recruiter Card (PNG) — Pure HTML5 Canvas 2D API

const CARD_W = 1200;
const CARD_H = 675;

const THEMES = {
  kali: {
    id: 'kali',
    label: 'Kali Dark',
    bgTop: '#080c15',
    bgBot: '#0c1322',
    grid: 'rgba(0, 210, 255, 0.055)',
    border: 'rgba(54, 123, 240, 0.42)',
    glowA: 'rgba(0, 210, 255, 0.16)',
    glowB: 'rgba(16, 185, 129, 0.14)',
    kicker: '#00d2ff',
    title: '#f8fafc',
    subtitle: '#94a3b8',
    availBg: 'rgba(16, 185, 129, 0.16)',
    availBorder: 'rgba(52, 211, 153, 0.55)',
    availText: '#6ee7b7',
    badgeBg: 'rgba(30, 41, 59, 0.86)',
    badgeBorder: 'rgba(251, 191, 36, 0.45)',
    badgeText: '#fde68a',
    cardBg: 'rgba(13, 21, 36, 0.92)',
    cardBorder: 'rgba(56, 78, 114, 0.65)',
    cardCat: '#38bdf8',
    cardTitle: '#f8fafc',
    cardDesc: '#cbd5e1',
    cardStack: '#64748b',
    pillBg: 'rgba(15, 29, 52, 0.9)',
    pillBorder: 'rgba(0, 210, 255, 0.35)',
    pillText: '#e0f2fe',
    sectionLbl: '#64748b',
    footerBg: 'rgba(6, 10, 18, 0.88)',
    footerBorder: 'rgba(30, 41, 59, 0.95)',
    footerText: '#e2e8f0',
    footerMuted: '#64748b',
    barColors: ['#dc1424', '#367bf0', '#00d2ff', '#34d399'],
  },
  light: {
    id: 'light',
    label: 'Clean Light',
    bgTop: '#ffffff',
    bgBot: '#f8fafc',
    grid: 'rgba(15, 23, 42, 0.045)',
    border: '#cbd5e1',
    glowA: 'rgba(54, 123, 240, 0.07)',
    glowB: 'rgba(16, 185, 129, 0.07)',
    kicker: '#dc1424',
    title: '#0f172a',
    subtitle: '#475569',
    availBg: '#ecfdf5',
    availBorder: '#6ee7b7',
    availText: '#047857',
    badgeBg: '#f1f5f9',
    badgeBorder: '#cbd5e1',
    badgeText: '#0f172a',
    cardBg: '#ffffff',
    cardBorder: '#e2e8f0',
    cardCat: '#2563eb',
    cardTitle: '#0f172a',
    cardDesc: '#334155',
    cardStack: '#64748b',
    pillBg: '#f1f5f9',
    pillBorder: '#cbd5e1',
    pillText: '#0f172a',
    sectionLbl: '#64748b',
    footerBg: '#f1f5f9',
    footerBorder: '#e2e8f0',
    footerText: '#0f172a',
    footerMuted: '#64748b',
    barColors: ['#0f172a', '#2563eb', '#0ea5e9', '#10b981'],
  },
};

let backdropEl = null;
let activeApi = null;
let activeCanvas = null;
let currentTheme = 'kali';
let feedbackTimer = null;

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    let last = lines[maxLines - 1];
    while (last.length > 4 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1).trim();
    }
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

function drawPill(ctx, text, x, y, h, opts) {
  ctx.font = opts.font || '600 15px "JetBrains Mono", Consolas, monospace';
  const tw = ctx.measureText(text).width;
  const padX = opts.padX ?? 16;
  const w = tw + padX * 2;
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = opts.bg;
  ctx.fill();
  ctx.strokeStyle = opts.border;
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.fillStyle = opts.color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + padX, y + h / 2 + 0.5);
  return w;
}

function renderDossierCanvas(canvas, themeKey, data) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const t = THEMES[themeKey] || THEMES.kali;

  canvas.width = CARD_W;
  canvas.height = CARD_H;

  // Base gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bgGrad.addColorStop(0, t.bgTop);
  bgGrad.addColorStop(1, t.bgBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle architectural grid
  ctx.strokeStyle = t.grid;
  ctx.lineWidth = 1;
  for (let gx = 40; gx < CARD_W; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx + 0.5, 0);
    ctx.lineTo(gx + 0.5, CARD_H);
    ctx.stroke();
  }
  for (let gy = 40; gy < CARD_H; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy + 0.5);
    ctx.lineTo(CARD_W, gy + 0.5);
    ctx.stroke();
  }

  // Soft ambient corner glows
  const glowA = ctx.createRadialGradient(180, 110, 20, 180, 110, 420);
  glowA.addColorStop(0, t.glowA);
  glowA.addColorStop(1, 'transparent');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const glowB = ctx.createRadialGradient(1040, 540, 20, 1040, 540, 420);
  glowB.addColorStop(0, t.glowB);
  glowB.addColorStop(1, 'transparent');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Crisp outer card frame
  roundRectPath(ctx, 18, 18, CARD_W - 36, CARD_H - 36, 20);
  ctx.strokeStyle = t.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top accent gradient strip
  const topGrad = ctx.createLinearGradient(18, 0, CARD_W - 18, 0);
  t.barColors.forEach((c, idx) => topGrad.addColorStop(idx / (t.barColors.length - 1), c));
  ctx.fillStyle = topGrad;
  roundRectPath(ctx, 48, 44, 180, 5, 3);
  ctx.fill();

  // Header kicker & availability pill
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.font = '700 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = t.kicker;
  ctx.fillText('DEVELOPER DOSSIER // PORTFOLIO CARD', 48, 62);

  const availText = '● AVAILABLE FOR INTERNSHIPS / ROLES';
  ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
  const availW = ctx.measureText(availText).width + 32;
  drawPill(ctx, availText, CARD_W - 48 - availW, 56, 32, {
    bg: t.availBg,
    border: t.availBorder,
    color: t.availText,
    font: '700 13px "JetBrains Mono", Consolas, monospace',
    padX: 16,
  });

  // Main Name & Role Headline
  ctx.fillStyle = t.title;
  ctx.font = '700 54px "Space Grotesk", "Segoe UI", Arial, sans-serif';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(String(data.name || 'RAJ KUMAR').toUpperCase(), 48, 92);

  ctx.fillStyle = t.subtitle;
  ctx.font = '500 22px "Space Grotesk", "Segoe UI", Arial, sans-serif';
  ctx.fillText(data.headline || 'AI/ML, Full-Stack & DevOps Engineer · B.Tech CSE', 48, 154);

  // Verified Highlight Badges (clamped within card margins)
  let bx = 48;
  const by = 198;
  const maxRight = CARD_W - 48;
  const badgeFont = '600 14px "JetBrains Mono", Consolas, monospace';
  ctx.font = badgeFont;
  for (const badge of data.badges || []) {
    const estW = ctx.measureText(badge).width + 30;
    if (bx + estW > maxRight && bx > 48) {
      break;
    }
    bx +=
      drawPill(ctx, badge, bx, by, 34, {
        bg: t.badgeBg,
        border: t.badgeBorder,
        color: t.badgeText,
        font: badgeFont,
        padX: 15,
      }) + 12;
  }

  // Flagship Projects section
  ctx.fillStyle = t.sectionLbl;
  ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
  ctx.textBaseline = 'top';
  ctx.fillText('FLAGSHIP PROJECTS', 48, 260);

  const projList = (data.projects || []).slice(0, 3);
  const gridW = CARD_W - 96;
  const gap = 18;
  const colW = (gridW - gap * 2) / 3;
  const cardY = 286;
  const cardH = 158;

  projList.forEach((p, idx) => {
    const cx = 48 + idx * (colW + gap);
    roundRectPath(ctx, cx, cardY, colW, cardH, 14);
    ctx.fillStyle = t.cardBg;
    ctx.fill();
    ctx.strokeStyle = t.cardBorder;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = t.cardCat;
    ctx.font = '700 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(String(p.category || 'PROJECT').toUpperCase(), cx + 20, cardY + 18);

    ctx.fillStyle = t.cardTitle;
    ctx.font = '700 22px "Space Grotesk", "Segoe UI", Arial, sans-serif';
    ctx.fillText(p.title || p.name, cx + 20, cardY + 40);

    ctx.fillStyle = t.cardDesc;
    ctx.font = '500 14.5px "Space Grotesk", "Segoe UI", Arial, sans-serif';
    const lines = wrapText(ctx, p.impact, colW - 40, 2);
    lines.forEach((ln, li) => ctx.fillText(ln, cx + 20, cardY + 74 + li * 20));

    ctx.fillStyle = t.cardStack;
    ctx.font = '600 12.5px "JetBrains Mono", Consolas, monospace';
    const stackLines = wrapText(ctx, p.stack, colW - 40, 1);
    ctx.fillText(stackLines[0] || '', cx + 20, cardY + cardH - 30);
  });

  // Core Stack pills
  ctx.fillStyle = t.sectionLbl;
  ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
  ctx.textBaseline = 'top';
  ctx.fillText('CORE STACK', 48, 472);

  // Core Stack pills (wrapped cleanly & clamped to avoid overflowing CARD_W = 1200)
  let sx = 48;
  let sy = 498;
  const stackFont = '600 13.5px "JetBrains Mono", Consolas, monospace';
  ctx.font = stackFont;
  let stackRow = 0;
  for (const tech of data.stack || []) {
    const estW = ctx.measureText(tech).width + 32;
    if (sx + estW > maxRight && sx > 48) {
      if (stackRow >= 1) break;
      stackRow += 1;
      sx = 48;
      sy += 38;
    }
    sx +=
      drawPill(ctx, tech, sx, sy, 32, {
        bg: t.pillBg,
        border: t.pillBorder,
        color: t.pillText,
        font: stackFont,
        padX: 16,
      }) + 10;
  }

  // Footer contact strip
  const fy = 576;
  const fh = 60;
  roundRectPath(ctx, 48, fy, CARD_W - 96, fh, 12);
  ctx.fillStyle = t.footerBg;
  ctx.fill();
  ctx.strokeStyle = t.footerBorder;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = t.footerText;
  ctx.font = '600 15px "JetBrains Mono", Consolas, monospace';
  const footerInfo = `${data.website || 'darkrazz1521.vercel.app'}   ·   ${data.github || 'github.com/darkrazz1521'}   ·   ${data.email || 'kumarazz1521@gmail.com'}`;
  ctx.fillText(footerInfo, 70, fy + fh / 2 + 0.5);

  ctx.textAlign = 'right';
  ctx.fillStyle = t.footerMuted;
  ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('RAJ-OS // 2026', CARD_W - 70, fy + fh / 2 + 0.5);
}

function setTempFeedback(btn, text, origText) {
  if (!btn) return;
  btn.textContent = text;
  if (feedbackTimer) window.clearTimeout(feedbackTimer);
  feedbackTimer = window.setTimeout(() => {
    if (btn.isConnected) btn.textContent = origText;
    feedbackTimer = null;
  }, 1800);
}

export function closeDossierCard() {
  if (!backdropEl) return false;
  const el = backdropEl;
  backdropEl = null;
  if (feedbackTimer) {
    window.clearTimeout(feedbackTimer);
    feedbackTimer = null;
  }
  activeCanvas = null;
  activeApi = null;
  el.remove();
  return true;
}

export function teardownDossierCard() {
  closeDossierCard();
}

export function openDossierCard(api = {}) {
  closeDossierCard();
  activeApi = api;
  const host = api?.getWorkspaceEl?.() || api?.getRootEl?.() || document.body;
  if (!host) return;

  const cardData = {
    name: api.name || 'Raj Kumar',
    headline: api.headline || 'AI/ML, Full-Stack & DevOps Engineer · B.Tech CSE',
    website: api.website || 'darkrazz1521.vercel.app',
    github: api.github || 'github.com/darkrazz1521',
    email: api.email || 'kumarazz1521@gmail.com',
    badges: Array.isArray(api.badges) && api.badges.length
      ? api.badges
      : ['NPTEL Top 1% (94%)', 'Oracle Data Platform 2025', 'LPU CGPA 7.98'],
    projects: Array.isArray(api.projects) && api.projects.length
      ? api.projects
      : [
          {
            title: 'MathVision',
            category: 'AI / ML • Web IDE',
            impact: '57.8%–67.4% ExpRate · 0.85 AUROC · >50% fewer decode steps',
            stack: 'PyTorch · FastAPI · React',
          },
          {
            title: 'SentinelNet',
            category: 'Cybersecurity ML',
            impact: '0.999858 ROC-AUC · 504k+ records @ 546+ rows/s',
            stack: 'XGBoost · SHAP · FastAPI',
          },
          {
            title: 'FlowForge',
            category: 'Distributed Systems',
            impact: 'Fault-tolerant async job queues with durable job state',
            stack: 'TypeScript · NestJS · PostgreSQL',
          },
        ],
    stack: Array.isArray(api.stack) && api.stack.length
      ? api.stack
      : ['Python', 'PyTorch', 'FastAPI', 'React', 'Node.js', 'Docker', 'Kubernetes', 'PostgreSQL'],
  };

  backdropEl = document.createElement('section');
  backdropEl.id = 'os-card-panel';
  backdropEl.className = 'linux-win os-feat-win dc-win';
  backdropEl.tabIndex = -1;
  backdropEl.setAttribute('role', 'dialog');
  backdropEl.setAttribute('aria-label', 'Downloadable Recruiter Card');
  backdropEl.innerHTML = `
    <header class="linux-win-bar os-feat-bar">
      <div class="lx-win-left">
        <span class="linux-win-title">Recruiter_Card.png — 1200×675 HD Exporter</span>
      </div>
      <div class="lx-win-controls">
        <button type="button" class="lx-ctl close" data-dc="close" aria-label="Close Recruiter Card preview">×</button>
      </div>
    </header>
    <div class="linux-win-body os-feat-body dc-body">
      <div class="dc-toolbar">
        <div class="dc-themes" role="group" aria-label="Card theme">
          <button type="button" class="dc-theme-btn${currentTheme === 'kali' ? ' is-active' : ''}" data-dc-theme="kali">Kali Dark</button>
          <button type="button" class="dc-theme-btn${currentTheme === 'light' ? ' is-active' : ''}" data-dc-theme="light">Clean Light</button>
        </div>
        <div class="dc-actions">
          <button type="button" class="dc-btn" data-dc="copy">Copy Image</button>
          <button type="button" class="dc-btn dc-btn-primary" data-dc="download">⬇ Download PNG</button>
        </div>
      </div>

      <div class="dc-canvas-wrap">
        <canvas class="dc-canvas" data-dc-canvas="1" width="${CARD_W}" height="${CARD_H}" aria-label="Preview of Raj Kumar developer dossier card"></canvas>
      </div>
    </div>
  `;

  activeCanvas = backdropEl.querySelector('[data-dc-canvas]');
  renderDossierCanvas(activeCanvas, currentTheme, cardData);

  // Re-render crisply once web fonts finish loading (if available)
  document.fonts?.ready?.then?.(() => {
    if (activeCanvas && activeCanvas.isConnected) {
      renderDossierCanvas(activeCanvas, currentTheme, cardData);
    }
  });

  backdropEl.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('[data-dc-theme]');
    if (themeBtn) {
      const next = themeBtn.dataset.dcTheme;
      if (next && THEMES[next]) {
        currentTheme = next;
        backdropEl.querySelectorAll('[data-dc-theme]').forEach((b) => {
          b.classList.toggle('is-active', b === themeBtn);
        });
        renderDossierCanvas(activeCanvas, currentTheme, cardData);
        activeApi?.playTick?.();
      }
      return;
    }
    const btn = e.target.closest('[data-dc]');
    if (!btn) return;
    const action = btn.dataset.dc;
    if (action === 'close') {
      activeApi?.playTick?.();
      closeDossierCard();
    } else if (action === 'download') {
      if (!activeCanvas) return;
      activeApi?.playTick?.();
      const url = activeCanvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Raj_Kumar_Developer_Card.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTempFeedback(btn, '✓ Downloaded!', '⬇ Download PNG');
    } else if (action === 'copy') {
      activeApi?.playTick?.();
      if (activeCanvas && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        activeCanvas.toBlob((blob) => {
          if (!blob) {
            navigator.clipboard?.writeText?.(`https://${cardData.website}`).catch(() => {});
            setTempFeedback(btn, '✓ URL Copied!', 'Copy Image');
            return;
          }
          navigator.clipboard
            .write([new ClipboardItem({ 'image/png': blob })])
            .then(() => setTempFeedback(btn, '✓ Image Copied!', 'Copy Image'))
            .catch(() => {
              navigator.clipboard?.writeText?.(`https://${cardData.website}`).catch(() => {});
              setTempFeedback(btn, '✓ URL Copied!', 'Copy Image');
            });
        }, 'image/png');
      } else {
        navigator.clipboard?.writeText?.(`https://${cardData.website}`).catch(() => {});
        setTempFeedback(btn, '✓ URL Copied!', 'Copy Image');
      }
    }
  });

  host.appendChild(backdropEl);
  api.attachWindowChrome?.(backdropEl, backdropEl.querySelector('.os-feat-bar'), {
    w: 800,
    h: 535,
  });
  const winEl = backdropEl;
  window.requestAnimationFrame(() => {
    if (backdropEl === winEl && winEl.isConnected) {
      winEl.focus({ preventScroll: true });
    }
  });
}
