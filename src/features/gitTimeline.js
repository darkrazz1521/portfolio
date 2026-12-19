// Lazy-loaded Interactive Git-Graph Career & Learning Timeline

const BRANCHES = [
  { id: 'all', label: 'All', color: '#e2e8f0' },
  { id: 'main', label: 'main', color: '#00d2ff', lane: 0 },
  { id: 'ai-ml', label: 'ai-ml', color: '#34d399', lane: 1 },
  { id: 'devops', label: 'devops', color: '#f59e0b', lane: 2 },
  { id: 'cybersec', label: 'cybersec', color: '#f43f5e', lane: 3 },
];

const BRANCH_COLOR = Object.fromEntries(BRANCHES.map((b) => [b.id, b.color]));
const BRANCH_LANE = { main: 0, 'ai-ml': 1, devops: 2, cybersec: 3 };

// Verified milestones from Raj Kumar's CV.pdf & monitorOS.js
const COMMITS = [
  {
    hash: 'e8c15d6',
    branch: 'main',
    refs: ['HEAD -> main', 'tag: v3.0'],
    title: 'feat(portfolio): ship 3D cinematic intro & Kali Linux OS',
    date: 'Dec 2026',
    projectId: null,
    diff: [
      'Three.js 3D corridor reveal + WebGL GLSL chroma-key walk overlay',
      'Authentic Kali XFCE desktop inside /assets/monitor.webp with 10+ lazy chunks',
      'Built PromptGuard AI Shield, Neural_Map, JD_Matcher, GitHub_Pulse & PNG card exporter',
      'Code-split via Vite manualChunks so deep links skip vendor-three entirely',
    ],
  },
  {
    hash: 'f4a91d2',
    branch: 'ai-ml',
    refs: ['ai-ml'],
    title: 'feat(mathvision): DenseNet + 2D Coverage Transformer HMER IDE',
    date: 'Nov 2026',
    projectId: 'mathvision',
    diff: [
      '6.6M-param PyTorch DenseNet + 2D Coverage Transformer trained on 247.8k images',
      'Dual Dirichlet Evidential heads achieving 57.8%–67.4% ExpRate and 0.85 AUROC',
      '60 FPS Bezier canvas + Mobile QR camera sync via FastAPI & SymPy validation',
      'Uncertainty-Guided Selective Verification (USCV) cuts decoding steps by >50%',
    ],
  },
  {
    hash: 'a9f4c12',
    branch: 'devops',
    refs: ['tag: top-1%'],
    title: 'cert(nptel): Cloud Computing — IIT Kharagpur (94% / Top 1%)',
    date: 'Oct 2026',
    projectId: null,
    diff: [
      'Ranked Top 1% nationwide among 46,098 candidates with a 94% final score',
      'Issued by IIT Kharagpur via NPTEL Cloud Computing certification track',
      'Strengthened cloud architecture, virtualization, SLA & distributed deployment fundamentals',
    ],
  },
  {
    hash: 'c7b30e1',
    branch: 'devops',
    refs: ['devops'],
    title: 'cert(oracle): Oracle Data Platform 2025 Foundations Associate',
    date: 'Aug 2026',
    projectId: null,
    diff: [
      'Earned Oracle University Data Platform 2025 Certified Foundations Associate',
      'Covered cloud data architectures, relational/autonomous storage & security basics',
    ],
  },
  {
    hash: '91d8e5a',
    branch: 'main',
    refs: [],
    title: 'chore(dsa): milestone — 70+ DSA problems solved',
    date: 'Aug 2026',
    projectId: null,
    diff: [
      'Solved 70+ Data Structures & Algorithms problems across LeetCode & coding platforms',
      'Consistent practice in trees, graphs, DP, sliding window, and complexity tuning',
    ],
  },
  {
    hash: '52f0a8c',
    branch: 'ai-ml',
    refs: [],
    title: 'feat(training): AI Engineer Launchpad — LLMs & Agentic AI',
    date: 'Jul 2026',
    projectId: null,
    diff: [
      'Completed AI Engineer Launchpad training at Lovely Professional University',
      'Built an AI-powered text rewriting app practicing prompt engineering & AI API integration',
      'Explored structured LLM workflows, backend orchestration, and agentic AI concepts',
    ],
  },
  {
    hash: '3b71f94',
    branch: 'ai-ml',
    refs: [],
    title: 'feat(reviewsense): NLP review analytics & grounded RAG Q&A',
    date: 'May 2026',
    projectId: 'reviewsense',
    diff: [
      'Infosys Springboard Virtual Intern project (Apr–May 2026)',
      'Multi-stage NLP pipeline for sentiment, themes, aspect detection & feature requests',
      'Grounded RAG Q&A using embeddings, hybrid retrieval, vector search & LLM fallback',
      'Interactive Streamlit analytics dashboard with health scoring & issue prioritization',
    ],
  },
  {
    hash: 'd04c2b7',
    branch: 'cybersec',
    refs: ['cybersec', 'tag: 0.999858-auc'],
    title: 'feat(sentinelnet): AI Network IDS + SHAP + React SOC UI',
    date: 'Mar 2026',
    projectId: 'sentinelnet',
    diff: [
      'Trained RF, XGBoost, LightGBM, DNN, LSTM & autoencoder models (0.999858 binary ROC-AUC)',
      'Added SHAP explainability, risk scoring & automated alert generation',
      'Deployed real-time FastAPI inference + React SOC interface (504k+ records @ 546+ rows/s)',
    ],
  },
  {
    hash: '78e6b10',
    branch: 'devops',
    refs: [],
    title: 'feat(flowforge): NestJS, BullMQ & PostgreSQL job orchestrator',
    date: '2026',
    projectId: 'flowforge',
    diff: [
      'Fault-tolerant asynchronous workflow orchestration with modular NestJS REST API',
      'Decoupled BullMQ worker queues supporting retries and horizontal scaling',
      'Durable workflow & job state persistence backed by PostgreSQL',
    ],
  },
  {
    hash: '4c92a01',
    branch: 'main',
    refs: [],
    title: 'cert(neocolab): C++ & C Programming Certifications',
    date: 'May – Aug 2025',
    projectId: null,
    diff: [
      'C++ Programming Certification — NeoColab (Aug 2025)',
      'C Programming Certification — NeoColab (May 2025)',
      'Built strong low-level memory, pointers, OOP, and STL foundations',
    ],
  },
  {
    hash: '1f8d3a9',
    branch: 'main',
    refs: ['tag: btech-start'],
    title: 'init(lpu): B.Tech CSE (AI/ML & DevOps minor) · CGPA 7.98',
    date: 'Since Aug 2024',
    projectId: null,
    diff: [
      'Lovely Professional University, Phagwara, Punjab',
      'B.Tech in Computer Science and Engineering — CGPA: 7.98',
      'Specialized track combining AI/ML, Deep Learning, and DevOps engineering',
    ],
  },
  {
    hash: '0a3e7c5',
    branch: 'main',
    refs: ['tag: root'],
    title: 'docs(edu): DPS Sitamarhi (76.4%) & JNV Khairvi (93%)',
    date: '2020 – 2023',
    projectId: null,
    diff: [
      'Delhi Public School, Sitamarhi, Bihar — Intermediate (76.4%, Apr 2022 – Mar 2023)',
      'Jawahar Navodaya Vidyalaya, Khairvi, Bihar — Matriculation (93%, Apr 2020 – Mar 2021)',
    ],
  },
];

