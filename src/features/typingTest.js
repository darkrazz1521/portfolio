// Lazy-loaded Terminal WPM — Hacker Typing Speed Challenge (Zero Dependencies)

const BEST_STORAGE_KEY = 'raj_os_wpm_best';
const ROUND_SECONDS = 30;

const SNIPPETS = [
  {
    id: 'python',
    label: 'Python / AI',
    text: 'session = ort.InferenceSession("model_int8.onnx"); preds = session.run(None, {"x": batch}); return {"latex": decode(preds), "latency_ms": 11.4}',
  },
  {
    id: 'bash',
    label: 'Kali / Bash',
    text: 'nmap -sV -p 22,80,443,8080 raj.local | grep open; curl -sS https://api.github.com/users/darkrazz1521 | grep -E "public_repos|followers" | head -n 4',
  },
  {
    id: 'react',
    label: 'JS / React',
    text: 'const res = await fetch("/api/metrics"); const data = await res.json(); setState((prev) => ({ ...prev, auc: data.roc_auc, ready: res.ok }));',
  },
  {
    id: 'k8s',
    label: 'DevOps / K8s',
    text: 'docker build -t raj/mathvision:v2 . && kubectl set image deploy/hmer-api api=raj/mathvision:v2 && kubectl rollout status deploy/hmer-api --watch',
  },
];

