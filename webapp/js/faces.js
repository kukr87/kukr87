/* Rich cartoon faces: many hairstyles, noses, ears, mouths, facial hair, calm/smile expressions */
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
    ['#f7d7c0', '#efc4a4', '#e0b08c'],
    ['#f0c8a8', '#e0b490', '#d0a078'],
    ['#e8bc98', '#d4a880', '#c09068'],
    ['#d4a070', '#c09060', '#a87850'],
    ['#f5d0b0', '#e8bc9a', '#d4a888'],
    ['#c99068', '#b88058', '#a07048'],
    ['#a87850', '#966840', '#805838']
  ];
  const HAIRS = ['#1a1210', '#2a1c14', '#3a281c', '#121212', '#4a3424', '#5c4030', '#0e0e0e', '#6b4e32', '#3d2a18'];
  const EYES = ['#3a2818', '#1e3550', '#2a4022', '#222', '#4a3828', '#2a4060', '#5a4030'];
  const BG = ['#c5daf0', '#d0e8d0', '#f0e8c8', '#e8d8f0', '#d8eaf0', '#f0dcd0', '#e0e8f0'];

  function seedFrom(id) {
    let h = hashId(id);
    const n = () => { h = rnd(h); return h; };
    const sk = pick(n(), SKINS);
    return {
      skin: sk[0], skinMid: sk[1], skinSh: sk[2],
      hair: pick(n(), HAIRS),
      eye: pick(n(), EYES),
      bg: pick(n(), BG),
      hairStyle: n() % 12,
      facial: n() % 8,
      brow: n() % 3,
      nose: n() % 5,
      mouth: n() % 6,
      ear: n() % 3,
      express: n() % 4 // 0 neutral, 1 soft smile, 2 happy, 3 thoughtful (not angry)
    };
  }

  function getManagerFace() {
    try {
      const raw = localStorage.getItem('fav_manager_face');
      if (raw) {
        const f = JSON.parse(raw);
        if (!f.skinMid) { f.skinMid = f.skin; f.skinSh = f.skin; }
        if (f.express == null) f.express = 1;
        if (f.mouth == null) f.mouth = 1;
        return f;
      }
    } catch {}
    return {
      skin: '#f7d7c0', skinMid: '#efc4a4', skinSh: '#e0b08c',
      hair: '#2a1c14', eye: '#3a2818', bg: '#c5daf0',
      hairStyle: 1, facial: 0, brow: 1, nose: 1, mouth: 1, ear: 1, express: 1
    };
  }
  function saveManagerFace(cfg) { localStorage.setItem('fav_manager_face', JSON.stringify(cfg)); }

  function hairPaths(s, cx) {
    const c = s.hair;
    // scalp base always on head
    const scalp = `<ellipse cx="${cx}" cy="32" rx="28" ry="16" fill="${c}"/>`;
    const styles = {
      0: scalp + `<path d="M${cx-28} 40 C${cx-30} 26 ${cx-14} 16 ${cx} 14 C${cx+14} 16 ${cx+30} 26 ${cx+28} 40 L${cx+24} 36 C${cx+22} 26 ${cx+12} 22 ${cx} 22 C${cx-12} 22 ${cx-22} 26 ${cx-24} 36 Z" fill="${c}"/>`,
      1: scalp + `<path d="M${cx-28} 42 C${cx-28} 26 ${cx-10} 14 ${cx+4} 14 C${cx+20} 16 ${cx+30} 28 ${cx+28} 44 C${cx+24} 32 ${cx+12} 24 ${cx} 24 C${cx-14} 24 ${cx-24} 32 ${cx-26} 42 Z" fill="${c}"/>`,
      2: scalp + `<path d="M${cx-26} 40 C${cx-24} 26 ${cx-8} 16 ${cx} 14 C${cx+8} 16 ${cx+24} 26 ${cx+26} 40 L${cx+20} 36 C${cx+16} 26 ${cx+8} 22 ${cx} 22 C${cx-8} 22 ${cx-16} 26 ${cx-20} 36 Z" fill="${c}"/>
         <path d="M${cx-16} 24 L${cx-12} 10 L${cx-6} 24 L${cx} 8 L${cx+6} 24 L${cx+12} 10 L${cx+16} 24" fill="${c}"/>`,
      3: scalp + `<path d="M${cx-30} 44 C${cx-34} 28 ${cx-16} 12 ${cx} 10 C${cx+16} 12 ${cx+34} 28 ${cx+30} 44 C${cx+32} 34 ${cx+18} 22 ${cx} 20 C${cx-18} 22 ${cx-32} 34 ${cx-30} 44 Z" fill="${c}"/>
         <path d="M${cx-30} 46 Q${cx-34} 60 ${cx-26} 72" fill="${c}"/><path d="M${cx+30} 46 Q${cx+34} 60 ${cx+26} 72" fill="${c}"/>`,
      4: `<path d="M${cx-30} 46 C${cx-34} 26 ${cx-14} 8 ${cx} 6 C${cx+14} 8 ${cx+34} 26 ${cx+30} 46 L${cx+32} 88 C${cx+26} 66 ${cx+14} 54 ${cx} 54 C${cx-14} 54 ${cx-26} 66 ${cx-32} 88 Z" fill="${c}"/><ellipse cx="${cx}" cy="30" rx="30" ry="18" fill="${c}"/>`,
      5: `<ellipse cx="${cx}" cy="34" rx="27" ry="15" fill="${c}" opacity="0.95"/><path d="M${cx-28} 44 Q${cx} 28 ${cx+28} 44" fill="${c}"/>`,
      6: `<path d="M${cx-26} 40 C${cx-24} 28 ${cx-12} 24 ${cx-4} 26" fill="${c}"/><path d="M${cx+4} 26 C${cx+12} 24 ${cx+24} 28 ${cx+26} 40" fill="${c}"/>
         <path d="M${cx-28} 42 C${cx-26} 34 ${cx-14} 30 ${cx-6} 32" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>
         <path d="M${cx+6} 32 C${cx+14} 30 ${cx+26} 34 ${cx+28} 42" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
      7: scalp + `<ellipse cx="${cx}" cy="28" rx="30" ry="20" fill="${c}"/><path d="M${cx-32} 46 C${cx-34} 28 ${cx-16} 10 ${cx} 8 C${cx+16} 10 ${cx+34} 28 ${cx+32} 46 L${cx+28} 50 C${cx+26} 36 ${cx+14} 28 ${cx} 28 C${cx-14} 28 ${cx-26} 36 ${cx-28} 50 Z" fill="${c}"/>`,
      8: scalp + `<path d="M${cx-22} 36 C${cx-20} 22 ${cx-6} 14 ${cx+8} 16 C${cx+22} 18 ${cx+28} 30 ${cx+26} 42" fill="${c}"/>
         <path d="M${cx-28} 44 C${cx-26} 30 ${cx-12} 20 ${cx} 22 C${cx+4} 18 ${cx+10} 20 ${cx+12} 28" fill="${c}"/>`, // undercut side
      9: scalp + `<path d="M${cx-28} 40 Q${cx} 18 ${cx+28} 40" fill="${c}"/><path d="M${cx-20} 28 L${cx-18} 14 L${cx-12} 26 L${cx-6} 12 L${cx} 26 L${cx+6} 12 L${cx+12} 26 L${cx+18} 14 L${cx+20} 28" fill="${c}"/>`, // messy
      10: scalp + `<path d="M${cx-28} 42 C${cx-26} 24 ${cx-8} 14 ${cx} 14 C${cx+8} 14 ${cx+26} 24 ${cx+28} 42" fill="${c}"/>
          <path d="M${cx-8} 16 C${cx} 8 ${cx+16} 14 ${cx+20} 28" fill="${c}"/>`, // pompadour-ish
      11: scalp + `<path d="M${cx-30} 44 C${cx-28} 26 ${cx-10} 12 ${cx} 12 C${cx+10} 12 ${cx+28} 26 ${cx+30} 44" fill="${c}"/>
          <path d="M${cx-32} 48 C${cx-36} 58 ${cx-30} 68 ${cx-24} 72" fill="${c}"/><path d="M${cx+32} 48 C${cx+36} 58 ${cx+30} 68 ${cx+24} 72" fill="${c}"/>` // afro-ish volume
    };
    return styles[s.hairStyle] || styles[0];
  }

  function facialPaths(s, cx) {
    const c = s.hair;
    switch (s.facial) {
      case 0: return '';
      case 1: { // light stubble
        let d = '';
        for (let i = 0; i < 40; i++) d += `<circle cx="${cx-16+(i*13)%32}" cy="${66+(i*7)%18}" r="0.55" fill="${c}" opacity="0.38"/>`;
        return d;
      }
      case 2: // neat mustache
        return `<path d="M${cx-13} 70 C${cx-9} 74 ${cx-4} 76 ${cx} 74 C${cx+4} 76 ${cx+9} 74 ${cx+13} 70 C${cx+9} 73 ${cx+4} 74 ${cx} 73 C${cx-4} 74 ${cx-9} 73 ${cx-13} 70 Z" fill="${c}"/>`;
      case 3: // handlebar soft
        return `<path d="M${cx-16} 70 C${cx-10} 76 ${cx-4} 76 ${cx} 74 C${cx+4} 76 ${cx+10} 76 ${cx+16} 70 C${cx+12} 68 ${cx+14} 66 ${cx+16} 64" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M${cx-16} 70 C${cx-12} 68 ${cx-14} 66 ${cx-16} 64" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M${cx-10} 72 C${cx-4} 75 ${cx+4} 75 ${cx+10} 72" fill="${c}"/>`;
      case 4: // goatee
        return `<path d="M${cx-11} 70 C${cx-6} 74 ${cx+6} 74 ${cx+11} 70" fill="${c}" opacity="0.9"/>
                <path d="M${cx-5} 74 C${cx-3} 72 ${cx+3} 72 ${cx+5} 74 C${cx+6} 82 ${cx+3} 90 ${cx} 92 C${cx-3} 90 ${cx-6} 82 ${cx-5} 74 Z" fill="${c}"/>`;
      case 5: // short beard
        return `<path d="M${cx-22} 62 C${cx-24} 74 ${cx-12} 86 ${cx} 88 C${cx+12} 86 ${cx+24} 74 ${cx+22} 62 C${cx+18} 68 ${cx+10} 74 ${cx} 74 C${cx-10} 74 ${cx-18} 68 ${cx-22} 62 Z" fill="${c}"/>`;
      case 6: // full beard
        return `<path d="M${cx-24} 58 C${cx-28} 74 ${cx-14} 92 ${cx} 94 C${cx+14} 92 ${cx+28} 74 ${cx+24} 58 C${cx+20} 66 ${cx+12} 76 ${cx} 76 C${cx-12} 76 ${cx-20} 66 ${cx-24} 58 Z" fill="${c}"/>
                <path d="M${cx-14} 68 C${cx-8} 72 ${cx+8} 72 ${cx+14} 68" fill="${c}"/>`;
      case 7: // soul patch + thin mustache
        return `<path d="M${cx-10} 70 C${cx-4} 74 ${cx+4} 74 ${cx+10} 70" fill="${c}"/>
                <ellipse cx="${cx}" cy="84" rx="3.5" ry="5" fill="${c}"/>`;
      default: return '';
    }
  }

  function nosePath(s, cx) {
    const sh = s.skinSh || s.skin;
    switch (s.nose) {
      case 0: return `<path d="M${cx-2} 54 C${cx-3} 62 ${cx-4} 66 ${cx-1} 68 C${cx} 69 ${cx+1} 69 ${cx+2} 68 C${cx+4} 66 ${cx+3} 62 ${cx+2} 54" fill="${s.skinMid}" stroke="${sh}" stroke-width="0.6"/>`;
      case 1: return `<path d="M${cx-1} 54 C${cx-2} 62 ${cx-2} 67 ${cx} 69 C${cx+2} 67 ${cx+2} 62 ${cx+1} 54" fill="none" stroke="${sh}" stroke-width="1.2" stroke-linecap="round"/>`;
      case 2: return `<ellipse cx="${cx}" cy="66" rx="4.5" ry="2.2" fill="${sh}" opacity="0.35"/><path d="M${cx} 54 L${cx} 65" stroke="${sh}" stroke-width="1.1" stroke-linecap="round"/>`;
      case 3: return `<path d="M${cx} 54 C${cx-4} 62 ${cx-5} 68 ${cx-2} 70 C${cx} 71 ${cx+2} 70 ${cx+5} 68 C${cx+4} 62 ${cx} 54 ${cx} 54" fill="${s.skinMid}" stroke="${sh}" stroke-width="0.7"/>`;
      default: return `<path d="M${cx-1} 55 L${cx-2} 66 Q${cx} 69 ${cx+2} 66 L${cx+1} 55" fill="none" stroke="${sh}" stroke-width="1.1"/>`;
    }
  }

  function mouthPath(s, cx) {
    // express overrides mild anger - always soft/neutral/happy
    const e = s.express != null ? s.express : 1;
    if (e === 0) return `<path d="M${cx-9} 78 Q${cx} 80 ${cx+9} 78" fill="none" stroke="#a06050" stroke-width="1.5" stroke-linecap="round"/>`;
    if (e === 1) return `<path d="M${cx-11} 77 Q${cx} 83 ${cx+11} 77" fill="none" stroke="#a06050" stroke-width="1.6" stroke-linecap="round"/>`;
    if (e === 2) return `<path d="M${cx-12} 76 Q${cx} 86 ${cx+12} 76" fill="#c07070" stroke="#8a4040" stroke-width="0.8"/><path d="M${cx-10} 77 L${cx+10} 77" stroke="#f0d8d0" stroke-width="1"/>`;
    // thoughtful soft
    return `<path d="M${cx-8} 79 Q${cx} 78 ${cx+10} 80" fill="none" stroke="#a06050" stroke-width="1.5" stroke-linecap="round"/>`;
  }

  function drawFace(s, size) {
    const W = 100, H = 120, cx = 50;
    const uid = 'f' + hashId(JSON.stringify(s) + size).toString(36);
    const browLift = s.brow === 0 ? 0 : s.brow === 1 ? -2 : -1;
    const earR = 4.2 + (s.ear || 0) * 0.8;

    return `<svg class="cartoon-face-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${size}" height="${Math.round(size * H / W)}">
      <defs>
        <linearGradient id="sk${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${s.skin}"/><stop offset="100%" stop-color="${s.skinMid || s.skin}"/>
        </linearGradient>
        <linearGradient id="jr${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2e2e2e"/><stop offset="100%" stop-color="#141414"/>
        </linearGradient>
      </defs>
      <rect width="100" height="120" fill="${s.bg || '#c5daf0'}"/>
      <path d="M10 94 C22 80 32 82 40 86 L50 88 L60 86 C68 82 78 80 90 94 L96 120 L4 120 Z" fill="url(#jr${uid})"/>
      <path d="M40 86 L50 80 L60 86" fill="#1a1a1a"/>
      <path d="M40 86 Q50 94 60 86" fill="none" stroke="#d4af37" stroke-width="1.8"/>
      <circle cx="28" cy="104" r="8" fill="#d4af37"/>
      <text x="28" y="108" text-anchor="middle" font-size="10" font-weight="700" fill="#111" font-family="system-ui,sans-serif">F</text>
      <path d="M42 82 C44 92 56 92 58 82 L56 96 L44 96 Z" fill="url(#sk${uid})"/>
      <ellipse cx="20" cy="54" rx="${earR}" ry="8" fill="${s.skinMid || s.skin}" stroke="${s.skinSh || s.skin}" stroke-width="0.5"/>
      <ellipse cx="80" cy="54" rx="${earR}" ry="8" fill="${s.skinMid || s.skin}" stroke="${s.skinSh || s.skin}" stroke-width="0.5"/>
      <ellipse cx="${cx}" cy="52" rx="30" ry="34" fill="url(#sk${uid})"/>
      <ellipse cx="34" cy="60" rx="7" ry="5" fill="${s.skinSh || s.skin}" opacity="0.1"/>
      <ellipse cx="66" cy="60" rx="7" ry="5" fill="${s.skinSh || s.skin}" opacity="0.1"/>
      ${hairPaths(s, cx)}
      <path d="M${cx-10} 22 Q${cx} 16 ${cx+12} 24" stroke="rgba(255,255,255,0.15)" stroke-width="2" fill="none"/>
      <path d="M${cx-16} ${46+browLift} Q${cx-10} ${42+browLift} ${cx-4} ${46+browLift}" fill="none" stroke="${s.hair}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M${cx+4} ${46+browLift} Q${cx+10} ${42+browLift} ${cx+16} ${46+browLift}" fill="none" stroke="${s.hair}" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="${cx-10}" cy="54" rx="6" ry="4.8" fill="#faf8f6"/>
      <ellipse cx="${cx+10}" cy="54" rx="6" ry="4.8" fill="#faf8f6"/>
      <circle cx="${cx-9.5}" cy="54.2" r="2.6" fill="${s.eye}"/>
      <circle cx="${cx+10.5}" cy="54.2" r="2.6" fill="${s.eye}"/>
      <circle cx="${cx-9.5}" cy="54.2" r="1.15" fill="#111"/>
      <circle cx="${cx+10.5}" cy="54.2" r="1.15" fill="#111"/>
      <circle cx="${cx-8.7}" cy="53.2" r="0.65" fill="#fff"/>
      <circle cx="${cx+11.3}" cy="53.2" r="0.65" fill="#fff"/>
      ${nosePath(s, cx)}
      ${mouthPath(s, cx)}
      ${facialPaths(s, cx)}
    </svg>`;
  }

  function faceHTML(id, size, extraClass) {
    size = size || 56;
    const isMgr = id === 'manager' || id === 'mgr';
    const s = isMgr ? getManagerFace() : seedFrom(id);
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
