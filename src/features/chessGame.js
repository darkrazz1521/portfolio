// Lazy-loaded Native Kali OS Chess Game (Chess_Arena)
// Pure JS, zero dependencies: full legal chess engine + alpha-beta AI (Easy / Medium / Hard) + 2-Player Local

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PIECE_GLYPHS = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};
const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const MAT_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// Piece-square tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
const PST = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 27, 27, 10, 5, 5],
    [0, 0, 0, 24, 24, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -20, -20, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 10, 15, 15, 10, 0, -30],
    [-30, 5, 15, 20, 20, 15, 5, -30],
    [-30, 0, 15, 20, 20, 15, 0, -30],
    [-30, 5, 10, 15, 15, 10, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 10, 10, 5, 0, -10],
    [-10, 5, 5, 10, 10, 5, 5, -10],
    [-10, 0, 10, 10, 10, 10, 0, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 5, 0, 0, 0, 0, 5, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20],
  ],
  r: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [5, 10, 10, 10, 10, 10, 10, 5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [0, 0, 0, 5, 5, 0, 0, 0],
  ],
  q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 5, 5, 5, 0, -10],
    [-5, 0, 5, 5, 5, 5, 0, -5],
    [0, 0, 5, 5, 5, 5, 0, -5],
    [-10, 5, 5, 5, 5, 5, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ],
  k: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20, 20, 0, 0, 0, 0, 20, 20],
    [20, 30, 10, 0, 0, 10, 30, 20],
  ],
};

function esc(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function opp(color) {
  return color === 'w' ? 'b' : 'w';
}

function createInitialState() {
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let c = 0; c < 8; c++) {
    board[0][c] = { c: 'b', t: back[c] };
    board[1][c] = { c: 'b', t: 'p' };
    board[6][c] = { c: 'w', t: 'p' };
    board[7][c] = { c: 'w', t: back[c] };
  }
  return {
    board,
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    ep: null, // { r, c }
    lastMove: null, // { fromR, fromC, toR, toC }
    captured: { w: [], b: [] }, // captured.w = pieces captured BY white
    history: [], // SAN strings
  };
}

function cloneState(s) {
  return {
    board: s.board.map((row) => row.map((p) => (p ? { c: p.c, t: p.t } : null))),
    turn: s.turn,
    castling: { ...s.castling },
    ep: s.ep ? { ...s.ep } : null,
    lastMove: s.lastMove ? { ...s.lastMove } : null,
    captured: { w: [...s.captured.w], b: [...s.captured.b] },
    history: [...s.history],
  };
}

function findKing(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.c === color && p.t === 'k') return { r, c };
    }
  }
  return null;
}

