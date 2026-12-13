/* Refined semi-realistic vector portraits */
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

  const SKINS = [
    ['#f6d5b8', '#e8b892', '#d4a07a'],
    ['#efc9a4', '#dbb087', '#c4986c'],
    ['#e0b48a', '#c99a6e', '#b08458'],
    ['#c9925c', '#b07d48', '#966838'],
    ['#f0d0b0', '#e0b898', '#c9a080'],
    ['#d4a574', '#bc8f5c', '#a07848'],
    ['#a87848', '#91663c', '#785430'],
    ['#8b5a32', '#754a28', '#5c3a20']
  ];
  const HAIRS = ['#1a1210', '#2a1c14', '#3a2818', '#141414', '#4a3422', '#5c4030', '#0c0c0c', '#3d2a1c'];
  const EYES = ['#3a2818', '#1a3555', '#2a4020', '#1a1a1a', '#4a3828', '#2a4060'];

  function seedFrom(id) {
    let h = hashId(id);
    const n = () => { h = rnd(h); return h; };
    const skin = pick(n(), SKINS);
    return {
      skin: skin[0], skinMid: skin[1], skinSh: skin[2],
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

  function getManagerFace() {
    try {
      const raw = localStorage.getItem('fav_manager_face');
      if (raw) {
        const f = JSON.parse(raw);
        if (!f.skinMid) { f.skinMid = f.skin; f.skinSh = f.skin; }
        return f;
      }
    } catch {}
    return {
      skin: '#f6d5b8', skinMid: '#e8b892', skinSh: '#d4a07a',
      hair: '#2a1c14', eye: '#3a2818',
      hairStyle: 1, facial: 0, brow: 1, nose: 1, smile: 1, ear: 0
    };
  }

  function saveManagerFace(cfg) {
    localStorage.setItem('fav_manager_face', JSON.stringify(cfg));
  }

  function hairPaths(s, cx) {
    const hc = s.hair;
    const cap = `<ellipse cx="${cx}" cy="34" rx="27" ry="18" fill="${hc}"/>
      <path d="M${cx - 28} 42 C${cx - 30} 28 ${cx - 16} 18 ${cx} 16 C${cx + 16} 18 ${cx + 30} 28 ${cx + 28} 42
               L${cx + 24} 38 C${cx + 22} 28 ${cx + 12} 24 ${cx} 24 C${cx - 12} 24 ${cx - 22} 28 ${cx - 24} 38 Z" fill="${hc}"/>`;

    if (s.hairStyle === 0) {
      return cap + `<path d="M${cx - 26} 40 Q${cx} 26 ${cx + 26} 40" fill="${hc}"/>`;
    }
    if (s.hairStyle === 1) {
      return cap + `<path d="M${cx - 6} 18 C${cx + 8} 14 ${cx + 22} 20 ${cx + 28} 34" fill="${hc}"/>
        <path d="M${cx - 28} 38 C${cx - 26} 26 ${cx - 10} 18 ${cx + 2} 20" fill="${hc}"/>`;
    }
    if (s.hairStyle === 2) {
      return cap + `<path d="M${cx - 22} 36 C${cx - 18} 28 ${cx - 8} 24 ${cx} 26 C${cx + 8} 24 ${cx + 18} 28 ${cx + 22} 36
        L${cx + 18} 40 C${cx + 12} 32 ${cx + 4} 30 ${cx} 30 C${cx - 4} 30 ${cx - 12} 32 ${cx - 18} 40 Z" fill="${hc}"/>
        <path d="M${cx - 14} 28 L${cx - 10} 18 L${cx - 4} 28 L${cx} 16 L${cx + 4} 28 L${cx + 10} 18 L${cx + 14} 28" fill="${hc}"/>`;
    }
    if (s.hairStyle === 3) {
      return cap + `<path d="M${cx - 30} 44 C${cx - 34} 32 ${cx - 22} 18 ${cx} 16 C${cx + 22} 18 ${cx + 34} 32 ${cx + 30} 44
        C${cx + 32} 36 ${cx + 22} 26 ${cx} 24 C${cx - 22} 26 ${cx - 32} 36 ${cx - 30} 44 Z" fill="${hc}"/>
        <path d="M${cx - 30} 46 Q${cx - 34} 58 ${cx - 28} 70" fill="${hc}"/>
        <path d="M${cx + 30} 46 Q${cx + 34} 58 ${cx + 28} 70" fill="${hc}"/>`;
    }
    if (s.hairStyle === 4) {
      return `<path d="M${cx - 30} 48 C${cx - 34} 28 ${cx - 16} 12 ${cx} 10 C${cx + 16} 12 ${cx + 34} 28 ${cx + 30} 48
        L${cx + 32} 82 C${cx + 28} 64 ${cx + 16} 54 ${cx} 54 C${cx - 16} 54 ${cx - 28} 64 ${cx - 32} 82 Z" fill="${hc}"/>
        <ellipse cx="${cx}" cy="32" rx="28" ry="18" fill="${hc}"/>
        <path d="M${cx - 26} 38 Q${cx} 22 ${cx + 26} 38" fill="${hc}"/>`;
    }
    if (s.hairStyle === 5) {
      return `<ellipse cx="${cx}" cy="36" rx="26" ry="16" fill="${hc}" opacity="0.95"/>
        <path d="M${cx - 28} 44 Q${cx} 28 ${cx + 28} 44" fill="${hc}" opacity="0.9"/>`;
    }
    if (s.hairStyle === 6) {
      return `<path d="M${cx - 26} 42 C${cx - 24} 30 ${cx - 12} 26 ${cx - 4} 28" fill="${hc}"/>
        <path d="M${cx + 4} 28 C${cx + 12} 26 ${cx + 24} 30 ${cx + 26} 42" fill="${hc}"/>
        <path d="M${cx - 28} 44 C${cx - 26} 36 ${cx - 14} 32 ${cx - 6} 34" stroke="${hc}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M${cx + 6} 34 C${cx + 14} 32 ${cx + 26} 36 ${cx + 28} 44" stroke="${hc}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
    return cap + `<ellipse cx="${cx}" cy="30" rx="29" ry="20" fill="${hc}"/>
      <path d="M${cx - 32} 48 C${cx - 34} 30 ${cx - 16} 12 ${cx} 10 C${cx + 16} 12 ${cx + 34} 30 ${cx + 32} 48
        L${cx + 28} 52 C${cx + 26} 38 ${cx + 14} 30 ${cx} 30 C${cx - 14} 30 ${cx - 26} 38 ${cx - 28} 52 Z" fill="${hc}"/>`;
  }

  function facialPaths(s, cx) {
    const hc = s.hair;
    if (s.facial === 0) return '';
    if (s.facial === 1) {
      let d = '';
      for (let i = 0; i < 36; i++) {
        const x = cx - 16 + ((i * 19) % 33);
        const y = 64 + ((i * 11) % 18);
        d += `<circle cx="${x}" cy="${y}" r="0.55" fill="${hc}" opacity="0.4"/>`;
      }
      return d;
    }
    if (s.facial === 2) {
      return `<path d="M${cx - 14} 68 C${cx - 10} 72 ${cx - 4} 74 ${cx} 72 C${cx + 4} 74 ${cx + 10} 72 ${cx + 14} 68
        C${cx + 10} 71 ${cx + 4} 72 ${cx} 71 C${cx - 4} 72 ${cx - 10} 71 ${cx - 14} 68 Z" fill="${hc}"/>
        <path d="M${cx - 12} 69 Q${cx} 76 ${cx + 12} 69" fill="${hc}" opacity="0.95"/>`;
    }
    if (s.facial === 3) {
      return `<path d="M${cx - 12} 68 C${cx - 6} 72 ${cx + 6} 72 ${cx + 12} 68" fill="${hc}" opacity="0.9"/>
        <path d="M${cx - 6} 72 C${cx - 4} 70 ${cx + 4} 70 ${cx + 6} 72 C${cx + 8} 80 ${cx + 4} 88 ${cx} 90 C${cx - 4} 88 ${cx - 8} 80 ${cx - 6} 72 Z" fill="${hc}"/>`;
    }
    if (s.facial === 4) {
      return `<path d="M${cx - 22} 62 C${cx - 24} 74 ${cx - 12} 86 ${cx} 88 C${cx + 12} 86 ${cx + 24} 74 ${cx + 22} 62
        C${cx + 18} 68 ${cx + 10} 74 ${cx} 74 C${cx - 10} 74 ${cx - 18} 68 ${cx - 22} 62 Z" fill="${hc}"/>
        <path d="M${cx - 14} 68 C${cx - 8} 72 ${cx + 8} 72 ${cx + 14} 68" fill="${hc}" opacity="0.85"/>`;
    }
    return `<path d="M${cx - 24} 58 C${cx - 28} 74 ${cx - 14} 92 ${cx} 94 C${cx + 14} 92 ${cx + 28} 74 ${cx + 24} 58
      C${cx + 20} 66 ${cx + 12} 76 ${cx} 76 C${cx - 12} 76 ${cx - 20} 66 ${cx - 24} 58 Z" fill="${hc}"/>
      <path d="M${cx - 16} 66 C${cx - 10} 72 ${cx + 10} 72 ${cx + 16} 66" fill="${hc}" opacity="0.9"/>`;
  }

  function drawFace(s, size) {
    const W = 100, H = 120;
    const cx = 50;
    const uid = 'f' + hashId(JSON.stringify(s) + size).toString(36);
    const browW = s.brow ? 2.3 : 1.6;

    const nose = s.nose === 0
      ? `<path d="M${cx - 3} 56 C${cx - 4} 64 ${cx - 5} 68 ${cx - 2} 70 C${cx} 72 ${cx + 2} 70 ${cx + 3} 68 C${cx + 4} 64 ${cx + 3} 56 ${cx + 2} 54" fill="${s.skinMid}" stroke="${s.skinSh}" stroke-width="0.7"/>
         <ellipse cx="${cx}" cy="69" rx="4.5" ry="2" fill="${s.skinSh}" opacity="0.3"/>`
      : s.nose === 1
      ? `<path d="M${cx - 1} 54 C${cx - 2} 62 ${cx - 3} 68 ${cx} 70 C${cx + 3} 68 ${cx + 2} 62 ${cx + 1} 54" fill="none" stroke="${s.skinSh}" stroke-width="1.3" stroke-linecap="round"/>
         <path d="M${cx - 3} 68 Q${cx} 71 ${cx + 3} 68" fill="none" stroke="${s.skinSh}" stroke-width="0.9"/>`
      : `<ellipse cx="${cx}" cy="68" rx="5" ry="2.5" fill="${s.skinSh}" opacity="0.35"/>
         <path d="M${cx} 54 L${cx - 1} 66" stroke="${s.skinSh}" stroke-width="1.2" stroke-linecap="round"/>`;

    const mouth = s.smile === 0
      ? `<path d="M${cx - 10} 78 Q${cx} 80 ${cx + 10} 78" fill="none" stroke="#a06050" stroke-width="1.5" stroke-linecap="round"/>`
      : s.smile === 1
      ? `<path d="M${cx - 12} 77 Q${cx} 84 ${cx + 12} 77" fill="none" stroke="#a06050" stroke-width="1.6" stroke-linecap="round"/>`
      : `<path d="M${cx - 12} 76 Q${cx} 85 ${cx + 12} 76" fill="#6a3030"/><path d="M${cx - 10} 77 L${cx + 10} 77" stroke="#e8d0c8" stroke-width="1.1"/>`;

    const earRx = s.ear ? 5.5 : 4.8;

    return `<svg class="cartoon-face-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${size}" height="${Math.round(size * H / W)}">
      <defs>
        <linearGradient id="sk${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${s.skin}"/>
          <stop offset="100%" stop-color="${s.skinMid}"/>
        </linearGradient>
        <linearGradient id="jr${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2c2c2c"/>
          <stop offset="100%" stop-color="#121212"/>
        </linearGradient>
      </defs>
      <path d="M10 92 C20 78 30 80 38 84 L50 86 L62 84 C70 80 80 78 90 92 L96 120 L4 120 Z" fill="url(#jr${uid})"/>
      <path d="M38 84 L50 78 L62 84" fill="#1a1a1a"/>
      <path d="M38 84 Q50 92 62 84" fill="none" stroke="#d4af37" stroke-width="2"/>
      <path d="M14 96 L24 88" stroke="#d4af37" stroke-width="2"/>
      <path d="M86 96 L76 88" stroke="#d4af37" stroke-width="2"/>
      <circle cx="30" cy="102" r="9" fill="#d4af37"/>
      <text x="30" y="106" text-anchor="middle" font-size="11" font-weight="700" fill="#111" font-family="system-ui,sans-serif">F</text>
      <path d="M40 80 C42 90 58 90 60 80 L58 94 L42 94 Z" fill="url(#sk${uid})"/>
      <ellipse cx="20" cy="52" rx="${earRx}" ry="8" fill="${s.skinMid}" stroke="${s.skinSh}" stroke-width="0.6"/>
      <ellipse cx="80" cy="52" rx="${earRx}" ry="8" fill="${s.skinMid}" stroke="${s.skinSh}" stroke-width="0.6"/>
      <ellipse cx="${cx}" cy="50" rx="30" ry="34" fill="url(#sk${uid})"/>
      <ellipse cx="32" cy="58" rx="8" ry="6" fill="${s.skinSh}" opacity="0.12"/>
      <ellipse cx="68" cy="58" rx="8" ry="6" fill="${s.skinSh}" opacity="0.12"/>
      <g>${hairPaths(s, cx)}</g>
      <path d="M${cx - 10} 24 Q${cx} 18 ${cx + 14} 26" stroke="rgba(255,255,255,0.12)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M${cx - 18} 44 Q${cx - 10} 39 ${cx - 4} 44" fill="none" stroke="${s.hair}" stroke-width="${browW}" stroke-linecap="round"/>
      <path d="M${cx + 4} 44 Q${cx + 10} 39 ${cx + 18} 44" fill="none" stroke="${s.hair}" stroke-width="${browW}" stroke-linecap="round"/>
      <ellipse cx="${cx - 10}" cy="52" rx="6" ry="4.6" fill="#faf8f6"/>
      <ellipse cx="${cx + 10}" cy="52" rx="6" ry="4.6" fill="#faf8f6"/>
      <circle cx="${cx - 9.5}" cy="52" r="2.8" fill="${s.eye}"/>
      <circle cx="${cx + 10.5}" cy="52" r="2.8" fill="${s.eye}"/>
      <circle cx="${cx - 9.5}" cy="52" r="1.25" fill="#111"/>
      <circle cx="${cx + 10.5}" cy="52" r="1.25" fill="#111"/>
      <circle cx="${cx - 8.6}" cy="51" r="0.7" fill="#fff" opacity="0.9"/>
      <circle cx="${cx + 11.4}" cy="51" r="0.7" fill="#fff" opacity="0.9"/>
      ${nose}
      ${mouth}
      ${facialPaths(s, cx)}
    </svg>`;
  }

  function faceHTML(id, size, extraClass) {
    size = size || 56;
    const isMgr = id === 'manager' || id === 'mgr';
    const s = isMgr ? getManagerFace() : seedFrom(id);
    const h = Math.round(size * 120 / 100);
    return `<div class="cartoon-face ${extraClass || ''}" style="width:${size}px;height:${h}px">${drawFace(s, size)}</div>`;
  }

  global.faceHTML = faceHTML;
  global.seedFrom = seedFrom;
  global.drawFace = drawFace;
  global.getManagerFace = getManagerFace;
  global.saveManagerFace = saveManagerFace;
  global.hashId = hashId;
})(window);
