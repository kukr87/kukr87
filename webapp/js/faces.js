/* Hattrick-inspired line cartoon faces */
(function (global) {
  function hashId(id) {
    const s = String(id);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rnd(h) { return (Math.imul(h, 1664525) + 1013904223) >>> 0; }
  function pick(h, arr) { return arr[h % arr.length]; }

  const SKINS = ['#f5d0b5', '#e8bc98', '#d4a574', '#c48c5c', '#f0c8a8', '#b87848', '#a06840'];
  const HAIRS = ['#1a1410', '#2c1e16', '#3d2a1c', '#111', '#4a3424', '#5c4030', '#0d0d0d'];
  const BG = ['#b8d4f0', '#c8e0c0', '#f0e0b0', '#e0d0e8', '#d0e8f0', '#f0d0c8'];

  function seedFrom(id) {
    let h = hashId(id);
    const n = () => { h = rnd(h); return h; };
    return {
      skin: pick(n(), SKINS),
      hair: pick(n(), HAIRS),
      bg: pick(n(), BG),
      hairStyle: n() % 7,
      facial: n() % 5,
      brow: n() % 2,
      nose: n() % 3,
      smile: n() % 3
    };
  }

  function getManagerFace() {
    try {
      const raw = localStorage.getItem('fav_manager_face');
      if (raw) return JSON.parse(raw);
    } catch {}
    return { skin: '#f5d0b5', hair: '#2c1e16', bg: '#b8d4f0', hairStyle: 1, facial: 2, brow: 1, nose: 1, smile: 1 };
  }
  function saveManagerFace(cfg) { localStorage.setItem('fav_manager_face', JSON.stringify(cfg)); }

  function hair(s) {
    const c = s.hair;
    // Always a solid scalp cover first so hair sits on the head
    const base = `<ellipse cx="50" cy="38" rx="32" ry="22" fill="${c}"/>`;
    if (s.hairStyle === 0) { // short neat
      return base + `<path d="M18 48 C16 30 30 18 50 16 C70 18 84 30 82 48 L76 44 C74 32 64 26 50 26 C36 26 26 32 24 44 Z" fill="${c}"/>`;
    }
    if (s.hairStyle === 1) { // side swept
      return base + `<path d="M20 50 C18 28 36 14 54 14 C72 16 84 30 82 48 C78 36 68 26 50 26 C34 26 24 36 22 48 Z" fill="${c}"/>
        <path d="M48 16 C62 12 78 22 84 40" fill="${c}"/>`;
    }
    if (s.hairStyle === 2) { // fringe spikes
      return base + `<path d="M18 50 C16 32 32 16 50 14 C68 16 84 32 82 50 L74 42 C70 30 60 24 50 24 C40 24 30 30 26 42 Z" fill="${c}"/>
        <path d="M30 28 L34 12 L40 28 L46 10 L52 28 L58 12 L64 28 L70 14 L74 30" fill="${c}"/>`;
    }
    if (s.hairStyle === 3) { // volume / curly sides
      return base + `<path d="M14 52 C10 32 28 12 50 10 C72 12 90 32 86 52 C88 40 76 24 50 22 C24 24 12 40 14 52 Z" fill="${c}"/>
        <circle cx="18" cy="56" r="10" fill="${c}"/><circle cx="82" cy="56" r="10" fill="${c}"/>`;
    }
    if (s.hairStyle === 4) { // long
      return `<path d="M16 52 C12 28 30 8 50 6 C70 8 88 28 84 52 L88 90 C82 70 70 58 50 58 C30 58 18 70 12 90 Z" fill="${c}"/>
        <ellipse cx="50" cy="34" rx="34" ry="22" fill="${c}"/>`;
    }
    if (s.hairStyle === 5) { // buzz
      return `<ellipse cx="50" cy="40" rx="32" ry="20" fill="${c}" opacity="0.92"/>
        <path d="M18 50 Q50 30 82 50" fill="${c}"/>`;
    }
    // thick
    return base + `<ellipse cx="50" cy="32" rx="36" ry="24" fill="${c}"/>
      <path d="M12 54 C8 30 28 8 50 6 C72 8 92 30 88 54 L84 58 C80 40 68 28 50 28 C32 28 20 40 16 58 Z" fill="${c}"/>`;
  }

  function facial(s) {
    const c = s.hair;
    if (s.facial === 0) return '';
    if (s.facial === 1) { // stubble dots
      let d = '';
      for (let i = 0; i < 30; i++) {
        d += `<circle cx="${34 + (i * 17) % 32}" cy="${72 + (i * 9) % 16}" r="0.7" fill="${c}" opacity="0.45"/>`;
      }
      return d;
    }
    if (s.facial === 2) { // mustache
      return `<path d="M32 76 C38 82 44 84 50 82 C56 84 62 82 68 76 C62 80 56 82 50 80 C44 82 38 80 32 76 Z" fill="${c}" stroke="#000" stroke-width="0.6"/>`;
    }
    if (s.facial === 3) { // goatee
      return `<path d="M38 78 C42 76 58 76 62 78 C64 86 58 96 50 98 C42 96 36 86 38 78 Z" fill="${c}" stroke="#000" stroke-width="0.6"/>
        <path d="M34 76 C40 80 60 80 66 76" fill="${c}"/>`;
    }
    // full beard
    return `<path d="M26 68 C22 84 34 100 50 102 C66 100 78 84 74 68 C70 76 62 84 50 84 C38 84 30 76 26 68 Z" fill="${c}" stroke="#000" stroke-width="0.7"/>
      <path d="M32 74 C40 80 60 80 68 74" fill="${c}"/>`;
  }

  function drawFace(s, size) {
    const uid = 'h' + hashId(JSON.stringify(s) + size).toString(36);
    const nose = s.nose === 0
      ? `<path d="M46 58 C45 68 44 72 48 74 C50 75 52 75 52 74 C56 72 55 68 54 58" fill="${s.skin}" stroke="#000" stroke-width="1.2"/>`
      : s.nose === 1
      ? `<path d="M48 58 C47 68 48 74 50 75 C52 74 53 68 52 58" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>`
      : `<ellipse cx="50" cy="72" rx="5" ry="2.5" fill="none" stroke="#000" stroke-width="1.2"/><line x1="50" y1="58" x2="50" y2="70" stroke="#000" stroke-width="1.3"/>`;
    const mouth = s.smile === 0
      ? `<path d="M40 82 Q50 84 60 82" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"/>`
      : s.smile === 1
      ? `<path d="M38 80 Q50 90 62 80" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round"/>`
      : `<path d="M38 80 Q50 92 62 80" fill="#6a3030" stroke="#000" stroke-width="1.2"/><path d="M40 82 L60 82" stroke="#f0d8d0" stroke-width="1.2"/>`;
    const browY = s.brow ? 48 : 50;

    return `<svg class="cartoon-face-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="${size}" height="${Math.round(size * 1.2)}">
      <rect width="100" height="120" fill="${s.bg}"/>
      <!-- shoulders / shirt -->
      <path d="M8 110 C20 92 32 94 40 96 L50 98 L60 96 C68 94 80 92 92 110 L96 120 L4 120 Z" fill="#7a8a9a" stroke="#000" stroke-width="1.5"/>
      <path d="M40 96 L50 90 L60 96" fill="#6a7a8a" stroke="#000" stroke-width="1"/>
      <!-- neck -->
      <path d="M42 90 C44 100 56 100 58 90 L56 104 L44 104 Z" fill="${s.skin}" stroke="#000" stroke-width="1.2"/>
      <!-- ears -->
      <ellipse cx="20" cy="62" rx="6" ry="9" fill="${s.skin}" stroke="#000" stroke-width="1.3"/>
      <ellipse cx="80" cy="62" rx="6" ry="9" fill="${s.skin}" stroke="#000" stroke-width="1.3"/>
      <!-- head -->
      <ellipse cx="50" cy="60" rx="34" ry="38" fill="${s.skin}" stroke="#000" stroke-width="1.8"/>
      <!-- hair on top of head -->
      ${hair(s)}
      <!-- brows -->
      <path d="M28 ${browY} Q36 ${browY - 5} 44 ${browY}" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/>
      <path d="M56 ${browY} Q64 ${browY - 5} 72 ${browY}" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/>
      <!-- eyes -->
      <ellipse cx="38" cy="60" rx="8" ry="7" fill="#fff" stroke="#000" stroke-width="1.4"/>
      <ellipse cx="62" cy="60" rx="8" ry="7" fill="#fff" stroke="#000" stroke-width="1.4"/>
      <circle cx="39" cy="61" r="3.2" fill="#111"/>
      <circle cx="63" cy="61" r="3.2" fill="#111"/>
      <circle cx="40" cy="59.5" r="1" fill="#fff"/>
      <circle cx="64" cy="59.5" r="1" fill="#fff"/>
      ${nose}
      ${mouth}
      ${facial(s)}
    </svg>`;
  }

  function faceHTML(id, size, extraClass) {
    size = size || 56;
    const isMgr = id === 'manager' || id === 'mgr';
    const s = isMgr ? getManagerFace() : seedFrom(id);
    if (isMgr && !s.bg) s.bg = '#b8d4f0';
    const h = Math.round(size * 1.2);
    return `<div class="cartoon-face ${extraClass || ''}" style="width:${size}px;height:${h}px">${drawFace(s, size)}</div>`;
  }

  global.faceHTML = faceHTML;
  global.seedFrom = seedFrom;
  global.drawFace = drawFace;
  global.getManagerFace = getManagerFace;
  global.saveManagerFace = saveManagerFace;
  global.hashId = hashId;
})(window);