function isSquareAttacked(board, tr, tc, byColor) {
  // Pawn attacks
  const pawnDir = byColor === 'w' ? 1 : -1;
  const pr = tr + pawnDir;
  if (inBounds(pr, tc - 1)) {
    const p = board[pr][tc - 1];
    if (p && p.c === byColor && p.t === 'p') return true;
  }
  if (inBounds(pr, tc + 1)) {
    const p = board[pr][tc + 1];
    if (p && p.c === byColor && p.t === 'p') return true;
  }

  // Knight attacks
  const kD = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of kD) {
    const nr = tr + dr;
    const nc = tc + dc;
    if (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.c === byColor && p.t === 'n') return true;
    }
  }

  // King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = tr + dr;
      const nc = tc + dc;
      if (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.c === byColor && p.t === 'k') return true;
      }
    }
  }

  // Orthogonal (Rook / Queen)
  const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of ortho) {
    let nr = tr + dr;
    let nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.c === byColor && (p.t === 'r' || p.t === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Diagonal (Bishop / Queen)
  const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let nr = tr + dr;
    let nc = tc + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.c === byColor && (p.t === 'b' || p.t === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  return false;
}

function isInCheck(board, color) {
  const k = findKing(board, color);
  if (!k) return false;
  return isSquareAttacked(board, k.r, k.c, opp(color));
}

function applyMoveRaw(state, move) {
  const { board } = state;
  const piece = board[move.fromR][move.fromC];
  if (!piece) return state;
  const enemy = opp(piece.c);

  let capturedType = null;
  if (move.epCapture) {
    const capR = piece.c === 'w' ? move.toR + 1 : move.toR - 1;
    capturedType = board[capR][move.toC]?.t || 'p';
    board[capR][move.toC] = null;
  } else if (board[move.toR][move.toC]) {
    capturedType = board[move.toR][move.toC].t;
  }

  board[move.fromR][move.fromC] = null;
  board[move.toR][move.toC] = move.promo ? { c: piece.c, t: move.promo } : piece;

  // Castling rook shift
  if (move.castle === 'K') {
    const row = piece.c === 'w' ? 7 : 0;
    board[row][5] = board[row][7];
    board[row][7] = null;
  } else if (move.castle === 'Q') {
    const row = piece.c === 'w' ? 7 : 0;
    board[row][3] = board[row][0];
    board[row][0] = null;
  }

  // Update castling rights
  if (piece.t === 'k') {
    if (piece.c === 'w') {
      state.castling.wK = false;
      state.castling.wQ = false;
    } else {
      state.castling.bK = false;
      state.castling.bQ = false;
    }
  }
  if (move.fromR === 7 && move.fromC === 0) state.castling.wQ = false;
  if (move.fromR === 7 && move.fromC === 7) state.castling.wK = false;
  if (move.fromR === 0 && move.fromC === 0) state.castling.bQ = false;
  if (move.fromR === 0 && move.fromC === 7) state.castling.bK = false;
  if (move.toR === 7 && move.toC === 0) state.castling.wQ = false;
  if (move.toR === 7 && move.toC === 7) state.castling.wK = false;
  if (move.toR === 0 && move.toC === 0) state.castling.bQ = false;
  if (move.toR === 0 && move.toC === 7) state.castling.bK = false;

  // En passant target
  if (piece.t === 'p' && Math.abs(move.toR - move.fromR) === 2) {
    state.ep = { r: (move.fromR + move.toR) / 2, c: move.fromC };
  } else {
    state.ep = null;
  }

  if (capturedType) {
    state.captured[piece.c].push(capturedType);
  }
  state.lastMove = { fromR: move.fromR, fromC: move.fromC, toR: move.toR, toC: move.toC };
  state.turn = enemy;
  return state;
}

function generatePseudoMoves(state, color) {
  const { board, castling, ep } = state;
  const moves = [];
  const enemy = opp(color);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.c !== color) continue;

      if (p.t === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const promoRow = color === 'w' ? 0 : 7;

        const r1 = r + dir;
        if (inBounds(r1, c) && !board[r1][c]) {
          if (r1 === promoRow) {
            for (const pt of ['q', 'r', 'b', 'n']) {
              moves.push({ fromR: r, fromC: c, toR: r1, toC: c, promo: pt });
            }
          } else {
            moves.push({ fromR: r, fromC: c, toR: r1, toC: c });
            const r2 = r + dir * 2;
            if (r === startRow && inBounds(r2, c) && !board[r2][c]) {
              moves.push({ fromR: r, fromC: c, toR: r2, toC: c });
            }
          }
        }
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (!inBounds(r1, nc)) continue;
          const target = board[r1][nc];
          if (target && target.c === enemy) {
            if (r1 === promoRow) {
              for (const pt of ['q', 'r', 'b', 'n']) {
                moves.push({
                  fromR: r, fromC: c, toR: r1, toC: nc, promo: pt, capture: target.t,
                });
              }
            } else {
              moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, capture: target.t });
            }
          } else if (ep && ep.r === r1 && ep.c === nc) {
            moves.push({ fromR: r, fromC: c, toR: r1, toC: nc, epCapture: true, capture: 'p' });
          }
        }
      } else if (p.t === 'n') {
        const d = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1],
        ];
        for (const [dr, dc] of d) {
          const nr = r + dr;
          const nc = c + dc;
          if (!inBounds(nr, nc)) continue;
          const target = board[nr][nc];
          if (!target || target.c === enemy) {
            moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, capture: target?.t || null });
          }
        }
      } else if (p.t === 'b' || p.t === 'r' || p.t === 'q') {
        const dirs = [];
        if (p.t === 'b' || p.t === 'q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        if (p.t === 'r' || p.t === 'q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            const target = board[nr][nc];
            if (!target) {
              moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
            } else {
              if (target.c === enemy) {
                moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, capture: target.t });
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (p.t === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (!inBounds(nr, nc)) continue;
            const target = board[nr][nc];
            if (!target || target.c === enemy) {
              moves.push({ fromR: r, fromC: c, toR: nr, toC: nc, capture: target?.t || null });
            }
          }
        }
        // Castling
        const row = color === 'w' ? 7 : 0;
        if (r === row && c === 4 && !isSquareAttacked(board, row, 4, enemy)) {
          const canK = color === 'w' ? castling.wK : castling.bK;
          const canQ = color === 'w' ? castling.wQ : castling.bQ;
          if (
            canK &&
            board[row][7]?.c === color &&
            board[row][7]?.t === 'r' &&
            !board[row][5] &&
            !board[row][6] &&
            !isSquareAttacked(board, row, 5, enemy) &&
            !isSquareAttacked(board, row, 6, enemy)
          ) {
            moves.push({ fromR: row, fromC: 4, toR: row, toC: 6, castle: 'K' });
          }
          if (
            canQ &&
            board[row][0]?.c === color &&
            board[row][0]?.t === 'r' &&
            !board[row][1] &&
            !board[row][2] &&
            !board[row][3] &&
            !isSquareAttacked(board, row, 3, enemy) &&
            !isSquareAttacked(board, row, 2, enemy)
          ) {
            moves.push({ fromR: row, fromC: 4, toR: row, toC: 2, castle: 'Q' });
          }
        }
      }
    }
  }
  return moves;
}

