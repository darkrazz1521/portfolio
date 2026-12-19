// Lazy-loaded Personalized Recruiter Welcome Banner (#for/<CompanyName>)

let bannerEl = null;

function sanitizeCompanyName(raw) {
  let str = String(raw ?? '');
  try {
    str = decodeURIComponent(str);
  } catch {
    // Keep raw string if percent-encoding is malformed
  }

  // Strip script blocks, HTML tags, dangerous chars, and control characters
  str = str
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[<>"'`&/\\;(){}[\]]/g, ' ')
    .replace(/[-_+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!str) return 'Hiring Team';

  // Title-case cleanly while preserving short uppercase acronyms (IBM, AWS, AI, etc.)
  const formatted = str
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      if (word.length >= 2 && word.length <= 4 && word === word.toUpperCase() && /^[A-Z]+$/.test(word)) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');

  const capped = formatted.slice(0, 40).trim();
  return capped || 'Hiring Team';
}

export function generateInviteLink(companyRaw) {
  const cleanName = sanitizeCompanyName(companyRaw);
  const slug = cleanName
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const finalSlug = slug || 'Hiring-Team';
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://darkrazz1521.vercel.app';
  return {
    company: cleanName,
    slug: finalSlug,
    url: `${origin}/#for/${finalSlug}`,
  };
}

export function closeRecruiterWelcome() {
  if (!bannerEl) return false;
  const el = bannerEl;
  bannerEl = null;
  el.remove();
  return true;
}

export function teardownRecruiterWelcome() {
  closeRecruiterWelcome();
}

export function showRecruiterWelcome(companyRaw, api = {}) {
  closeRecruiterWelcome();
  const host = api.getWorkspaceEl?.() || document.body;
  if (!host) return null;

  const companyName = sanitizeCompanyName(companyRaw);
  // Avoid "Welcome, Google Team Team" if caller passed "Google Team"
  const headingText = /\bteam$/i.test(companyName)
    ? `👋 Welcome, ${companyName}`
    : `👋 Welcome, ${companyName} Team`;

  const card = document.createElement('aside');
  card.id = 'os-recruiter-welcome';
  card.className = 'rw-banner';
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', `Welcome banner for ${companyName}`);

  const topRow = document.createElement('div');
  topRow.className = 'rw-top';

  const copyWrap = document.createElement('div');
  copyWrap.className = 'rw-copy';

  const titleEl = document.createElement('div');
  titleEl.className = 'rw-title';
  titleEl.textContent = headingText;

  const subEl = document.createElement('div');
  subEl.className = 'rw-sub';
  subEl.textContent = 'Curated Portfolio by Raj Kumar · B.Tech CSE (AI/ML & DevOps)';

  copyWrap.append(titleEl, subEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'rw-close';
  closeBtn.setAttribute('aria-label', 'Dismiss welcome banner');
  closeBtn.textContent = '×';
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    api.playTick?.();
    closeRecruiterWelcome();
  });

  topRow.append(copyWrap, closeBtn);

  const actionsRow = document.createElement('div');
  actionsRow.className = 'rw-actions';

  const actionSpecs = [
    { label: '▶ 35s Tour', cls: 'rw-btn rw-btn-primary', run: () => api.startTour?.() },
    { label: '🎯 Match JD', cls: 'rw-btn', run: () => api.openJdMatcher?.() },
    { label: '📄 Resume PDF', cls: 'rw-btn', run: () => api.openResume?.() },
    { label: '☀ Simple View', cls: 'rw-btn', run: () => api.openCleanMode?.() },
  ];

  for (const spec of actionSpecs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = spec.cls;
    btn.textContent = spec.label;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      api.playTick?.();
      closeRecruiterWelcome();
      spec.run();
    });
    actionsRow.appendChild(btn);
  }

  card.append(topRow, actionsRow);
  host.appendChild(card);
  bannerEl = card;
  return companyName;
}
