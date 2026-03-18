/* =============================================
   Photo Strip, Modal & Unlock Logic
   ============================================= */

const PHOTOS = [
  {
    num:      '01',
    file:     'P1045280.JPG',
    caption:  'Barcelona nights, city glow',
    journal:  'December plaza, neon reflections on damp stone. She was checking directions — we were beautifully lost.',
    skin:     '≥ 128',
  },
  {
    num:      '02',
    file:     'P1045310.JPG',
    caption:  'Café con leche, morning',
    journal:  'Yellow tables and blue cups on a narrow terrace. The fig salad came with sun and no urgency.',
    skin:     '≥ 256',
  },
  {
    num:      '03',
    file:     'P1045317.JPG',
    caption:  'Tapas spread, lazy afternoon',
    journal:  'An overhead map of lunch — figs, bruschetta, cucumbers fanned out like a summer still life.',
    skin:     '≥ 512',
  },
  {
    num:      '04',
    file:     'P1056037.JPG',
    caption:  "Gaudí's stone, still breathing",
    journal:  'Floor or ceiling? Organic cream forms pressed into architecture. Barcelona refuses to be geometric.',
    skin:     '≥ 1024',
  },
  { num: '05', file: null, caption: 'Sagrada Família, morning light',   placeholder: true },
  { num: '06', file: null, caption: 'Park Güell, mosaic tiles',         placeholder: true },
  { num: '07', file: null, caption: 'Las Ramblas, market crowd',        placeholder: true },
  { num: '08', file: null, caption: 'Gothic Quarter, deep shadow',      placeholder: true },
];

const readSet = new Set();

// ── Build Strip ────────────────────────────────

function buildStrip() {
  const strip = document.getElementById('photoStrip');

  const hdr = document.createElement('div');
  hdr.className = 'strip-header';
  hdr.textContent = 'CONTACT SHEET';
  strip.appendChild(hdr);

  PHOTOS.forEach((photo, idx) => {
    const card = document.createElement('div');
    card.className = 'photo-card' + (photo.placeholder ? ' placeholder' : '');

    // Number row
    const numRow = document.createElement('div');
    numRow.className = 'card-num';

    const numInner = document.createElement('div');
    numInner.className = 'card-num-inner';
    numInner.innerHTML = `<span class="block-l">▌</span>${photo.num}<span class="block-r">▐</span>`;

    const dot = document.createElement('span');
    dot.className = 'unlocked-dot';
    dot.id = `dot-${idx}`;

    numRow.appendChild(numInner);
    numRow.appendChild(dot);
    card.appendChild(numRow);

    // Thumbnail
    if (!photo.placeholder) {
      const img = document.createElement('img');
      img.className = 'card-thumb';
      img.src = photo.file;
      img.alt = photo.caption;
      img.loading = 'lazy';
      card.appendChild(img);
    } else {
      const phd = document.createElement('div');
      phd.className = 'card-placeholder';
      phd.textContent = '○';
      card.appendChild(phd);
    }

    // Caption
    const cap = document.createElement('div');
    cap.className = 'card-caption';
    cap.textContent = photo.caption;
    card.appendChild(cap);

    if (!photo.placeholder) {
      card.addEventListener('click', () => openModal(idx));
    }

    strip.appendChild(card);
  });
}

// ── Modal ──────────────────────────────────────

let pendingUnlock = null;

function openModal(idx) {
  const photo = PHOTOS[idx];
  document.getElementById('modalNum').textContent   = `▌${photo.num}▐`;
  document.getElementById('modalTitle').textContent = photo.caption;
  document.getElementById('modalImage').src         = photo.file;
  document.getElementById('modalText').textContent  = photo.journal;

  pendingUnlock = idx;
  document.getElementById('modalOverlay').classList.add('active');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');

  if (pendingUnlock !== null && !readSet.has(pendingUnlock)) {
    const idx = pendingUnlock;
    readSet.add(idx);
    window.unlockedPhotos.add(idx);
    window.rerenderBoard();
    markDot(idx);
    showToast(`Tile skin unlocked · appears at ${PHOTOS[idx].skin}`);
  }

  pendingUnlock = null;
}

function markDot(idx) {
  const dot = document.getElementById(`dot-${idx}`);
  if (dot) dot.classList.add('visible');
}

// ── Toast ──────────────────────────────────────

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3000);
}

// ── Event Listeners ────────────────────────────

document.getElementById('modalClose').addEventListener('click', closeModal);

document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('modalOverlay');
    if (overlay.classList.contains('active')) closeModal();
  }
});

// ── Init ───────────────────────────────────────
buildStrip();