let backdropEl = null;
let activeApi = null;
let snippetIdx = 0;
let timerId = null;
let startedAt = 0;
let timeLeft = ROUND_SECONDS;
let started = false;
let finished = false;
let totalCorrect = 0;
let totalTyped = 0;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readBestWpm() {
  try {
    const val = Number.parseInt(window.localStorage.getItem(BEST_STORAGE_KEY) || '0', 10);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function saveBestWpm(wpm) {
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, String(wpm));
  } catch {
    // Ignore storage access errors
  }
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function computeStats(correct, typedLen) {
  const elapsedMin = startedAt > 0 ? Math.max((performance.now() - startedAt) / 60000, 1 / 60) : 1;
  const wpm = started ? Math.round(correct / 5 / elapsedMin) : 0;
  const acc = typedLen > 0 ? Math.round((correct / typedLen) * 100) : 100;
  return { wpm: Math.min(wpm, 260), acc };
}

function renderSnippetChars(targetText, typedText) {
  let out = '';
  for (let i = 0; i < targetText.length; i++) {
    const ch = targetText[i];
    const safe = ch === ' ' ? ' ' : esc(ch);
    if (i < typedText.length) {
      const ok = typedText[i] === ch;
      out += `<span class="tt-char ${ok ? 'is-ok' : 'is-bad'}">${safe}</span>`;
    } else if (i === typedText.length && !finished) {
      out += `<span class="tt-char is-cur">${safe}</span>`;
    } else {
      out += `<span class="tt-char">${safe}</span>`;
    }
  }
  return out;
}

function updateUI() {
  if (!backdropEl) return;
  const snippet = SNIPPETS[snippetIdx];
  const inputEl = backdropEl.querySelector('[data-tt-input]');
  const codeEl = backdropEl.querySelector('[data-tt-code]');
  const timeEl = backdropEl.querySelector('[data-tt-time]');
  const wpmEl = backdropEl.querySelector('[data-tt-wpm]');
  const accEl = backdropEl.querySelector('[data-tt-acc]');
  const bestEl = backdropEl.querySelector('[data-tt-best]');

  const typed = inputEl ? inputEl.value : '';
  let correct = 0;
  for (let i = 0; i < typed.length && i < snippet.text.length; i++) {
    if (typed[i] === snippet.text[i]) correct += 1;
  }
  totalCorrect = correct;
  totalTyped = typed.length;

  const { wpm, acc } = computeStats(correct, typed.length);
  if (codeEl) codeEl.innerHTML = renderSnippetChars(snippet.text, typed);
  if (timeEl) timeEl.textContent = `${timeLeft}s`;
  if (wpmEl) wpmEl.textContent = String(wpm);
  if (accEl) accEl.textContent = `${acc}%`;
  if (bestEl) bestEl.textContent = String(readBestWpm());
}

function finishRound(reason = 'complete') {
  if (finished || !backdropEl) return;
  finished = true;
  stopTimer();

  const inputEl = backdropEl.querySelector('[data-tt-input]');
  const resultEl = backdropEl.querySelector('[data-tt-result]');
  if (inputEl) inputEl.disabled = true;

  const { wpm, acc } = computeStats(totalCorrect, totalTyped);
  const prevBest = readBestWpm();
  const isNewBest = wpm > prevBest && totalTyped > 0;
  if (isNewBest) {
    saveBestWpm(wpm);
  }

  updateUI();
  activeApi?.playTick?.();

  if (resultEl) {
    resultEl.classList.remove('hidden');
    resultEl.innerHTML = `
      <div class="tt-res-row">
        <div class="tt-res-copy">
          <span class="tt-res-tag">${reason === 'timeout' ? "TIME'S UP" : 'SNIPPET COMPLETE'}</span>
          <div class="tt-res-metrics">
            <span>Final WPM: <strong>${wpm}</strong></span>
            <span>Accuracy: <strong>${acc}%</strong></span>
            ${isNewBest ? '<span class="tt-best-badge">New Personal Best!</span>' : ''}
          </div>
        </div>
        <div class="tt-res-actions">
          <button type="button" class="tt-btn" data-tt="restart">Restart</button>
          <button type="button" class="tt-btn tt-btn-primary" data-tt="next">Next Snippet →</button>
        </div>
      </div>
    `;
  }
}

function resetRound({ focusInput = false } = {}) {
  stopTimer();
  startedAt = 0;
  timeLeft = ROUND_SECONDS;
  started = false;
  finished = false;
  totalCorrect = 0;
  totalTyped = 0;
  if (!backdropEl) return;

  const inputEl = backdropEl.querySelector('[data-tt-input]');
  const resultEl = backdropEl.querySelector('[data-tt-result]');
  if (inputEl) {
    inputEl.disabled = false;
    inputEl.value = '';
    inputEl.maxLength = SNIPPETS[snippetIdx].text.length;
  }
  if (resultEl) {
    resultEl.classList.add('hidden');
    resultEl.innerHTML = '';
  }

  backdropEl.querySelectorAll('[data-tt-cat]').forEach((b, idx) => {
    b.classList.toggle('is-active', idx === snippetIdx);
    b.setAttribute('aria-pressed', String(idx === snippetIdx));
  });

  updateUI();
  if (focusInput && inputEl) {
    inputEl.focus({ preventScroll: true });
  }
}

function startTimerIfNeeded() {
  if (started || finished) return;
  started = true;
  startedAt = performance.now();
  timerId = window.setInterval(() => {
    if (!backdropEl || finished) {
      stopTimer();
      return;
    }
    timeLeft = Math.max(0, timeLeft - 1);
    updateUI();
    if (timeLeft <= 0) {
      finishRound('timeout');
    }
  }, 1000);
}

export function closeTypingTest() {
  stopTimer();
  if (!backdropEl) return false;
  const el = backdropEl;
  backdropEl = null;
  activeApi = null;
  el.remove();
  return true;
}

export function teardownTypingTest() {
  closeTypingTest();
}

export function openTypingTest(api = {}) {
  closeTypingTest();
  activeApi = api;
  const host = api?.getWorkspaceEl?.() || api?.getRootEl?.() || document.body;
  if (!host) return;

  const catsHTML = SNIPPETS.map(
    (s, idx) =>
      `<button type="button" class="tt-cat${idx === snippetIdx ? ' is-active' : ''}" data-tt-cat="${idx}" aria-pressed="${idx === snippetIdx}">${esc(s.label)}</button>`
  ).join('');

  backdropEl = document.createElement('section');
  backdropEl.id = 'os-typing-panel';
  backdropEl.className = 'linux-win os-feat-win tt-win';
  backdropEl.tabIndex = -1;
  backdropEl.setAttribute('role', 'dialog');
  backdropEl.setAttribute('aria-label', 'Hacker Typing Speed Challenge');
  backdropEl.innerHTML = `
    <header class="linux-win-bar os-feat-bar">
      <div class="lx-win-left">
        <span class="linux-win-title">Typing_Test (WPM) — 30s Speed Run</span>
      </div>
      <div class="lx-win-controls">
        <button type="button" class="lx-ctl close" data-tt="close" aria-label="Close Typing Test">×</button>
      </div>
    </header>
    <div class="linux-win-body os-feat-body tt-body">
      <div class="tt-cats" role="group" aria-label="Snippet category">${catsHTML}</div>

      <div class="tt-stats">
        <div class="tt-stat"><span>TIME</span><strong data-tt-time="1">${ROUND_SECONDS}s</strong></div>
        <div class="tt-stat"><span>WPM</span><strong data-tt-wpm="1">0</strong></div>
        <div class="tt-stat"><span>ACCURACY</span><strong data-tt-acc="1">100%</strong></div>
        <div class="tt-stat tt-stat-best"><span>BEST WPM</span><strong data-tt-best="1">${readBestWpm()}</strong></div>
      </div>

      <div class="tt-stage" data-tt-stage="1">
        <div class="tt-code" data-tt-code="1" aria-hidden="true"></div>
        <textarea
          class="tt-input"
          data-tt-input="1"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          spellcheck="false"
          aria-label="Type the code snippet shown above"
        ></textarea>
      </div>

      <div class="tt-hint">Click the code box and start typing — timer starts automatically on your first keystroke.</div>

      <div class="tt-result hidden" data-tt-result="1" aria-live="polite"></div>

      <footer class="tt-foot">
        <button type="button" class="tt-btn" data-tt="restart">Restart</button>
        <button type="button" class="tt-btn" data-tt="next">Next Snippet →</button>
      </footer>
    </div>
  `;

  const inputEl = backdropEl.querySelector('[data-tt-input]');
  const stageEl = backdropEl.querySelector('[data-tt-stage]');

  stageEl?.addEventListener('click', () => {
    if (!finished) inputEl?.focus({ preventScroll: true });
  });

  inputEl?.addEventListener('paste', (e) => {
    e.preventDefault();
  });

  inputEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  });

  inputEl?.addEventListener('input', () => {
    if (finished) return;
    if (/[\r\n]/.test(inputEl.value)) {
      inputEl.value = inputEl.value.replace(/[\r\n]+/g, '');
    }
    if (inputEl.value.length > 0) startTimerIfNeeded();
    updateUI();
    if (inputEl.value.length >= SNIPPETS[snippetIdx].text.length) {
      finishRound('complete');
    }
  });

  backdropEl.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-tt-cat]');
    if (catBtn) {
      snippetIdx = Number.parseInt(catBtn.dataset.ttCat, 10) || 0;
      activeApi?.playTick?.();
      resetRound({ focusInput: true });
      return;
    }
    const actBtn = e.target.closest('[data-tt]');
    if (!actBtn) return;
    const action = actBtn.dataset.tt;
    if (action === 'close') {
      activeApi?.playTick?.();
      closeTypingTest();
    } else if (action === 'restart') {
      activeApi?.playTick?.();
      resetRound({ focusInput: true });
    } else if (action === 'next') {
      snippetIdx = (snippetIdx + 1) % SNIPPETS.length;
      activeApi?.playTick?.();
      resetRound({ focusInput: true });
    }
  });

  resetRound({ focusInput: false });
  host.appendChild(backdropEl);
  api.attachWindowChrome?.(backdropEl, backdropEl.querySelector('.os-feat-bar'), {
    w: 700,
    h: 430,
  });

  const winEl = backdropEl;
  window.requestAnimationFrame(() => {
    if (backdropEl === winEl && winEl.isConnected) {
      winEl.focus({ preventScroll: true });
    }
  });
}
