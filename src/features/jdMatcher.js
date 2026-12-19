// Lazy-loaded Recruiter JD-to-Raj Matcher (Client-Side Role-Fit Analyzer)

const ROLE_PRESETS = [
  {
    id: 'aiml',
    label: 'AI / ML Engineer',
    text: 'We are hiring an AI / ML Engineer skilled in Python, PyTorch, NLP, Transformers, ONNX, FastAPI, Computer Vision, and RAG pipelines to ship production inference services.',
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Developer',
    text: 'Looking for a Full-Stack Developer experienced with React, TypeScript, Node.js, Express, NestJS, PostgreSQL, MongoDB, Tailwind, and REST APIs.',
  },
  {
    id: 'devops',
    label: 'DevOps / Cloud Intern',
    text: 'Seeking a DevOps / Cloud Intern familiar with Docker, Kubernetes, CI/CD, GitHub Actions, Linux, Cloud Computing, Security, and Monitoring.',
  },
  {
    id: 'cyber',
    label: 'AI Security / Cyber',
    text: 'Hiring an AI Security / Cyber analyst with knowledge of Prompt Injection, IDS, Kali Linux, Network Security, Python, FastAPI, and Threat Detection.',
  },
];

// Canonical skill catalog with aliases & project affinity
const SKILL_CATALOG = [
  {
    id: 'python',
    label: 'Python',
    strength: 'core',
    patterns: [/\bpython\b/i, /\bpy\b/i],
    projects: ['mathvision', 'reviewsense', 'sentinelnet', 'isl-voice'],
  },
  {
    id: 'pytorch',
    label: 'PyTorch',
    strength: 'core',
    patterns: [/\bpytorch\b/i, /\btorch\b/i],
    projects: ['mathvision', 'isl-voice'],
  },
  {
    id: 'tensorflow',
    label: 'TensorFlow',
    strength: 'core',
    patterns: [/\btensorflow\b/i, /\btf\b/i, /\bkeras\b/i],
    projects: ['sentinelnet'],
  },
  {
    id: 'ml',
    label: 'Machine Learning',
    strength: 'core',
    patterns: [/\bmachine learning\b/i, /\bml\b/i, /\bdeep learning\b/i, /\bdl\b/i, /\bai\b/i, /\bxgboost\b/i, /\blightgbm\b/i, /\bscikit/i],
    projects: ['mathvision', 'sentinelnet', 'isl-voice', 'reviewsense'],
  },
  {
    id: 'nlp',
    label: 'NLP & RAG',
    strength: 'core',
    patterns: [/\bnlp\b/i, /\brag\b/i, /\bllm/i, /\bgenai\b/i, /\bgenerative ai\b/i, /\btransformers?\b/i, /\bnltk\b/i, /\bembeddings?\b/i],
    projects: ['reviewsense', 'mathvision', 'isl-voice'],
  },
  {
    id: 'cv',
    label: 'Computer Vision',
    strength: 'core',
    patterns: [/\bcomputer\s*vision\b/i, /\bopencv\b/i, /\bhmer\b/i, /\bocr\b/i, /\bmediapipe\b/i],
    projects: ['mathvision', 'isl-voice'],
  },
  {
    id: 'onnx',
    label: 'ONNX / Edge AI',
    strength: 'core',
    patterns: [/\bonnx\b/i, /\bquantiz/i, /\bedge ai\b/i, /\binference\b/i],
    projects: ['isl-voice', 'mathvision'],
  },
  {
    id: 'fastapi',
    label: 'FastAPI',
    strength: 'core',
    patterns: [/\bfastapi\b/i, /\bflask\b/i],
    projects: ['mathvision', 'sentinelnet', 'phantomswarm'],
  },
  {
    id: 'react',
    label: 'React.js',
    strength: 'core',
    patterns: [/\breact\b/i, /\breact\.js\b/i, /\bfrontend\b/i, /\bui\b/i, /\bpwa\b/i],
    projects: ['mathvision', 'sentinelnet', 'phantomswarm', 'cadence'],
  },
  {
    id: 'ts',
    label: 'TypeScript / JS',
    strength: 'core',
    patterns: [/\btypescript\b/i, /\bts\b/i, /\bjavascript\b/i, /\bjs\b/i],
    projects: ['mathvision', 'flowforge', 'cadence'],
  },
  {
    id: 'node',
    label: 'NestJS / Node.js',
    strength: 'core',
    patterns: [/\bnestjs\b/i, /\bnode\.?js\b/i, /\bnode\b/i, /\bexpress\b/i, /\bbullmq\b/i],
    projects: ['flowforge'],
  },
  {
    id: 'rest',
    label: 'REST APIs',
    strength: 'core',
    patterns: [/\brest\s*apis?\b/i, /\bapi\b/i, /\bmicroservices?\b/i, /\bbackend\b/i],
    projects: ['mathvision', 'flowforge', 'sentinelnet', 'phantomswarm'],
  },
  {
    id: 'postgres',
    label: 'PostgreSQL / SQL',
    strength: 'core',
    patterns: [/\bpostgresql\b/i, /\bpostgres\b/i, /\bsql\b/i, /\bmysql\b/i],
    projects: ['flowforge'],
  },
  {
    id: 'mongodb',
    label: 'MongoDB',
    strength: 'core',
    patterns: [/\bmongodb\b/i, /\bmongo\b/i, /\bnosql\b/i],
    projects: ['phantomswarm'],
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    strength: 'core',
    patterns: [/\btailwind\b/i, /\bcss\b/i, /\bresponsive\b/i],
    projects: ['sentinelnet', 'devyntra', 'cadence'],
  },
  {
    id: 'cloud',
    label: 'Cloud Computing (NPTEL Top 1%)',
    strength: 'core',
    patterns: [/\bcloud\b/i, /\baws\b/i, /\bazure\b/i, /\bgcp\b/i, /\bvercel\b/i, /\bnetlify\b/i, /\brender\b/i],
    projects: ['mathvision', 'phantomswarm', 'cadence', 'devyntra'],
  },
  {
    id: 'docker',
    label: 'Docker',
    strength: 'adjacent',
    patterns: [/\bdocker\b/i, /\bcontainers?\b/i],
    projects: ['flowforge', 'sentinelnet'],
  },
  {
    id: 'k8s',
    label: 'Kubernetes',
    strength: 'adjacent',
    patterns: [/\bkubernetes\b/i, /\bk8s\b/i, /\borchestration\b/i],
    projects: ['flowforge'],
  },
  {
    id: 'cicd',
    label: 'CI/CD & GitHub Actions',
    strength: 'adjacent',
    patterns: [/\bci\s*\/\s*cd\b/i, /\bcicd\b/i, /\bgithub actions\b/i, /\bgit\b/i, /\bgithub\b/i],
    projects: ['flowforge', 'mathvision', 'cadence'],
  },
  {
    id: 'linux',
    label: 'Linux / Kali OS',
    strength: 'core',
    patterns: [/\blinux\b/i, /\bkali\b/i, /\bbash\b/i, /\bshell\b/i],
    projects: ['phantomswarm', 'sentinelnet'],
  },
  {
    id: 'monitoring',
    label: 'Telemetry & Monitoring',
    strength: 'adjacent',
    patterns: [/\bmonitoring\b/i, /\bobservability\b/i, /\btelemetry\b/i, /\bprometheus\b/i, /\bgrafana\b/i],
    projects: ['phantomswarm', 'sentinelnet'],
  },
  {
    id: 'ids',
    label: 'Network IDS & Security',
    strength: 'core',
    patterns: [/\bids\b/i, /\bintrusion\b/i, /\bnetwork security\b/i, /\bcyber/i, /\bsecurity\b/i, /\bthreat detection\b/i, /\bsoc\b/i, /\bosint\b/i],
    projects: ['sentinelnet', 'phantomswarm'],
  },
  {
    id: 'injection',
    label: 'Prompt Injection Defense',
    strength: 'core',
    patterns: [/\bprompt injection\b/i, /\bjailbreak\b/i, /\bguardrails?\b/i, /\bai security\b/i, /\badversarial\b/i],
    projects: ['sentinelnet', 'phantomswarm'],
  },
  {
    id: 'shap',
    label: 'Explainable AI (SHAP)',
    strength: 'core',
    patterns: [/\bshap\b/i, /\bexplainab/i, /\buncertainty\b/i, /\bevaluat/i],
    projects: ['sentinelnet', 'mathvision'],
  },
  {
    id: 'dsa',
    label: 'DSA & C++ / Java',
    strength: 'core',
    patterns: [/\bdsa\b/i, /\balgorithms?\b/i, /\bc\+\+\b/i, /\bjava\b/i, /\bproblem[- ]solving\b/i],
    projects: ['flowforge', 'mathvision'],
  },
];

