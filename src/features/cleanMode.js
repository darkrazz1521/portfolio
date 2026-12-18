// Lazy-loaded Clean Recruiter Mode (Apple / Notion-style Light Portfolio)

let activeOverlay = null;
let activeApi = null;
let prevBodyOverflow = '';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function reducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function orderProjectsForRecruiters(projects) {
  const priority = [
    'mathvision',
    'sentinelnet',
    'flowforge',
    'reviewsense',
    'phantomswarm',
    'isl-voice',
    'cadence',
    'devyntra',
  ];
  const list = Array.isArray(projects) ? [...projects] : [];
  return list.sort((a, b) => {
    const ia = priority.indexOf(a.id);
    const ib = priority.indexOf(b.id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

export function closeCleanMode() {
  if (!activeOverlay) return;
  const el = activeOverlay;
  const api = activeApi;
  activeOverlay = null;
  activeApi = null;
  el.remove();
  document.body.style.overflow = prevBodyOverflow;
  api?.onStateChange?.(false);
}

export function openCleanMode(api = {}) {
  closeCleanMode();

  const {
    name = 'Raj Kumar',
    headline = 'AI/ML, Full-Stack & DevOps Engineer · B.Tech CSE, LPU',
    summary = '',
    email = '',
    phone = '',
    githubUrl = '',
    githubHandle = '',
    linkedinUrl = '',
    cvUrl = '/assets/CV.pdf',
    badges = [],
    projects = [],
    skillGroups = [],
    education = [],
    training = [],
    certifications = [],
    achievements = [],
  } = api;

  const sortedProjects = orderProjectsForRecruiters(projects);

  const badgesHTML = badges
    .map((b) => `<span class="cm-badge">${esc(b)}</span>`)
    .join('');

  const projectsHTML = sortedProjects
    .map((p) => {
      const ghHref = p.repoName ? `${githubUrl}/${encodeURIComponent(p.repoName)}` : null;
      const metricsHTML = (Array.isArray(p.metrics) ? p.metrics : [])
        .map(
          (m) =>
            `<span class="cm-metric"><strong>${esc(m.value)}</strong> ${esc(m.label)}</span>`
        )
        .join('');
      const tagsHTML = (Array.isArray(p.tags) ? p.tags : [])
        .slice(0, 7)
        .map((t) => `<span class="cm-pill">${esc(t)}</span>`)
        .join('');

      return `
        <article class="cm-card">
          <div class="cm-card-top">
            <span class="cm-card-cat">${esc(p.category)}</span>
            <span class="cm-card-date">${esc(p.date || '')}</span>
          </div>
          <h3 class="cm-card-title">${esc(p.name)}</h3>
          <p class="cm-card-desc">${esc(p.tagline || '')}</p>
          ${metricsHTML ? `<div class="cm-metrics">${metricsHTML}</div>` : ''}
          <div class="cm-pills">${tagsHTML}</div>
          <div class="cm-card-actions">
            ${
              p.liveUrl
                ? `<a class="cm-btn cm-btn-primary cm-btn-sm" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`
                : ''
            }
            ${
              ghHref
                ? `<a class="cm-btn cm-btn-ghost cm-btn-sm" href="${esc(ghHref)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
                : ''
            }
            <button type="button" class="cm-btn cm-btn-link cm-btn-sm" data-cm-case="${esc(p.id)}">Case Study in OS →</button>
          </div>
        </article>
      `;
    })
    .join('');

  const skillsHTML = skillGroups
    .map(
      (grp) => `
        <div class="cm-skill-card">
          <h3 class="cm-skill-title">${esc(grp.title)}</h3>
          <div class="cm-pills">
            ${(grp.items || []).map((item) => `<span class="cm-pill cm-pill-soft">${esc(item)}</span>`).join('')}
          </div>
        </div>
      `
    )
    .join('');

  const trainingHTML = training
    .map(
      (t) => `
        <div class="cm-tl-item">
          <div class="cm-tl-head">
            <strong>${esc(t.title)}</strong>
            <span class="cm-tl-date">${esc(t.date)}</span>
          </div>
          <div class="cm-tl-sub">${esc(t.org)}</div>
          <p class="cm-tl-body">${esc(t.detail)}</p>
        </div>
      `
    )
    .join('');

  const educationHTML = education
    .map(
      (e) => `
        <div class="cm-tl-item">
          <div class="cm-tl-head">
            <strong>${esc(e.school)}</strong>
            <span class="cm-tl-date">${esc(e.period)}</span>
          </div>
          <div class="cm-tl-sub">${esc(e.degree)} · ${esc(e.score)}</div>
          <div class="cm-tl-meta">${esc(e.location)}</div>
        </div>
      `
    )
    .join('');

  const certsHTML = certifications
    .map(
      (c) => `<li><span>${esc(c.title)}</span><span class="cm-list-date">${esc(c.date)}</span></li>`
    )
    .join('');

  const achHTML = achievements
    .map(
      (a) => `<li><span>${esc(a.text)}</span><span class="cm-list-date">${esc(a.date)}</span></li>`
    )
    .join('');

  const overlay = document.createElement('div');
  overlay.id = 'clean-recruiter-overlay';
  overlay.className = 'cm-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `${name} — Clean Recruiter Portfolio`);

  overlay.innerHTML = `
    <header class="cm-nav">
      <div class="cm-nav-inner">
        <a href="#cm-top" class="cm-brand" data-cm-jump="cm-top">${esc(name)}</a>
        <nav class="cm-nav-links" aria-label="Portfolio sections">
          <a href="#cm-projects" data-cm-jump="cm-projects">Projects</a>
          <a href="#cm-skills" data-cm-jump="cm-skills">Skills</a>
          <a href="#cm-experience" data-cm-jump="cm-experience">Experience</a>
          <a href="#cm-contact" data-cm-jump="cm-contact">Contact</a>
        </nav>
        <div class="cm-nav-actions">
          <button type="button" class="cm-btn cm-btn-os" data-cm-close="1">← Back to Kali OS</button>
          <a class="cm-btn cm-btn-primary" href="${esc(cvUrl)}" download="Raj_Kumar_CV.pdf">Download CV ↗</a>
        </div>
      </div>
    </header>

    <main class="cm-main" id="cm-top">
      <section class="cm-hero">
        <div class="cm-eyebrow">CLEAN RECRUITER MODE</div>
        <h1 class="cm-title">${esc(name)}</h1>
        <p class="cm-subtitle">${esc(headline)}</p>
        ${summary ? `<p class="cm-summary">${esc(summary)}</p>` : ''}
        <div class="cm-badges">${badgesHTML}</div>
        <div class="cm-hero-ctas">
          <a class="cm-btn cm-btn-primary cm-btn-lg" href="${esc(cvUrl)}" download="Raj_Kumar_CV.pdf">Download Resume PDF</a>
          <button type="button" class="cm-btn cm-btn-ghost cm-btn-lg" data-cm-contact="1">Send Message</button>
        </div>
      </section>

      <section class="cm-section" id="cm-projects">
        <div class="cm-section-head">
          <h2>Featured Projects</h2>
          <span>${sortedProjects.length} shipped &amp; technical builds</span>
        </div>
        <div class="cm-projects-grid">${projectsHTML}</div>
      </section>

      <section class="cm-section" id="cm-skills">
        <div class="cm-section-head">
          <h2>Core Skills</h2>
          <span>AI / ML, Full-Stack, Cloud &amp; Security</span>
        </div>
        <div class="cm-skills-grid">${skillsHTML}</div>
      </section>

      <section class="cm-section" id="cm-experience">
        <div class="cm-section-head">
          <h2>Experience &amp; Education</h2>
          <span>Verified CV.pdf snapshot</span>
        </div>
        <div class="cm-exp-grid">
          <div class="cm-panel">
            <h3 class="cm-panel-title">Training &amp; Internships</h3>
            ${trainingHTML}
          </div>
          <div class="cm-panel">
            <h3 class="cm-panel-title">Education</h3>
            ${educationHTML}
          </div>
        </div>
        <div class="cm-exp-grid cm-exp-sub">
          <div class="cm-panel">
            <h3 class="cm-panel-title">Achievements</h3>
            <ul class="cm-list">${achHTML}</ul>
          </div>
          <div class="cm-panel">
            <h3 class="cm-panel-title">Certifications</h3>
            <ul class="cm-list">${certsHTML}</ul>
          </div>
        </div>
      </section>

      <footer class="cm-footer" id="cm-contact">
        <div class="cm-footer-card">
          <div>
            <h2>Let’s build something meaningful.</h2>
            <p class="cm-footer-sub">Open to AI/ML, Full-Stack, and Cloud/DevOps roles &amp; internships.</p>
            <div class="cm-contact-links">
              <a href="mailto:${esc(email)}">${esc(email)}</a>
              ${phone ? `<span>·</span><span>${esc(phone)}</span>` : ''}
              <span>·</span>
              <a href="${esc(githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub (${esc(githubHandle)})</a>
              <span>·</span>
              <a href="${esc(linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </div>
          </div>
          <div class="cm-footer-ctas">
            <button type="button" class="cm-btn cm-btn-primary cm-btn-lg" data-cm-contact="1">Message Raj →</button>
          </div>
        </div>
        <div class="cm-footer-note">Press <strong>Esc</strong> or click <strong>← Back to Kali OS</strong> anytime to return to the interactive Linux desktop.</div>
      </footer>
    </main>
  `;

  overlay.addEventListener('click', (e) => {
    const jumpLink = e.target.closest('[data-cm-jump]');
    if (jumpLink) {
      e.preventDefault();
      const targetId = jumpLink.dataset.cmJump;
      const targetEl = overlay.querySelector(`#${targetId}`);
      targetEl?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    if (e.target.closest('[data-cm-close]')) {
      api.playTick?.();
      closeCleanMode();
      return;
    }
    const caseBtn = e.target.closest('[data-cm-case]');
    if (caseBtn) {
      const projId = caseBtn.dataset.cmCase;
      api.playTick?.();
      closeCleanMode();
      api.openCaseStudy?.(projId);
      return;
    }
    if (e.target.closest('[data-cm-contact]')) {
      api.playTick?.();
      closeCleanMode();
      if (api.openContact) {
        api.openContact();
      } else if (email) {
        window.location.href = `mailto:${email}`;
      }
    }
  });

  prevBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.body.appendChild(overlay);
  activeOverlay = overlay;
  activeApi = api;
  api.onStateChange?.(true);
  overlay.querySelector('[data-cm-close]')?.focus({ preventScroll: true });
}