let backdropEl = null;
let activeApi = null;
let activeFilter = 'all';
let selectedHash = COMMITS[0].hash;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildGraphSVG(commit, index, total, activeLanes) {
  const laneX = [10, 24, 38, 52];
  const nodeLane = BRANCH_LANE[commit.branch] ?? 0;
  const nodeColor = BRANCH_COLOR[commit.branch] || '#00d2ff';
  const cx = laneX[nodeLane];
  const w = 64;
  const h = 44;
  const cy = h / 2;

  const lines = [];
  // Draw continuous background lane rails for branches present in filtered list
  for (const bId of ['main', 'ai-ml', 'devops', 'cybersec']) {
    if (!activeLanes.has(bId)) continue;
    const lx = laneX[BRANCH_LANE[bId]];
    const col = BRANCH_COLOR[bId];
    const y1 = index === 0 && bId === commit.branch ? cy : 0;
    const y2 = index === total - 1 && bId === commit.branch ? cy : h;
    lines.push(
      `<line x1="${lx}" y1="${y1}" x2="${lx}" y2="${y2}" stroke="${col}" stroke-opacity="${
        bId === commit.branch ? '0.85' : '0.24'
      }" stroke-width="${bId === commit.branch ? '2' : '1.3'}"/>`
    );
  }

  // Subtle branch-off connector from non-main branches to main rail
  if (nodeLane > 0 && activeLanes.has('main')) {
    lines.push(
      `<path d="M ${laneX[0]} ${h} C ${laneX[0]} ${cy}, ${cx} ${cy + 10}, ${cx} ${cy}" fill="none" stroke="${nodeColor}" stroke-opacity="0.35" stroke-width="1.3"/>`
    );
  }

  // Commit node dot
  lines.push(
    `<circle cx="${cx}" cy="${cy}" r="5.5" fill="#090e17" stroke="${nodeColor}" stroke-width="2.2"/>`
  );
  lines.push(`<circle cx="${cx}" cy="${cy}" r="2.2" fill="${nodeColor}"/>`);

  return `<svg class="gt-lane-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${lines.join('')}</svg>`;
}