function cloneBoardOnly(board) {
  return board.map((row) => row.map((p) => (p ? { c: p.c, t: p.t } : null)));
}

function generateLegalMoves(state, color = state.turn) {
  const pseudo = generatePseudoMoves(state, color);
  const legal = [];
  for (const m of pseudo) {
    const tmp = {
      board: cloneBoardOnly(state.board),
      turn: color,
      castling: { ...state.castling },
      ep: state.ep ? { ...state.ep } : null,
      captured: { w: [], b: [] },
      lastMove: null,
      history: [],
    };
    applyMoveRaw(tmp, m);
    if (!isInCheck(tmp.board, color)) {
      legal.push(m);
    }
  }
  return legal;
}

function isInsufficientMaterial(board) {
  const pieces = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.t !== 'k') pieces.push(p.t);
    }
  }
  if (pieces.length === 0) return true;
  if (pieces.length === 1 && (pieces[0] === 'n' || pieces[0] === 'b')) return true;
  return false;
}

function formatSAN(prevState, move, nextState) {
  if (move.castle === 'K') return 'O-O';
  if (move.castle === 'Q') return 'O-O-O';
  const piece = prevState.board[move.fromR][move.fromC];
  const dest = `${FILES[move.toC]}${8 - move.toR}`;
  const isCap = Boolean(move.capture || move.epCapture);
  let san = '';
  if (piece.t === 'p') {
    san = isCap ? `${FILES[move.fromC]}x${dest}` : dest;
  } else {
    san = `${piece.t.toUpperCase()}${isCap ? 'x' : ''}${dest}`;
  }
  if (move.promo) san += `=${move.promo.toUpperCase()}`;

  const enemyLegal = generateLegalMoves(nextState, nextState.turn);
  const enemyCheck = isInCheck(nextState.board, nextState.turn);
  if (enemyCheck && enemyLegal.length === 0) san += '#';
  else if (enemyCheck) san += '+';
  return san;
}

