/* Cartoon SVG faces + manager face editor */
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

  const SKINS = ['#f5d0b0','#e8b890','#d4a078','#c68642','#f3c9a0','#deb887','#a86b3c','#8d5524'];
  const HAIRS = ['#1a1410','#2b1d14','#3d2918','#1c1c1c','#4a3420','#6b4e32','#0d0d0d','#5c4030'];
  const EYES = ['#3d2914','#1e3a5f','#2d4a22','#1a1a1a','#4a3728','#3b4f6a'];

  function seedFrom(id) {
    let h = hashId(id);
    const n = () => { h = rnd(h); return h; };
    return {
      skin: pick(n(), SKINS),
      hair: pick(n(), HAIRS),
      eye: pick(n(), EYES),
      hairStyle: n() % 8,
      facial: n() % 6,
      brow: n() % 2,
      nose: n() % 3,
      smile: n() % 3,
      ear: n() % 2
    };
  }

  /** Manager face config from localStorage or defaults */
  function getManagerFace() {
    try {
      const raw = localStorage.getItem('fav_manager_face');
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      skin: '#f5d0b0', hair: '#2b1d14', eye: '#3d2914',
      hairStyle: 1, facial: 0, brow: 1, nose: 1, smile: 1, ear: 0
    };
  }

  function saveManagerFace(cfg) {
    localStorage.setItem('fav_manager_face', JSON.stringify(cfg));
  }

  function drawFace(s, size) {
    const W = 80, H = 96;
    const hc = s.hair;
    const skin = s.skin;
    const skinM = skin;

    let hair = '';
    if (s.hairStyle === 0) { // short
      hair = `<path d="M18 42 C16 28 28 18 40 16 C52 18 64 28 62 42 L58 38 C54 28 46 24 40 24 C34 24 26 28 22 38 Z" fill="${hc}"/>`;
    } else if (s.hairStyle === 1) { // side part
      hair = `<path d="M18 44 C16 26 30 14 44 14 C58 16 64 28 62 44 L58 40 C56 28 50 22 42 22 C30 22 22 32 20 42 Z" fill="${hc}"/>`;
    } else if (s.hairStyle === 2) { // textured / fringe
      hair = `<path d="M18 44 C14 30 26 16 40 15 C54 16 66 30 62 44 L56 36 C52 26 46 22 40 22 C34 22 26 28 22 38 Z" fill="${hc}"/>
        <path d="M28 22 L32 12 L36 22 L40 10 L44 22 L48 12 L52 22" fill="${hc}"/>`;
    } else if (s.hairStyle === 3) { // wavy volume
      hair = `<path d="M16 46 C12 30 24 14 40 12 C56 14 68 30 64 46 C66 36 58 24 40 22 C22 24 14 36 16 46 Z" fill="${hc}"/>
        <path d="M16 48 Q12 58 16 68" fill="${hc}"/><path d="M64 48 Q68 58 64 68" fill="${hc}"/>`;
    } else if (s.hairStyle === 4) { // long
      hair = `<path d="M16 48 C12 28 26 12 40 10 C54 12 68 28 64 48 L66 78 C62 62 56 52 40 52 C24 52 18 62 14 78 Z" fill="${hc}"/>
        <ellipse cx="40" cy="28" rx="24" ry="16" fill="${hc}"/>`;
    } else if (s.hairStyle === 5) { // buzz
      hair = `<ellipse cx="40" cy="30" rx="24" ry="14" fill="${hc}" opacity="0.9"/>
        <path d="M16 42 Q40 24 64 42" fill="${hc}" opacity="0.85"/>`;
    } else if (s.hairStyle === 6) { // balding
      hair = `<path d="M22 40 C24 28 32 24 40 24 C48 24 56 28 58 40" fill="none" stroke="${hc}" stroke-width="6" stroke-linecap="round"/>
        <path d="M24 38 C26 30 32 28 36 30" fill="${hc}"/><path d="M44 30 C48 28 54 30 56 38" fill="${hc}"/>`;
    } else { // thick full
      hair = `<ellipse cx="40" cy="30" rx="26" ry="18" fill="${hc}"/>
        <path d="M14 48 C12 30 26 12 40 10 C54 12 68 30 66 48 L64 54 C60 42 52 34 40 34 C28 34 20 42 16 54 Z" fill="${hc}"/>`;
    }

    let facial = '';
    if (s.facial === 1) { // stubble
      for (let i = 0; i < 28; i++) {
        const x = 26 + (i * 17 + 3) % 28;
        const y = 62 + (i * 7) % 16;
        facial += `<circle cx="${x}" cy="${y}" r="0.65" fill="${hc}" opacity="0.45"/>`;
      }
    } else if (s.facial === 2) { // mustache
      facial = `<path d="M28 66 C32 70 36 72 40 70 C44 72 48 70 52 66 C48 68 44 69 40 68 C36 69 32 68 28 66 Z" fill="${hc}"/>`;
    } else if (s.facial === 3) { // goatee
      facial = `<path d="M34 68 C36 66 44 66 46 68 C48 74 44 82 40 84 C36 82 32 74 34 68 Z" fill="${hc}"/>
        <path d="M30 66 C34 70 40 70 46 66" fill="${hc}" opacity="0.9"/>`;
    } else if (s.facial === 4) { // short beard
      facial = `<path d="M22 60 C20 72 28 84 40 86 C52 84 60 72 58 60 C54 66 48 72 40 72 C32 72 26 66 22 60 Z" fill="${hc}"/>`;
    } else if (s.facial === 5) { // full beard
      facial = `<path d="M20 56 C16 72 26 90 40 92 C54 90 64 72 60 56 C56 64 50 74 40 74 C30 74 24 64 20 56 Z" fill="${hc}"/>`;
    }

    const browW = s.brow ? 2.2 : 1.5;
    const nose = s.nose === 0
      ? `<path d="M38 50 C37 56 36 60 39 62 C40 63 41 63 42 62 C44 60 43 56 42 50" fill="${skin}" stroke="#c9956a" stroke-width="0.7"/>`
      : s.nose === 1
      ? `<path d="M38 50 C37 58 38 62 40 63 C42 62 43 58 42 50" fill="none" stroke="#c9956a" stroke-width="1.2" stroke-linecap="round"/>`
      : `<ellipse cx="40" cy="60" rx="4.5" ry="2.2" fill="#c9956a" opacity="0.4"/><path d="M38 50 L39 60" stroke="#c9956a" stroke-width="1"/>`;

    const mouth = s.smile === 0
      ? `<path d="M34 70 Q40 72 46 70" fill="none" stroke="#a06050" stroke-width="1.4" stroke-linecap="round"/>`
      : s.smile === 1
      ? `<path d="M32 69 Q40 75 48 69" fill="none" stroke="#a06050" stroke-width="1.5" stroke-linecap="round"/>`
      : `<path d="M32 68 Q40 76 48 68" fill="#6a3030"/><path d="M34 69 L46 69" stroke="#e8d0c8" stroke-width="1"/>`;

    const earR = s.ear ? 5.5 : 4.5;

    return `<svg class="cartoon-face-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${size}" height="${Math.round(size * H / W)}">
      <defs>
        <linearGradient id="jg${hashId(JSON.stringify(s))}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2a2a2a"/><stop offset="100%" stop-color="#111"/>
        </linearGradient>
      </defs>
      <!-- jersey -->
      <path d="M8 78 C16 68 26 70 32 72 L40 74 L48 72 C54 70 64 68 72 78 L76 96 L4 96 Z" fill="url(#jg${hashId(JSON.stringify(s))})"/>
      <path d="M32 72 L40 68 L48 72" fill="#1a1a1a"/>
      <path d="M32 72 Q40 78 48 72" fill="none" stroke="#d4af37" stroke-width="1.5"/>
      <circle cx="24" cy="86" r="6" fill="#d4af37"/>
      <text x="24" y="89" text-anchor="middle" font-size="8" font-weight="700" fill="#111" font-family="Arial,sans-serif">F</text>
      <!-- neck -->
      <path d="M32 70 C34 78 46 78 48 70 L46 80 L34 80 Z" fill="${skin}"/>
      <!-- ears -->
      <ellipse cx="16" cy="48" rx="${earR}" ry="7" fill="${skin}" stroke="#c9956a" stroke-width="0.5"/>
      <ellipse cx="64" cy="48" rx="${earR}" ry="7" fill="${skin}" stroke="#c9956a" stroke-width="0.5"/>
      <!-- head -->
      <ellipse cx="40" cy="46" rx="26" ry="30" fill="${skin}"/>
      ${hair}
      <!-- brows -->
      <path d="M24 42 Q30 38 36 42" fill="none" stroke="${hc}" stroke-width="${browW}" stroke-linecap="round"/>
      <path d="M44 42 Q50 38 56 42" fill="none" stroke="${hc}" stroke-width="${browW}" stroke-linecap="round"/>
      <!-- eyes -->
      <ellipse cx="30" cy="48" rx="5" ry="4.2" fill="#fff"/>
      <ellipse cx="50" cy="48" rx="5" ry="4.2" fill="#fff"/>
      <circle cx="30.5" cy="48" r="2.4" fill="${s.eye}"/>
      <circle cx="50.5" cy="48" r="2.4" fill="${s.eye}"/>
      <circle cx="30.5" cy="48" r="1.1" fill="#111"/>
      <circle cx="50.5" cy="48" r="1.1" fill="#111"/>
      <circle cx="31.2" cy="47" r="0.6" fill="#fff"/>
      <circle cx="51.2" cy="47" r="0.6" fill="#fff"/>
      ${nose}
      ${mouth}
      ${facial}
    </svg>`;
  }

  function faceHTML(id, size, extraClass) {
    size = size || 56;
    const isMgr = id === 'manager' || id === 'mgr';
    const s = isMgr ? getManagerFace() : seedFrom(id);
    const h = Math.round(size * 96 / 80);
    return `<div class="cartoon-face ${extraClass || ''}" style="width:${size}px;height:${h}px">${drawFace(s, size)}</div>`;
  }

  global.faceHTML = faceHTML;
  global.seedFrom = seedFrom;
  global.drawFace = drawFace;
  global.getManagerFace = getManagerFace;
  global.saveManagerFace = saveManagerFace;
  global.hashId = hashId;
})(window);