// High-signal transferable strengths shown alongside adjacent hits
const BONUS_ADJACENT = [
  'DevOps Open Minor (LPU)',
  'SHAP Explainability',
  'FastAPI Production APIs',
  'Uncertainty-Aware ML (USCV)',
  '70+ DSA Problems Solved',
];

let backdropEl = null;
let activeApi = null;
let copyTimer = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function analyzeJD(rawText, projects) {
  const text = String(rawText || '').trim();
  const matched = [];
  const adjacent = [];
  const projectScores = new Map();

  for (const p of projects) {
    projectScores.set(p.id, 0);
  }

  for (const skill of SKILL_CATALOG) {
    const hit = skill.patterns.some((rx) => rx.test(text));
    if (!hit) continue;
    if (skill.strength === 'core') {
      matched.push(skill.label);
    } else {
      adjacent.push(skill.label);
    }
    const weight = skill.strength === 'core' ? 3 : 2;
    for (const pid of skill.projects) {
      if (projectScores.has(pid)) {
        projectScores.set(pid, projectScores.get(pid) + weight);
      }
    }
  }

  // Fallback keyword overlap when JD uses non-catalog phrasing
  if (matched.length === 0 && adjacent.length === 0 && text.length > 0) {
    const words = new Set(
      text
        .toLowerCase()
        .split(/[^a-z0-9+#.]+/)
        .filter((w) => w.length >= 3)
    );
    for (const p of projects) {
      const hay = `${p.name} ${p.category} ${p.tagline} ${(p.tags || []).join(' ')}`.toLowerCase();
      for (const w of words) {
        if (hay.includes(w)) {
          projectScores.set(p.id, (projectScores.get(p.id) || 0) + 1);
        }
      }
    }
  }

  // Compute grounded Match Score %
  const totalHits = matched.length + adjacent.length;
  let score = 0;
  if (totalHits > 0) {
    const weighted = matched.length * 1.0 + adjacent.length * 0.68;
    const rawPct = Math.round((weighted / totalHits) * 78 + Math.min(18, totalHits * 2.8));
    score = Math.max(48, Math.min(97, rawPct));
  }

  // Add subtle verified transferable strengths only when there are actual JD matches
  const finalAdjacent = [...adjacent];
  if (totalHits > 0) {
    for (const bonus of BONUS_ADJACENT) {
      if (finalAdjacent.length >= 4) break;
      if (!matched.includes(bonus) && !finalAdjacent.includes(bonus)) {
        finalAdjacent.push(bonus);
      }
    }
  }

  const rankedProjects = [...projects]
    .sort((a, b) => (projectScores.get(b.id) || 0) - (projectScores.get(a.id) || 0))
    .slice(0, 3);

  const topNames = rankedProjects.slice(0, 2).map((p) => p.repoName || p.name.split(':')[0]);
  const summaryLines =
    totalHits > 0
      ? [
          `${score >= 75 ? 'Strong' : 'Partial'} alignment (${score}%) with core strengths in ${
            matched.length > 0 ? matched.slice(0, 4).join(', ') : adjacent.slice(0, 4).join(', ')
          }.`,
          `Backed by shipped builds including ${topNames.join(' & ')} (${rankedProjects[0]?.highlight || 'verified production metrics'}).`,
          `B.Tech CSE (AI/ML & DevOps minor) at LPU (CGPA 7.98) · NPTEL Cloud Computing Top 1% (94% / 46,098).`,
        ]
      : [
          `0% direct keyword match — no recognized technical skills found in the pasted description.`,
          `Try pasting a full job description or click a role preset (AI/ML, Full-Stack, DevOps, AI Security).`,
          `Raj's core strengths: Python, PyTorch, FastAPI, React.js, Docker/K8s & Cloud (LPU CGPA 7.98).`,
        ];

  return {
    score,
    matched,
    adjacent: finalAdjacent,
    rankedProjects,
    summaryLines,
    pitchText: `Why Raj Kumar fits this role:\n- ${summaryLines.join('\n- ')}`,
  };
}

function renderResultsHTML(result) {
  const matchedHTML = result.matched
    .map((s) => `<span class="jd-pill is-match">${esc(s)}</span>`)
    .join('');
  const adjHTML = result.adjacent
    .map((s) => `<span class="jd-pill is-adj">${esc(s)}</span>`)
    .join('');

  const projectsHTML = result.rankedProjects
    .map(
      (p) => `
        <article class="jd-proj-card">
          <div class="jd-proj-top">
            <span class="jd-proj-cat">${esc(p.category)}</span>
            <span class="jd-proj-date">${esc(p.date || '')}</span>
          </div>
          <h4 class="jd-proj-title">${esc(p.name)}</h4>
          <p class="jd-proj-hi">${esc(p.highlight || p.tagline || '')}</p>
          <button type="button" class="jd-btn jd-btn-sm" data-jd-case="${esc(p.id)}">Inspect Case Study →</button>
        </article>
      `
    )
    .join('');

  const scoreTone = result.score >= 82 ? 'high' : result.score >= 65 ? 'mid' : 'base';

  return `
    <div class="jd-score-card">
      <div class="jd-gauge ${scoreTone}" style="--jd-pct:${result.score}">
        <div class="jd-gauge-inner">
          <strong>${result.score}%</strong>
          <span>FIT</span>
        </div>
      </div>
      <div class="jd-score-meta">
        <div class="jd-score-head">
          <span>MATCH SCORE</span>
          <span class="jd-score-tag ${scoreTone}">${
            result.score >= 82 ? 'Strong Role Fit' : result.score >= 65 ? 'Solid Fit' : 'Adjacent Fit'
          }</span>
        </div>
        <div class="jd-bar-track" aria-hidden="true">
          <div class="jd-bar-fill ${scoreTone}" style="width:${result.score}%"></div>
        </div>
        <div class="jd-bucket">
          <span class="jd-bucket-lbl">Matched Skills</span>
          <div class="jd-pills">${matchedHTML}</div>
        </div>
        <div class="jd-bucket">
          <span class="jd-bucket-lbl">Transferable / Adjacent Strengths</span>
          <div class="jd-pills">${adjHTML}</div>
        </div>
      </div>
    </div>

    <section class="jd-section">
      <div class="jd-section-head">TOP 3 MOST RELEVANT PROJECTS</div>
      <div class="jd-proj-grid">${projectsHTML}</div>
    </section>

    <section class="jd-section jd-pitch-card">
      <div class="jd-section-head">
        <span>WHY RAJ FITS THIS ROLE</span>
      </div>
      <ul class="jd-pitch-list">
        ${result.summaryLines.map((line) => `<li>${esc(line)}</li>`).join('')}
      </ul>
      <div class="jd-pitch-actions">
        <button type="button" class="jd-btn" data-jd="copy-pitch">Copy Pitch</button>
        <button type="button" class="jd-btn" data-jd="open-resume">Open Resume</button>
        <button type="button" class="jd-btn jd-btn-primary" data-jd="contact">Contact Raj →</button>
      </div>
    </section>
  `;
}

export function closeJdMatcher() {
  if (!backdropEl) return false;
  const el = backdropEl;
  backdropEl = null;
  if (copyTimer) {
    window.clearTimeout(copyTimer);
    copyTimer = null;
  }
  el.remove();
  activeApi = null;
  return true;
}

export function teardownJdMatcher() {
  closeJdMatcher();
}

export function openJdMatcher(api = {}) {
  closeJdMatcher();
  activeApi = api;
  const host = api?.getWorkspaceEl?.() || api?.getRootEl?.() || document.body;
  const projects = Array.isArray(api?.projects) ? api.projects : [];
  if (!host) return;

  const presetsHTML = ROLE_PRESETS.map(
    (p, idx) =>
      `<button type="button" class="jd-preset${idx === 0 ? ' is-active' : ''}" data-jd-preset="${esc(p.id)}">${esc(p.label)}</button>`
  ).join('');

  backdropEl = document.createElement('section');
  backdropEl.id = 'os-jd-panel';
  backdropEl.className = 'linux-win os-feat-win jd-win';
  backdropEl.tabIndex = -1;
  backdropEl.setAttribute('role', 'dialog');
  backdropEl.setAttribute('aria-label', 'Recruiter JD-to-Raj Matcher');
  backdropEl.innerHTML = `
    <header class="linux-win-bar os-feat-bar">
      <div class="lx-win-left">
        <span class="linux-win-title">JD_Matcher — Paste a Job Description</span>
      </div>
      <div class="lx-win-controls">
        <button type="button" class="lx-ctl close" data-jd="close" aria-label="Close JD Matcher">×</button>
      </div>
    </header>
    <div class="linux-win-body os-feat-body jd-body">
      <div class="jd-kicker">RECRUITER ROLE-FIT ANALYZER // CLIENT-SIDE</div>
      <div class="jd-presets" role="group" aria-label="Role presets">${presetsHTML}</div>

      <div class="jd-input-row">
        <textarea
          class="jd-textarea"
          data-jd-input="1"
          rows="3"
          placeholder="Paste any job description or skill requirements (handles aliases like k8s, ml, js, postgres, llm/genai)..."
          aria-label="Job description text"
        >${esc(ROLE_PRESETS[0].text)}</textarea>
        <div class="jd-input-actions">
          <button type="button" class="jd-btn jd-btn-primary" data-jd="analyze">Analyze Fit →</button>
        </div>
      </div>

      <div class="jd-results" data-jd-results="1" aria-live="polite"></div>
    </div>
  `;

  const inputEl = backdropEl.querySelector('[data-jd-input]');
  const resultsEl = backdropEl.querySelector('[data-jd-results]');
  let lastPitch = '';

  function runAnalysis({ withTick = false } = {}) {
    const res = analyzeJD(inputEl.value, projects);
    lastPitch = res.pitchText;
    resultsEl.innerHTML = renderResultsHTML(res);
    if (withTick) activeApi?.playTick?.();
  }

  backdropEl.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-jd-preset]');
    if (presetBtn) {
      const preset = ROLE_PRESETS.find((p) => p.id === presetBtn.dataset.jdPreset);
      if (preset) {
        inputEl.value = preset.text;
        backdropEl.querySelectorAll('[data-jd-preset]').forEach((b) => {
          b.classList.toggle('is-active', b === presetBtn);
        });
        runAnalysis({ withTick: true });
      }
      return;
    }
    const caseBtn = e.target.closest('[data-jd-case]');
    if (caseBtn) {
      const pid = caseBtn.dataset.jdCase;
      const openCase = activeApi?.openCaseStudy;
      activeApi?.playTick?.();
      closeJdMatcher();
      openCase?.(pid);
      return;
    }
    const actionBtn = e.target.closest('[data-jd]');
    if (!actionBtn) return;
    const action = actionBtn.dataset.jd;
    if (action === 'close') {
      activeApi?.playTick?.();
      closeJdMatcher();
    } else if (action === 'analyze') {
      runAnalysis({ withTick: true });
    } else if (action === 'copy-pitch') {
      activeApi?.playTick?.();
      navigator.clipboard?.writeText?.(lastPitch).catch(() => {});
      actionBtn.textContent = '✓ Copied!';
      if (copyTimer) window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        if (actionBtn.isConnected) actionBtn.textContent = 'Copy Pitch';
        copyTimer = null;
      }, 1500);
    } else if (action === 'open-resume') {
      const openRes = activeApi?.openResume;
      activeApi?.playTick?.();
      closeJdMatcher();
      openRes?.();
    } else if (action === 'contact') {
      const openCon = activeApi?.openContact;
      activeApi?.playTick?.();
      closeJdMatcher();
      openCon?.();
    }
  });

  runAnalysis({ withTick: false });
  host.appendChild(backdropEl);
  api.attachWindowChrome?.(backdropEl, backdropEl.querySelector('.os-feat-bar'), {
    w: 790,
    h: 550,
  });

  const winEl = backdropEl;
  window.requestAnimationFrame(() => {
    if (backdropEl === winEl && winEl.isConnected) {
      winEl.focus({ preventScroll: true });
    }
  });
}