function evaluateBoard(board) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const pstRow = p.c === 'w' ? r : 7 - r;
      const val = PIECE_VALUES[p.t] + (PST[p.t]?.[pstRow]?.[c] || 0);
      score += p.c === 'w' ? val : -val;
    }
  }
  return score;
}

function scoreMoveOrder(move) {
  let score = 0;
  if (move.capture) score += 1000 + (PIECE_VALUES[move.capture] || 0);
  if (move.promo === 'q') score += 900;
  else if (move.promo) score += 300;
  if (move.castle) score += 120;
  return score;
}

function minimax(state, depth, alpha, beta, maximizing) {
  const legal = generateLegalMoves(state, state.turn);
  if (legal.length === 0) {
    if (isInCheck(state.board, state.turn)) {
      // Prefer faster mates
      return maximizing ? -90000 - depth * 100 : 90000 + depth * 100;
    }
    return 0;
  }
  if (depth <= 0) {
    return evaluateBoard(state.board);
  }

  legal.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

  if (maximizing) {
    let best = -Infinity;
    for (const m of legal) {
      const next = cloneState(state);
      applyMoveRaw(next, m);
      const val = minimax(next, depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of legal) {
      const next = cloneState(state);
      applyMoveRaw(next, m);
      const val = minimax(next, depth - 1, alpha, beta, true);
      if (val < best) best = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function chooseAiMove(state, difficulty) {
  const legal = generateLegalMoves(state, state.turn);
  if (legal.length === 0) return null;

  const maximizing = state.turn === 'w';
  const depth = difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1;
  const jitter = difficulty === 'easy' ? 95 : difficulty === 'medium' ? 12 : 4;

  // Keep Hard responsive in very wide positions
  const effectiveDepth = depth === 3 && legal.length > 42 ? 2 : depth;
  legal.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

  let bestMove = legal[0];
  let bestVal = maximizing ? -Infinity : Infinity;

  for (const m of legal) {
    // Avoid under-promotions for AI unless forced
    if (m.promo && m.promo !== 'q' && difficulty !== 'easy') continue;
    const next = cloneState(state);
    applyMoveRaw(next, m);
    const val =
      minimax(next, effectiveDepth - 1, -Infinity, Infinity, !maximizing) +
      (Math.random() * 2 - 1) * jitter;
    if (maximizing ? val > bestVal : val < bestVal) {
      bestVal = val;
      bestMove = m;
    }
  }
  return bestMove;
}

// ===== Module UI State =====
let winEl = null;
let activeApi = null;
let state = createInitialState();
let undoStack = [];
let gameMode = 'ai'; // 'ai' | 'pvp'
let difficulty = 'medium'; // 'easy' | 'medium' | 'hard'
let humanColor = 'w';
let flipped = false;
let selectedSq = null; // { r, c }
let pendingPromo = null; // { fromR, fromC, toR, toC, options }
let aiThinking = false;
let aiTimer = null;
let seqToken = 0;

function clearAiTimer() {
  if (aiTimer) {
    window.clearTimeout(aiTimer);
    aiTimer = null;
  }
  aiThinking = false;
}

function getGameStatus() {
  const legal = generateLegalMoves(state, state.turn);
  const check = isInCheck(state.board, state.turn);
  if (legal.length === 0) {
    if (check) {
      return {
        over: true,
        kind: 'checkmate',
        winner: opp(state.turn),
        text: `Checkmate — ${opp(state.turn) === 'w' ? 'White' : 'Black'} wins!`,
        legal,
        check,
      };
    }
    return { over: true, kind: 'stalemate', text: 'Stalemate — Draw!', legal, check: false };
  }
  if (isInsufficientMaterial(state.board)) {
    return { over: true, kind: 'draw', text: 'Draw — Insufficient material', legal, check: false };
  }
  const turnLbl = state.turn === 'w' ? 'White' : 'Black';
  if (aiThinking) {
    return { over: false, kind: 'thinking', text: '🤖 AI thinking...', legal, check };
  }
  return {
    over: false,
    kind: check ? 'check' : 'active',
    text: check ? `Check! ${turnLbl} to move` : `${turnLbl} to move`,
    legal,
    check,
  };
}

function computeMaterialDiff() {
  let wMat = 0;
  let bMat = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (!p) continue;
      if (p.c === 'w') wMat += MAT_VALUES[p.t];
      else bMat += MAT_VALUES[p.t];
    }
  }
  return wMat - bMat;
}

function executeMove(move) {
  undoStack.push(cloneState(state));
  const prev = cloneState(state);
  applyMoveRaw(state, move);
  const san = formatSAN(prev, move, state);
  state.history.push(san);
  selectedSq = null;
  pendingPromo = null;
  activeApi?.playTick?.();
  renderBoardAndPanel();

  if (gameMode === 'ai' && state.turn !== humanColor) {
    const status = getGameStatus();
    if (!status.over) {
      scheduleAiMove();
    }
  }
}

function scheduleAiMove() {
  clearAiTimer();
  const token = ++seqToken;
  aiThinking = true;
  renderBoardAndPanel();
  const delay = difficulty === 'hard' ? 180 : 120;
  aiTimer = window.setTimeout(() => {
    aiTimer = null;
    if (!winEl || token !== seqToken) return;
    const move = chooseAiMove(state, difficulty);
    aiThinking = false;
    if (move) {
      executeMove(move);
    } else {
      renderBoardAndPanel();
    }
  }, delay);
}

function startNewGame() {
  seqToken += 1;
  clearAiTimer();
  state = createInitialState();
  undoStack = [];
  selectedSq = null;
  pendingPromo = null;
  renderBoardAndPanel();
  if (gameMode === 'ai' && state.turn !== humanColor) {
    scheduleAiMove();
  }
}

function undoMove() {
  if (undoStack.length === 0) return;
  seqToken += 1;
  clearAiTimer();
  selectedSq = null;
  pendingPromo = null;

  if (gameMode === 'ai') {
    // Undo both AI reply and player's move so it returns to player's turn
    const targetPop = state.turn === humanColor && undoStack.length >= 2 ? 2 : 1;
    for (let i = 0; i < targetPop && undoStack.length > 0; i++) {
      state = undoStack.pop();
    }
  } else {
    state = undoStack.pop();
  }
  activeApi?.playTick?.();
  renderBoardAndPanel();
}

function handleSquareClick(r, c) {
  if (aiThinking || pendingPromo) return;
  if (gameMode === 'ai' && state.turn !== humanColor) return;

  const status = getGameStatus();
  if (status.over) return;

  const piece = state.board[r][c];
  if (selectedSq) {
    if (selectedSq.r === r && selectedSq.c === c) {
      selectedSq = null;
      renderBoardAndPanel();
      return;
    }
    const matching = status.legal.filter(
      (m) => m.fromR === selectedSq.r && m.fromC === selectedSq.c && m.toR === r && m.toC === c
    );
    if (matching.length > 0) {
      if (matching.some((m) => m.promo)) {
        pendingPromo = { fromR: selectedSq.r, fromC: selectedSq.c, toR: r, toC: c, options: matching };
        renderBoardAndPanel();
      } else {
        executeMove(matching[0]);
      }
      return;
    }
  }

  if (piece && piece.c === state.turn) {
    selectedSq = { r, c };
    renderBoardAndPanel();
  } else {
    selectedSq = null;
    renderBoardAndPanel();
  }
}

function renderHistoryHTML() {
  if (state.history.length === 0) {
    return '<div class="ch-hist-empty">No moves yet — tap a piece to begin.</div>';
  }
  const rows = [];
  for (let i = 0; i < state.history.length; i += 2) {
    const num = Math.floor(i / 2) + 1;
    const wMove = state.history[i] || '';
    const bMove = state.history[i + 1] || '';
    rows.push(
      `<div class="ch-hist-row"><span class="ch-hist-num">${num}.</span><span class="ch-hist-mv">${esc(wMove)}</span><span class="ch-hist-mv">${esc(bMove)}</span></div>`
    );
  }
  return rows.join('');
}

function renderBoardAndPanel() {
  if (!winEl) return;
  const boardEl = winEl.querySelector('[data-ch-board]');
  const statusEl = winEl.querySelector('[data-ch-status]');
  const capWEl = winEl.querySelector('[data-ch-cap-w]');
  const capBEl = winEl.querySelector('[data-ch-cap-b]');
  const histEl = winEl.querySelector('[data-ch-history]');
  const diffRow = winEl.querySelector('[data-ch-diff-row]');
  const undoBtn = winEl.querySelector('[data-ch-undo]');
  const promoEl = winEl.querySelector('[data-ch-promo]');
  if (!boardEl || !statusEl) return;

  const status = getGameStatus();
  const checkKing = status.check ? findKing(state.board, state.turn) : null;

  const legalTargets = new Map();
  if (selectedSq) {
    for (const m of status.legal) {
      if (m.fromR === selectedSq.r && m.fromC === selectedSq.c) {
        legalTargets.set(`${m.toR},${m.toC}`, m);
      }
    }
  }

  let squaresHTML = '';
  for (let vr = 0; vr < 8; vr++) {
    for (let vc = 0; vc < 8; vc++) {
      const r = flipped ? 7 - vr : vr;
      const c = flipped ? 7 - vc : vc;
      const isLight = (r + c) % 2 === 0;
      const piece = state.board[r][c];
      const isSel = selectedSq && selectedSq.r === r && selectedSq.c === c;
      const isLast =
        state.lastMove &&
        ((state.lastMove.fromR === r && state.lastMove.fromC === c) ||
          (state.lastMove.toR === r && state.lastMove.toC === c));
      const isCheckKing = checkKing && checkKing.r === r && checkKing.c === c;
      const targetMove = legalTargets.get(`${r},${c}`);

      const cls = ['ch-sq', isLight ? 'is-light' : 'is-dark'];
      if (isLast) cls.push('is-last');
      if (isSel) cls.push('is-sel');
      if (isCheckKing) cls.push('is-check');
      if (targetMove) cls.push(targetMove.capture ? 'is-cap' : 'is-target');

      const glyph = piece ? PIECE_GLYPHS[piece.c][piece.t] : '';
      const pieceSpan = piece
        ? `<span class="ch-piece ${piece.c === 'w' ? 'is-w' : 'is-b'}" aria-hidden="true">${glyph}</span>`
        : '';
      const rankCoord = vc === 0 ? `<span class="ch-coord ch-rank">${8 - r}</span>` : '';
      const fileCoord = vr === 7 ? `<span class="ch-coord ch-file">${FILES[c]}</span>` : '';
      const sqName = `${FILES[c]}${8 - r}`;
      const label = piece ? `${sqName} ${piece.c === 'w' ? 'White' : 'Black'} ${piece.t}` : sqName;

      squaresHTML += `<button type="button" class="${cls.join(' ')}" data-ch-sq="${r},${c}" aria-label="${esc(label)}">${rankCoord}${fileCoord}${pieceSpan}</button>`;
    }
  }
  boardEl.innerHTML = squaresHTML;

  statusEl.textContent = status.text;
  statusEl.className = `ch-status is-${status.kind}`;

  const diff = computeMaterialDiff();
  const order = { q: 5, r: 4, b: 3, n: 2, p: 1 };
  const capByW = [...state.captured.w].sort((a, b) => order[b] - order[a]);
  const capByB = [...state.captured.b].sort((a, b) => order[b] - order[a]);
  if (capWEl) {
    capWEl.textContent = `${capByW.map((t) => PIECE_GLYPHS.b[t]).join('')}${diff > 0 ? ` +${diff}` : ''}` || '—';
  }
  if (capBEl) {
    capBEl.textContent = `${capByB.map((t) => PIECE_GLYPHS.w[t]).join('')}${diff < 0 ? ` +${-diff}` : ''}` || '—';
  }

  if (histEl) {
    histEl.innerHTML = renderHistoryHTML();
    histEl.scrollTop = histEl.scrollHeight;
  }

  if (diffRow) {
    diffRow.classList.toggle('hidden', gameMode !== 'ai');
  }
  if (undoBtn) {
    undoBtn.disabled = undoStack.length === 0;
  }

  winEl.querySelectorAll('[data-ch-mode]').forEach((b) => {
    const act = b.dataset.chMode === gameMode;
    b.classList.toggle('is-active', act);
    b.setAttribute('aria-pressed', String(act));
  });
  winEl.querySelectorAll('[data-ch-diff]').forEach((b) => {
    const act = b.dataset.chDiff === difficulty;
    b.classList.toggle('is-active', act);
    b.setAttribute('aria-pressed', String(act));
  });

  if (promoEl) {
    if (pendingPromo) {
      const c = state.turn;
      promoEl.classList.remove('hidden');
      promoEl.innerHTML = `
        <div class="ch-promo-box">
          <div class="ch-promo-title">Promote Pawn</div>
          <div class="ch-promo-row">
            ${['q', 'r', 'b', 'n']
              .map(
                (pt) =>
                  `<button type="button" class="ch-promo-btn" data-ch-promo-pick="${pt}" aria-label="Promote to ${pt.toUpperCase()}">${PIECE_GLYPHS[c][pt]}</button>`
              )
              .join('')}
          </div>
          <button type="button" class="ch-btn ch-promo-cancel" data-ch-promo-cancel="1">Cancel</button>
        </div>
      `;
    } else {
      promoEl.classList.add('hidden');
      promoEl.innerHTML = '';
    }
  }
}

export function closeChessGame() {
  seqToken += 1;
  clearAiTimer();
  if (!winEl) return false;
  const el = winEl;
  winEl = null;
  activeApi = null;
  selectedSq = null;
  pendingPromo = null;
  el.remove();
  return true;
}

export function teardownChessGame() {
  closeChessGame();
  state = createInitialState();
  undoStack = [];
  flipped = false;
  humanColor = 'w';
}

export function openChessGame(api = {}) {
  closeChessGame();
  activeApi = api;
  const host = api?.getWorkspaceEl?.() || api?.getRootEl?.() || document.body;
  if (!host) return;

  winEl = document.createElement('section');
  winEl.id = 'os-chess-panel';
  winEl.className = 'linux-win os-feat-win ch-win';
  winEl.tabIndex = -1;
  winEl.setAttribute('role', 'dialog');
  winEl.setAttribute('aria-label', 'Chess Arena');
  winEl.innerHTML = `
    <header class="linux-win-bar os-feat-bar">
      <div class="lx-win-left">
        <span class="linux-win-title">Chess_Arena — AI &amp; 2-Player</span>
      </div>
      <div class="lx-win-controls">
        <button type="button" class="lx-ctl close" data-ch-act="close" aria-label="Close Chess Arena">×</button>
      </div>
    </header>
    <div class="linux-win-body os-feat-body ch-body">
      <div class="ch-layout">
        <div class="ch-board-wrap">
          <div class="ch-board" data-ch-board="1" role="grid" aria-label="8 by 8 Chessboard"></div>
          <div class="ch-promo-overlay hidden" data-ch-promo="1"></div>
        </div>

        <aside class="ch-side">
          <div class="ch-status is-active" data-ch-status="1" role="status" aria-live="polite">White to move</div>

          <div class="ch-group">
            <span class="ch-lbl">MODE</span>
            <div class="ch-seg">
              <button type="button" class="ch-seg-btn is-active" data-ch-mode="ai" aria-pressed="true">Vs Robot</button>
              <button type="button" class="ch-seg-btn" data-ch-mode="pvp" aria-pressed="false">2-Player</button>
            </div>
          </div>

          <div class="ch-group" data-ch-diff-row="1">
            <span class="ch-lbl">AI LEVEL</span>
            <div class="ch-seg">
              <button type="button" class="ch-seg-btn" data-ch-diff="easy" aria-pressed="false">Easy</button>
              <button type="button" class="ch-seg-btn is-active" data-ch-diff="medium" aria-pressed="true">Medium</button>
              <button type="button" class="ch-seg-btn" data-ch-diff="hard" aria-pressed="false">Hard</button>
            </div>
          </div>

          <div class="ch-caps">
            <div class="ch-cap-row"><span class="ch-cap-lbl">W</span><span class="ch-cap-val" data-ch-cap-w="1">—</span></div>
            <div class="ch-cap-row"><span class="ch-cap-lbl">B</span><span class="ch-cap-val" data-ch-cap-b="1">—</span></div>
          </div>

          <div class="ch-history" data-ch-history="1" aria-label="Move history"></div>

          <div class="ch-actions">
            <button type="button" class="ch-btn" data-ch-act="undo" data-ch-undo="1" disabled>Undo</button>
            <button type="button" class="ch-btn" data-ch-act="flip">Flip</button>
            <button type="button" class="ch-btn ch-btn-primary" data-ch-act="new">New Game</button>
          </div>
        </aside>
      </div>
    </div>
  `;

  winEl.addEventListener('click', (e) => {
    const sqBtn = e.target.closest('[data-ch-sq]');
    if (sqBtn) {
      const [rs, cs] = sqBtn.dataset.chSq.split(',');
      handleSquareClick(Number.parseInt(rs, 10), Number.parseInt(cs, 10));
      return;
    }

    const promoPick = e.target.closest('[data-ch-promo-pick]');
    if (promoPick && pendingPromo) {
      const pt = promoPick.dataset.chPromoPick;
      const move = pendingPromo.options.find((m) => m.promo === pt) || pendingPromo.options[0];
      executeMove(move);
      return;
    }

    if (e.target.closest('[data-ch-promo-cancel]')) {
      pendingPromo = null;
      renderBoardAndPanel();
      return;
    }

    const modeBtn = e.target.closest('[data-ch-mode]');
    if (modeBtn) {
      const nextMode = modeBtn.dataset.chMode;
      if (nextMode !== gameMode) {
        gameMode = nextMode;
        activeApi?.playTick?.();
        startNewGame();
      }
      return;
    }

    const diffBtn = e.target.closest('[data-ch-diff]');
    if (diffBtn) {
      difficulty = diffBtn.dataset.chDiff;
      activeApi?.playTick?.();
      renderBoardAndPanel();
      return;
    }

    const actBtn = e.target.closest('[data-ch-act]');
    if (!actBtn) return;
    const act = actBtn.dataset.chAct;
    if (act === 'close') {
      activeApi?.playTick?.();
      closeChessGame();
    } else if (act === 'undo') {
      undoMove();
    } else if (act === 'flip') {
      flipped = !flipped;
      if (gameMode === 'ai') {
        humanColor = flipped ? 'b' : 'w';
        activeApi?.playTick?.();
        if (state.turn !== humanColor && !getGameStatus().over) {
          scheduleAiMove();
        } else {
          renderBoardAndPanel();
        }
      } else {
        activeApi?.playTick?.();
        renderBoardAndPanel();
      }
    } else if (act === 'new') {
      activeApi?.playTick?.();
      startNewGame();
    }
  });

  host.appendChild(winEl);
  api.attachWindowChrome?.(winEl, winEl.querySelector('.os-feat-bar'), {
    w: 760,
    h: 530,
  });

  renderBoardAndPanel();
  if (gameMode === 'ai' && state.turn !== humanColor && !getGameStatus().over) {
    scheduleAiMove();
  }

  const target = winEl;
  window.requestAnimationFrame(() => {
    target?.focus?.({ preventScroll: true });
  });
}
