/* =============================================
   2048 Game Logic — Archival Index
   ============================================= */

// Exposed globals for app.js integration
window.unlockedPhotos = new Set(); // Set of photo indices (0–3) that have been read

// Which tile values unlock which photo skin (highest threshold wins)
const PHOTO_SKINS = [
  { threshold: 1024, idx: 3, file: 'P1056037.JPG' },
  { threshold: 512,  idx: 2, file: 'P1045317.JPG' },
  { threshold: 256,  idx: 1, file: 'P1045310.JPG' },
  { threshold: 128,  idx: 0, file: 'P1045280.JPG' },
];

let board = new Array(16).fill(0);
let score = 0;
let gameActive = true;
const scoreEl = document.getElementById('score');

// ── Board Init ─────────────────────────────────

function initBoard() {
  board = new Array(16).fill(0);
  score = 0;
  gameActive = true;
  scoreEl.textContent = '0';
  spawnTile();
  spawnTile();
  render();
}

function spawnTile() {
  const empty = board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
  if (!empty.length) return;
  const i = empty[Math.floor(Math.random() * empty.length)];
  board[i] = Math.random() < 0.9 ? 2 : 4;
}

// ── Rendering ──────────────────────────────────

function render() {
  const grid = document.getElementById('gameBoard');
  grid.innerHTML = '';

  for (let i = 0; i < 16; i++) {
    const val = board[i];
    const tile = document.createElement('div');

    if (val === 0) {
      tile.className = 'tile tile-empty';
    } else {
      tile.className = 'tile';
      // Cap data-v at 2048 for styling; values beyond 2048 still use 2048 style
      tile.dataset.v = Math.min(val, 2048);

      // Find highest applicable photo skin
      const skin = PHOTO_SKINS.find(s => val >= s.threshold && window.unlockedPhotos.has(s.idx));

      if (skin) {
        const imgWrap = document.createElement('div');
        imgWrap.className = 'tile-img';
        const img = document.createElement('img');
        img.src = skin.file;
        img.alt = '';
        imgWrap.appendChild(img);
        tile.appendChild(imgWrap);

        const label = document.createElement('span');
        label.className = 'tile-label';
        label.textContent = val;
        tile.appendChild(label);
      } else {
        tile.textContent = val;
      }
    }

    grid.appendChild(tile);
  }
}

// Re-render board (called by app.js after unlock)
window.rerenderBoard = render;

// ── Slide Logic ────────────────────────────────

function slideRow(row) {
  const nums = row.filter(v => v !== 0);
  const merged = [];
  let gained = 0;
  let i = 0;

  while (i < nums.length) {
    if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
      const val = nums[i] * 2;
      merged.push(val);
      gained += val;
      i += 2;
    } else {
      merged.push(nums[i]);
      i++;
    }
  }

  while (merged.length < 4) merged.push(0);
  return { row: merged, gained };
}

// ── Move ───────────────────────────────────────

function move(dir) {
  if (!gameActive) return;

  let totalGained = 0;
  let changed = false;
  const next = [...board];

  if (dir === 'left') {
    for (let r = 0; r < 4; r++) {
      const row = [next[r*4], next[r*4+1], next[r*4+2], next[r*4+3]];
      const { row: nr, gained } = slideRow(row);
      if (nr.join() !== row.join()) changed = true;
      [next[r*4], next[r*4+1], next[r*4+2], next[r*4+3]] = nr;
      totalGained += gained;
    }
  } else if (dir === 'right') {
    for (let r = 0; r < 4; r++) {
      const row = [next[r*4+3], next[r*4+2], next[r*4+1], next[r*4]];
      const { row: nr, gained } = slideRow(row);
      if (nr.join() !== row.join()) changed = true;
      [next[r*4+3], next[r*4+2], next[r*4+1], next[r*4]] = nr;
      totalGained += gained;
    }
  } else if (dir === 'up') {
    for (let c = 0; c < 4; c++) {
      const row = [next[c], next[4+c], next[8+c], next[12+c]];
      const { row: nr, gained } = slideRow(row);
      if (nr.join() !== row.join()) changed = true;
      [next[c], next[4+c], next[8+c], next[12+c]] = nr;
      totalGained += gained;
    }
  } else if (dir === 'down') {
    for (let c = 0; c < 4; c++) {
      const row = [next[12+c], next[8+c], next[4+c], next[c]];
      const { row: nr, gained } = slideRow(row);
      if (nr.join() !== row.join()) changed = true;
      [next[12+c], next[8+c], next[4+c], next[c]] = nr;
      totalGained += gained;
    }
  }

  if (!changed) return;

  board = next;
  score += totalGained;
  scoreEl.textContent = score;
  spawnTile();
  render();

  if (board.includes(2048)) {
    gameActive = false;
    setTimeout(() => showEnd('win'), 420);
    return;
  }

  if (isLost()) {
    gameActive = false;
    setTimeout(() => showEnd('lose'), 420);
  }
}

function isLost() {
  if (board.includes(0)) return false;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const i = r * 4 + c;
      if (c < 3 && board[i] === board[i + 1]) return false;
      if (r < 3 && board[i] === board[i + 4]) return false;
    }
  }
  return true;
}

// ── End Screens ────────────────────────────────

function showEnd(type) {
  const overlay = document.getElementById('endOverlay');
  const body    = document.getElementById('imessageBody');
  const action  = document.getElementById('imessageAction');
  const time    = document.getElementById('imessageTime');

  const now = new Date();
  time.textContent = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');

  body.innerHTML = '';

  if (type === 'win') {
    bubble(body, 'in',   'omg. 2048. we actually did it 🪴');
    bubble(body, 'out',  'in bcn fashion no less');
    bubble(body, 'in',   'gaudí would be proud tbh');
    action.textContent = 'Play Again';
  } else {
    bubble(body, 'in',   'rip. the tiles conspired 💀');
    bubble(body, 'blue', 'bro i was SO close');
    bubble(body, 'in',   'try again bestie. barcelona waits 🌿');
    action.textContent = 'Try Again';
  }

  action.onclick = () => {
    overlay.classList.remove('active');
    initBoard();
  };

  overlay.classList.add('active');
}

function bubble(parent, type, text) {
  const el = document.createElement('div');
  const cls = type === 'in' ? 'bubble bubble-in' : type === 'blue' ? 'bubble bubble-blue' : 'bubble bubble-out';
  el.className = cls;
  el.textContent = text;
  parent.appendChild(el);
}

// ── Input ──────────────────────────────────────

document.addEventListener('keydown', e => {
  const map = {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    KeyA: 'left',      KeyD: 'right',       KeyW: 'up',    KeyS: 'down',
  };
  const dir = map[e.code];
  if (dir) { e.preventDefault(); move(dir); }
});

// Touch swipe
let tx = 0, ty = 0;
document.addEventListener('touchstart', e => {
  tx = e.touches[0].clientX;
  ty = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx;
  const dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    move(dx > 0 ? 'right' : 'left');
  } else {
    move(dy > 0 ? 'down' : 'up');
  }
}, { passive: true });

document.getElementById('newGame').addEventListener('click', initBoard);

// ── Start ──────────────────────────────────────
initBoard();