function buildDiffPanelHTML(commit) {
  if (!commit) {
    return `<div class="gt-diff-empty">Select a commit node to inspect details.</div>`;
  }
  const color = BRANCH_COLOR[commit.branch] || '#00d2ff';
  const refsHTML = commit.refs
    .map(
      (r) =>
        `<span class="gt-ref" style="border-color:${color}88;color:${color}">${esc(r)}</span>`
    )
    .join('');
  const diffLinesHTML = commit.diff
    .map((ln) => `<div class="gt-diff-line"><span class="gt-plus">+</span><span>${esc(ln)}</span></div>`)
    .join('');

  return `
    <div class="gt-diff-meta">
      <div><span class="gt-mk">commit</span> <code class="gt-hash-full">${esc(commit.hash)}</code> ${refsHTML}</div>
      <div><span class="gt-mk">Author:</span> Raj Kumar &lt;kumarazz1521@gmail.com&gt;</div>
      <div><span class="gt-mk">Branch:</span> <span style="color:${color};font-weight:700">${esc(commit.branch)}</span></div>
      <div><span class="gt-mk">Date:</span>   ${esc(commit.date)}</div>
    </div>

    <div class="gt-diff-title">${esc(commit.title)}</div>

    <div class="gt-diff-box" role="region" aria-label="Commit diff highlights">
      <div class="gt-diff-hunk">@@ -0,0 +1,${commit.diff.length} @@ Verified highlights</div>
      ${diffLinesHTML}
    </div>

    <div class="gt-diff-actions">
      ${
        commit.projectId
          ? `<button type="button" class="gt-btn gt-btn-primary" data-gt-proj="${esc(commit.projectId)}">Inspect Project →</button>`
          : ''
      }
      <button type="button" class="gt-btn" data-gt="resume">Open Resume →</button>
    </div>
  `;
}

function renderContent() {
  if (!backdropEl) return;
  const listEl = backdropEl.querySelector('[data-gt-list]');
  const diffEl = backdropEl.querySelector('[data-gt-diff]');
  if (!listEl || !diffEl) return;

  const filtered =
    activeFilter === 'all' ? COMMITS : COMMITS.filter((c) => c.branch === activeFilter);
  const activeLanes = new Set(filtered.map((c) => c.branch));
  if (!filtered.some((c) => c.hash === selectedHash)) {
    selectedHash = filtered[0]?.hash || '';
  }

  listEl.innerHTML = filtered
    .map((c, idx) => {
      const color = BRANCH_COLOR[c.branch] || '#00d2ff';
      const isSelected = c.hash === selectedHash;
      const refsHTML = c.refs
        .slice(0, 2)
        .map(
          (r) =>
            `<span class="gt-badge" style="border-color:${color}66;color:${color}">${esc(r)}</span>`
        )
        .join('');
      return `
        <button type="button" class="gt-row${isSelected ? ' is-selected' : ''}" role="listitem" data-gt-commit="${esc(c.hash)}" aria-pressed="${isSelected}">
          ${buildGraphSVG(c, idx, filtered.length, activeLanes)}
          <span class="gt-row-body">
            <span class="gt-row-top">
              <code class="gt-hash" style="color:${color}">${esc(c.hash)}</code>
              ${refsHTML}
              <span class="gt-date">${esc(c.date)}</span>
            </span>
            <span class="gt-row-title">${esc(c.title)}</span>
          </span>
        </button>
      `;
    })
    .join('');

  const selected = filtered.find((c) => c.hash === selectedHash) || filtered[0] || null;
  diffEl.innerHTML = buildDiffPanelHTML(selected);

  backdropEl.querySelectorAll('[data-gt-branch]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.gtBranch === activeFilter);
  });
}

export function closeGitTimeline() {
  if (!backdropEl) return false;
  const el = backdropEl;
  backdropEl = null;
  activeApi = null;
  el.remove();
  return true;
}

export function teardownGitTimeline() {
  closeGitTimeline();
  activeFilter = 'all';
  selectedHash = COMMITS[0].hash;
}

export function openGitTimeline(api = {}) {
  closeGitTimeline();
  activeApi = api;
  const host = api?.getWorkspaceEl?.() || api?.getRootEl?.() || document.body;
  if (!host) return;

  const filtersHTML = BRANCHES.map(
    (b) =>
      `<button type="button" class="gt-pill${b.id === activeFilter ? ' is-active' : ''}" data-gt-branch="${esc(b.id)}" style="--gt-col:${b.color}">${esc(b.label)}</button>`
  ).join('');

  backdropEl = document.createElement('section');
  backdropEl.id = 'os-git-timeline';
  backdropEl.className = 'linux-win os-feat-win gt-win';
  backdropEl.tabIndex = -1;
  backdropEl.setAttribute('role', 'dialog');
  backdropEl.setAttribute('aria-label', 'Git-Graph Career and Learning Timeline');
  backdropEl.innerHTML = `
    <header class="linux-win-bar os-feat-bar">
      <div class="lx-win-left">
        <span class="linux-win-title">Git_Timeline — git log --graph --oneline --decorate</span>
      </div>
      <div class="lx-win-controls">
        <button type="button" class="lx-ctl close" data-gt="close" aria-label="Close Git Timeline">×</button>
      </div>
    </header>
    <div class="linux-win-body os-feat-body gt-body">
      <div class="gt-cmd">raj@kali:~/career$ git log --graph --oneline --decorate</div>
      <div class="gt-filters" role="group" aria-label="Filter timeline by branch">${filtersHTML}</div>

      <div class="gt-layout">
        <div class="gt-list" data-gt-list="1" role="list" aria-label="Commit history"></div>
        <aside class="gt-diff" data-gt-diff="1" aria-live="polite" aria-label="Selected commit details"></aside>
      </div>
    </div>
  `;

  backdropEl.addEventListener('click', (e) => {
    const filterBtn = e.target.closest('[data-gt-branch]');
    if (filterBtn) {
      activeFilter = filterBtn.dataset.gtBranch || 'all';
      activeApi?.playTick?.();
      renderContent();
      return;
    }
    const commitBtn = e.target.closest('[data-gt-commit]');
    if (commitBtn) {
      selectedHash = commitBtn.dataset.gtCommit;
      activeApi?.playTick?.();
      renderContent();
      return;
    }
    const projBtn = e.target.closest('[data-gt-proj]');
    if (projBtn) {
      const pid = projBtn.dataset.gtProj;
      const openCase = activeApi?.openCaseStudy;
      activeApi?.playTick?.();
      closeGitTimeline();
      openCase?.(pid);
      return;
    }
    const actBtn = e.target.closest('[data-gt]');
    if (!actBtn) return;
    const action = actBtn.dataset.gt;
    if (action === 'close') {
      activeApi?.playTick?.();
      closeGitTimeline();
    } else if (action === 'resume') {
      const openRes = activeApi?.openResume;
      activeApi?.playTick?.();
      closeGitTimeline();
      openRes?.();
    }
  });

  renderContent();
  host.appendChild(backdropEl);
  api.attachWindowChrome?.(backdropEl, backdropEl.querySelector('.os-feat-bar'), {
    w: 900,
    h: 540,
  });

  const winEl = backdropEl;
  window.requestAnimationFrame(() => {
    if (backdropEl === winEl && winEl.isConnected) {
      winEl.focus({ preventScroll: true });
    }
  });
}
