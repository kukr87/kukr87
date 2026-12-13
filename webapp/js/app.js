
// faceHTML fallback if faces.js not loaded yet
if (typeof faceHTML !== 'function') {
  function faceHTML(id, size) {
    size = size || 40;
    return `<div class="cartoon-face" style="width:${size}px;height:${Math.round(size*1.2)}px;background:#ddd;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:10px">${id}</div>`;
  }
  function getManagerFace(){ return {}; }
  function saveManagerFace(){}
}
// Favourite Football Manager — v0.3.0

const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0a0a0a');
    tg.setBackgroundColor('#0a0a0a');
}

// ========== API / AUTH ==========
function getToken() {
    return localStorage.getItem('fav_token') || '';
}

async function apiGet(path) {
    const r = await fetch(path, {
        credentials: 'include',
        headers: getToken() ? { Authorization: 'Bearer ' + getToken() } : {},
    });
    if (r.status === 401) {
        location.href = '/login';
        throw new Error('unauthorized');
    }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.detail || 'Ошибка API');
    return data;
}

async function apiPost(path, body) {
    const r = await fetch(path, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(getToken() ? { Authorization: 'Bearer ' + getToken() } : {}),
        },
        body: JSON.stringify(body || {}),
    });
    if (r.status === 401) {
        location.href = '/login';
        throw new Error('unauthorized');
    }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'Ошибка API');
    return data;
}

let currentUser = null;

async function ensureAuth() {
    try {
        currentUser = await apiGet('/api/auth/me');
        return currentUser;
    } catch {
        location.href = '/login';
        return null;
    }
}

async function loadGameData() {
    const [club, squad, staff] = await Promise.all([
        apiGet('/api/club'),
        apiGet('/api/squad'),
        apiGet('/api/staff'),
    ]);
    demo.club.name = club.name;
    demo.club.balance = club.balance;
    demo.club.division = club.division;
    demo.club.season = club.season;
    stadiumState = club.stadium || stadiumState;
    if (club.settings) {
        if (club.settings.lang) lang = club.settings.lang;
        if (club.settings.theme) theme = club.settings.theme;
        document.body.dataset.theme = theme;
document.body.classList.add('ht-theme');
updateManagerBadge();
    }
    demo.squad = squad.map(p => ({
        id: p.id,
        pos: p.pos,
        name: p.name,
        nameEn: p.nameEn,
        age: p.age,
        rating: p.rating,
        form: p.form,
        skills: p.skills || {},
        listed: !!p.listed,
        photoSeed: p.photoSeed,
    }));
    demo.staff = staff.map(s => ({
        id: s.id,
        key: s.key,
        name: s.name,
        nameEn: s.nameEn,
        skill: s.skill,
        salary: s.salary,
        hired: s.hired,
        cost: s.cost,
    }));
    listedTransfers = demo.squad.filter(p => p.listed).map(p => p.id);
    updateBalanceUI();
}

// Line icons (SVG stroke)
const ICONS = {
    home: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
    squad: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><circle cx="16" cy="9" r="2.5"/><path d="M2 19c0-3 3-5 7-5s7 2 7 5"/><path d="M15 14.5c2.5.3 5 1.8 5 4.5"/></svg>',
    matches: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/><path d="M3.5 9.5h17M3.5 14.5h17"/></svg>',
    table: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h10"/><circle cx="18" cy="18" r="2"/></svg>',
    transfers: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 7h11l-3-3M17 17H6l3 3"/><path d="M18 7v4M6 13v4"/></svg>',
    finance: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/><circle cx="8" cy="14" r="1.2"/></svg>',
    stadium: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="12" rx="9" ry="5"/><path d="M3 12v3c0 2.5 4 4.5 9 4.5s9-2 9-4.5v-3"/><path d="M12 7v10"/></svg>',
    staff: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/></svg>',
    settings: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    admin: '<svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l8 4v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V7l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
};



// ========== PERSISTED SETTINGS ==========
const store = {
    get(key, def) {
        try {
            const v = localStorage.getItem('fav_' + key);
            return v != null ? JSON.parse(v) : def;
        } catch { return def; }
    },
    set(key, val) {
        try { localStorage.setItem('fav_' + key, JSON.stringify(val)); } catch {}
    }
};

let lang = store.get('lang', 'ru');
let theme = store.get('theme', 'gold');
let listedTransfers = store.get('listed', []); // player ids
let stadiumState = store.get('stadium', {
    standard: 12000,
    comfort: 4500,
    vip: 2000,
    parking: 1,
    shop: 1,
    training: 1
});

// ========== i18n ==========
const i18n = {
    ru: {
        home: 'Главная', squad: 'Состав', matches: 'Матчи', table: 'Таблица',
        transfers: 'Трансферы', finance: 'Финансы', stadium: 'Стадион',
        staff: 'Персонал', settings: 'Настройки',
        division: 'Дивизион 1', season: 'Сезон 1',
        place: 'Место', points: 'Очки', scored: 'Забито', conceded: 'Пропущено',
        nextMatch: 'Следующий матч', quickActions: 'Быстрые действия',
        watchDemo: 'Смотреть демо-матч',
        squadTitle: 'Состав клуба · 23 игрока',
        years: 'лет', form: 'Форма',
        pace: 'Темп', shoot: 'Удар', pass: 'Пас', def: 'Защ', phys: 'Физ', skill: 'Тех',
        demoMatch: 'Демо-матч · Favourite FC — Динамо',
        startMatch: '▶ Запустить матч', runningMatch: '● Идёт матч...', restartMatch: '▶ Перезапустить',
        commentator: 'Комментатор',
        matchHint: 'Нажмите «Запустить матч», чтобы начать демо (ускоренный режим ~6 мин ≈ 90\').',
        lastResults: 'Последние результаты',
        leagueTable: 'Турнирная таблица', team: 'Команда', played: 'И', pts: 'О',
        transferMarket: 'Трансферный рынок', yourListings: 'Ваши игроки на трансфере',
        listPlayer: 'Выставить', unlist: 'Снять', listed: 'На трансфере',
        noListings: 'Нет игроков на трансфере. Выставьте игрока из состава ниже.',
        searchPlayers: 'Искать игроков',
        balance: 'Баланс', week: 'Неделя', incomeExpense: 'Доходы / Расходы',
        tickets: 'Билеты', salaries: 'Зарплаты', sponsors: 'Спонсоры', lastMatch: 'Последний матч',
        stadiumName: 'Стадион «Favourite Arena»', capacity: 'Вместимость', occupancy: 'Заполняемость',
        stands: 'Трибуны', standard: 'Обычные', comfort: 'Комфорт', vip: 'VIP',
        expand: 'Расширить', infrastructure: 'Инфраструктура',
        parking: 'Парковка', shop: 'Магазин', trainingGround: 'База',
        upgrade: 'Улучшить', level: 'Ур.',
        staffTitle: 'Персонал клуба', hire: 'Нанять', employed: 'В штате',
        director: 'Директор', manager: 'Менеджер', psychologist: 'Психолог',
        doctor: 'Врач', scout: 'Скаут', coach: 'Тренер', physio: 'Физиотерапевт',
        notifications: 'Уведомления', language: 'Язык', themeLabel: 'Тема',
        themeGold: 'Чёрно-золотая', themeMono: 'Чёрно-белая',
        about: 'О приложении', aboutText: 'Favourite — оригинальный футбольный менеджер.',
        version: 'Версия 0.3.0', demoData: 'Все данные демонстрационные.',
        championship: 'Чемпионат', win: 'Победа', draw: 'Ничья',
        cartoonNote: 'Мульт-портрет',
        sk_gk: 'Вратарь', sk_def: 'Защита', sk_mid: 'Полузащита', sk_att: 'Нападение',
        sk_set: 'Стандарты', sk_wing: 'Фланг', sk_pass: 'Пас',
        manager: 'Менеджер', lineup: 'Установка', saveFace: 'Сохранить лицо',
        mail: 'Почта', forum: 'Форум', training: 'Тренировка',
        inbox: 'Входящие', compose: 'Написать', send: 'Отправить',
        gf: 'ЗГ', ga: 'ПГ', gd: 'РМ',
        pickPlayer: 'Выбор игрока', emptySlot: 'Пусто',

        maxLevel: 'Макс.', cost: 'Стоимость'
    },
    en: {
        home: 'Home', squad: 'Squad', matches: 'Matches', table: 'Table',
        transfers: 'Transfers', finance: 'Finance', stadium: 'Stadium',
        staff: 'Staff', settings: 'Settings',
        division: 'Division 1', season: 'Season 1',
        place: 'Place', points: 'Points', scored: 'Scored', conceded: 'Conceded',
        nextMatch: 'Next match', quickActions: 'Quick actions',
        watchDemo: 'Watch demo match',
        squadTitle: 'Squad · 23 players',
        years: 'y.o.', form: 'Form',
        pace: 'Pace', shoot: 'Shoot', pass: 'Pass', def: 'Def', phys: 'Phys', skill: 'Tech',
        demoMatch: 'Demo match · Favourite FC — Dinamo',
        startMatch: '▶ Start match', runningMatch: '● Match live...', restartMatch: '▶ Restart',
        commentator: 'Commentator',
        matchHint: 'Press «Start match» for the demo (fast mode ~6 min ≈ 90\').',
        lastResults: 'Recent results',
        leagueTable: 'League table', team: 'Team', played: 'P', pts: 'Pts',
        transferMarket: 'Transfer market', yourListings: 'Your players for sale',
        listPlayer: 'List', unlist: 'Unlist', listed: 'Listed',
        noListings: 'No players listed. List a player from the squad below.',
        searchPlayers: 'Search players',
        balance: 'Balance', week: 'Week', incomeExpense: 'Income / Expenses',
        tickets: 'Tickets', salaries: 'Salaries', sponsors: 'Sponsors', lastMatch: 'Last match',
        stadiumName: 'Favourite Arena', capacity: 'Capacity', occupancy: 'Occupancy',
        stands: 'Stands', standard: 'Standard', comfort: 'Comfort', vip: 'VIP',
        expand: 'Expand', infrastructure: 'Infrastructure',
        parking: 'Parking', shop: 'Club shop', trainingGround: 'Training base',
        upgrade: 'Upgrade', level: 'Lv.',
        staffTitle: 'Club staff', hire: 'Hire', employed: 'On staff',
        director: 'Director', manager: 'Manager', psychologist: 'Psychologist',
        doctor: 'Doctor', scout: 'Scout', coach: 'Coach', physio: 'Physio',
        notifications: 'Notifications', language: 'Language', themeLabel: 'Theme',
        themeGold: 'Black & Gold', themeMono: 'Black & White',
        about: 'About', aboutText: 'Favourite — original football manager.',
        version: 'Version 0.3.0', demoData: 'All data is demo.',
        championship: 'League', win: 'Win', draw: 'Draw',
        cartoonNote: 'Cartoon portrait',
        sk_gk: 'GK', sk_def: 'Defence', sk_mid: 'Midfield', sk_att: 'Attack',
        sk_set: 'Set pieces', sk_wing: 'Flank', sk_pass: 'Pass',
        manager: 'Manager', lineup: 'Lineup', saveFace: 'Save face',
        mail: 'Mail', forum: 'Forum', training: 'Training',
        inbox: 'Inbox', compose: 'Compose', send: 'Send',
        gf: 'GF', ga: 'GA', gd: 'GD',
        pickPlayer: 'Pick player', emptySlot: 'Empty',

        maxLevel: 'Max', cost: 'Cost'
    }
};

function t(key) {
    return (i18n[lang] && i18n[lang][key]) || i18n.ru[key] || key;
}

// ========== SKILLS (new) ==========
const SKILL_KEYS = ['gk','def','mid','att','set','wing','pass'];
function skillLabel(k) {
    const map = { gk:'sk_gk', def:'sk_def', mid:'sk_mid', att:'sk_att', set:'sk_set', wing:'sk_wing', pass:'sk_pass' };
    return t(map[k] || k);
}
/** Small square digit scale 0-99 displayed as 10 cells */
function skillSquares(val) {
    const v = Math.max(0, Math.min(99, Number(val) || 0));
    const filled = Math.round(v / 10);
    return `<div class="sq-row" title="${v}"><span class="sq-num">${v}</span>${Array.from({length:10}, (_,i) =>
        `<span class="sq ${i < filled ? 'on' : ''}"></span>`).join('')}</div>`;
}
function skillsBlock(skills) {
    const sk = skills || {};
    return SKILL_KEYS.map(k => `
        <div class="skill-line">
            <span class="skill-name">${skillLabel(k)}</span>
            ${skillSquares(sk[k] || 0)}
        </div>`).join('');
}

// Lineup state 1 GK + 5 DEF + 5 MID + 3 ATT
const LINEUP_SLOTS = [
    { id: 'gk', role: 'gk', label: 'GK', skill: 'gk' },
    { id: 'd1', role: 'def', label: 'LB', skill: 'def' },
    { id: 'd2', role: 'def', label: 'CB', skill: 'def' },
    { id: 'd3', role: 'def', label: 'CB', skill: 'def' },
    { id: 'd4', role: 'def', label: 'CB', skill: 'def' },
    { id: 'd5', role: 'def', label: 'RB', skill: 'def' },
    { id: 'm1', role: 'mid', label: 'LM', skill: 'mid' },
    { id: 'm2', role: 'mid', label: 'CM', skill: 'mid' },
    { id: 'm3', role: 'mid', label: 'CDM', skill: 'mid' },
    { id: 'm4', role: 'mid', label: 'CM', skill: 'mid' },
    { id: 'm5', role: 'mid', label: 'RM', skill: 'mid' },
    { id: 'a1', role: 'att', label: 'LW', skill: 'att' },
    { id: 'a2', role: 'att', label: 'ST', skill: 'att' },
    { id: 'a3', role: 'att', label: 'RW', skill: 'att' },
];
let lineup = store.get('lineup', {});
let lineupPickSlot = null;

function bestPlayersFor(skillKey, limit) {
    return [...demo.squad].sort((a,b) => (b.skills[skillKey]||0) - (a.skills[skillKey]||0)).slice(0, limit || 8);
}




// ========== AUTH GATE (full website) ==========
async function ensureAuth() {
    // Allow Telegram WebApp without redirect
    if (window.Telegram?.WebApp?.initData) return true;
    const params = new URLSearchParams(location.search);
    if (params.get('auth')) {
        localStorage.setItem('fav_token', params.get('auth'));
        history.replaceState({}, '', '/');
    }
    try {
        const headers = {};
        const t = localStorage.getItem('fav_token');
        if (t) headers.Authorization = 'Bearer ' + t;
        const r = await fetch('/api/auth/me', { credentials: 'include', headers });
        const data = await r.json();
        if (data.user) {
            window.__user = data.user;
            return true;
        }
    } catch {}
    // stay on app in demo mode even without token (seed data works offline)
    return true;
}

// ========== DEMO DATA ==========
const demo = {
    club: {
        name: 'Favourite FC',
        balance: 12450000,
        division: 1,
        season: 1
    },
    squad: [
        { id: 1, pos: 'GK', name: 'Алексей Воронов', nameEn: 'Alexei Voronov', age: 28, rating: 78, form: 7, skills: { gk: 88, def: 40, mid: 30, att: 15, set: 55, wing: 20, pass: 50 } },
        { id: 2, pos: 'CB', name: 'Игорь Соколов', nameEn: 'Igor Sokolov', age: 31, rating: 75, form: 6, skills: { gk: 20, def: 84, mid: 45, att: 25, set: 60, wing: 35, pass: 55 } },
        { id: 3, pos: 'CB', name: 'Дмитрий Ковалёв', nameEn: 'Dmitry Kovalev', age: 24, rating: 72, form: 8, skills: { gk: 18, def: 80, mid: 50, att: 28, set: 58, wing: 40, pass: 60 } },
        { id: 4, pos: 'LB', name: 'Артём Лебедев', nameEn: 'Artem Lebedev', age: 26, rating: 71, form: 7, skills: { gk: 15, def: 72, mid: 55, att: 40, set: 50, wing: 78, pass: 68 } },
        { id: 5, pos: 'RB', name: 'Никита Орлов', nameEn: 'Nikita Orlov', age: 23, rating: 70, form: 6, skills: { gk: 15, def: 70, mid: 52, att: 38, set: 48, wing: 80, pass: 65 } },
        { id: 6, pos: 'CDM', name: 'Максим Белов', nameEn: 'Maxim Belov', age: 27, rating: 76, form: 8, skills: { gk: 22, def: 78, mid: 82, att: 45, set: 55, wing: 50, pass: 80 } },
        { id: 7, pos: 'CM', name: 'Павел Морозов', nameEn: 'Pavel Morozov', age: 25, rating: 74, form: 7, skills: { gk: 12, def: 55, mid: 84, att: 60, set: 58, wing: 55, pass: 85 } },
        { id: 8, pos: 'CM', name: 'Сергей Гришин', nameEn: 'Sergei Grishin', age: 29, rating: 73, form: 6, skills: { gk: 12, def: 58, mid: 80, att: 55, set: 52, wing: 50, pass: 82 } },
        { id: 9, pos: 'AM', name: 'Егор Волков', nameEn: 'Egor Volkov', age: 22, rating: 77, form: 9, skills: { gk: 10, def: 35, mid: 78, att: 75, set: 70, wing: 65, pass: 88 } },
        { id: 10, pos: 'LW', name: 'Кирилл Зайцев', nameEn: 'Kirill Zaitsev', age: 24, rating: 73, form: 7, skills: { gk: 8, def: 28, mid: 60, att: 72, set: 55, wing: 90, pass: 70 } },
        { id: 11, pos: 'RW', name: 'Андрей Крылов', nameEn: 'Andrei Krylov', age: 26, rating: 72, form: 6, skills: { gk: 8, def: 28, mid: 58, att: 74, set: 52, wing: 88, pass: 68 } },
        { id: 12, pos: 'ST', name: 'Роман Фёдоров', nameEn: 'Roman Fedorov', age: 29, rating: 79, form: 8, skills: { gk: 10, def: 25, mid: 50, att: 90, set: 78, wing: 55, pass: 60 } },
        { id: 13, pos: 'ST', name: 'Илья Новиков', nameEn: 'Ilya Novikov', age: 21, rating: 68, form: 7, skills: { gk: 8, def: 22, mid: 48, att: 78, set: 65, wing: 70, pass: 55 } },
        { id: 14, pos: 'GK', name: 'Владимир Петров', nameEn: 'Vladimir Petrov', age: 34, rating: 72, form: 5, skills: { gk: 82, def: 35, mid: 25, att: 12, set: 50, wing: 15, pass: 45 } },
        { id: 15, pos: 'CB', name: 'Олег Титов', nameEn: 'Oleg Titov', age: 22, rating: 67, form: 6, skills: { gk: 15, def: 76, mid: 48, att: 25, set: 55, wing: 38, pass: 52 } },
        { id: 16, pos: 'CM', name: 'Денис Смирнов', nameEn: 'Denis Smirnov', age: 20, rating: 65, form: 7, skills: { gk: 10, def: 48, mid: 72, att: 55, set: 50, wing: 55, pass: 74 } },
        { id: 17, pos: 'LW', name: 'Тимур Алиев', nameEn: 'Timur Aliev', age: 23, rating: 69, form: 8, skills: { gk: 8, def: 25, mid: 55, att: 68, set: 50, wing: 92, pass: 65 } },
        { id: 18, pos: 'RB', name: 'Ярослав Кузнецов', nameEn: 'Yaroslav Kuznetsov', age: 27, rating: 68, form: 5, skills: { gk: 12, def: 72, mid: 50, att: 35, set: 48, wing: 75, pass: 62 } },
        { id: 19, pos: 'AM', name: 'Артём Соловьёв', nameEn: 'Artem Solovyov', age: 19, rating: 66, form: 8, skills: { gk: 8, def: 30, mid: 74, att: 70, set: 60, wing: 60, pass: 80 } },
        { id: 20, pos: 'ST', name: 'Максим Ершов', nameEn: 'Maxim Ershov', age: 25, rating: 71, form: 7, skills: { gk: 10, def: 28, mid: 48, att: 84, set: 72, wing: 55, pass: 55 } },
        { id: 21, pos: 'CM', name: 'Игорь Листунов', nameEn: 'Igor Listunov', age: 24, rating: 74, form: 8, skills: { gk: 12, def: 58, mid: 82, att: 62, set: 55, wing: 55, pass: 86 } },
        { id: 22, pos: 'CB', name: 'Александр Белоус', nameEn: 'Alexander Belous', age: 27, rating: 76, form: 7, skills: { gk: 18, def: 88, mid: 52, att: 30, set: 62, wing: 40, pass: 60 } },
        { id: 23, pos: 'ST', name: 'Виталий Пимонов', nameEn: 'Vitaly Pimonov', age: 26, rating: 77, form: 8, skills: { gk: 10, def: 25, mid: 50, att: 88, set: 75, wing: 60, pass: 58 } }
    ],
    table: [
        { pos: 1,  team: 'Favourite FC', teamEn: 'Favourite FC', played: 10, w: 7, d: 2, l: 1, gf: 22, ga: 9,  pts: 23 },
        { pos: 2,  team: 'Спартак', teamEn: 'Spartak', played: 10, w: 7, d: 1, l: 2, gf: 20, ga: 11, pts: 22 },
        { pos: 3,  team: 'Динамо', teamEn: 'Dynamo', played: 10, w: 6, d: 3, l: 1, gf: 18, ga: 10, pts: 21 },
        { pos: 4,  team: 'ЦСКА', teamEn: 'CSKA', played: 10, w: 6, d: 2, l: 2, gf: 17, ga: 12, pts: 20 },
        { pos: 5,  team: 'Зенит', teamEn: 'Zenit', played: 10, w: 5, d: 3, l: 2, gf: 16, ga: 11, pts: 18 },
        { pos: 6,  team: 'Локомотив', teamEn: 'Lokomotiv', played: 10, w: 5, d: 2, l: 3, gf: 15, ga: 13, pts: 17 },
        { pos: 7,  team: 'Краснодар', teamEn: 'Krasnodar', played: 10, w: 4, d: 4, l: 2, gf: 14, ga: 12, pts: 16 },
        { pos: 8,  team: 'Ростов', teamEn: 'Rostov', played: 10, w: 4, d: 3, l: 3, gf: 13, ga: 13, pts: 15 },
        { pos: 9,  team: 'Рубин', teamEn: 'Rubin', played: 10, w: 3, d: 4, l: 3, gf: 12, ga: 14, pts: 13 },
        { pos: 10, team: 'Ахмат', teamEn: 'Akhmat', played: 10, w: 3, d: 3, l: 4, gf: 11, ga: 15, pts: 12 },
        { pos: 11, team: 'Сочи', teamEn: 'Sochi', played: 10, w: 3, d: 2, l: 5, gf: 10, ga: 16, pts: 11 },
        { pos: 12, team: 'Урал', teamEn: 'Ural', played: 10, w: 2, d: 4, l: 4, gf: 9, ga: 15, pts: 10 },
        { pos: 13, team: 'Крылья', teamEn: 'Krylia', played: 10, w: 2, d: 3, l: 5, gf: 8, ga: 16, pts: 9 },
        { pos: 14, team: 'Оренбург', teamEn: 'Orenburg', played: 10, w: 2, d: 2, l: 6, gf: 7, ga: 17, pts: 8 },
        { pos: 15, team: 'Факел', teamEn: 'Fakel', played: 10, w: 1, d: 3, l: 6, gf: 6, ga: 18, pts: 6 },
        { pos: 16, team: 'Пари НН', teamEn: 'Pari NN', played: 10, w: 1, d: 1, l: 8, gf: 5, ga: 20, pts: 4 }
    ],
    nextMatch: { home: 'Favourite FC', away: 'Динамо', awayEn: 'Dinamo', date: 'Сб, 14:00', dateEn: 'Sat, 14:00', competition: 'Чемпионат' },
    staff: [
        { id: 'dir', key: 'director', name: 'Виктор Орлов', nameEn: 'Viktor Orlov', hired: true, salary: 45000, skill: 82 },
        { id: 'mgr', key: 'manager', name: 'Андрей Семёнов', nameEn: 'Andrei Semenov', hired: true, salary: 38000, skill: 78 },
        { id: 'psy', key: 'psychologist', name: 'Мария Котова', nameEn: 'Maria Kotova', hired: false, salary: 22000, skill: 75, cost: 180000 },
        { id: 'doc', key: 'doctor', name: 'Игорь Васильев', nameEn: 'Igor Vasiliev', hired: true, salary: 28000, skill: 80 },
        { id: 'sct', key: 'scout', name: 'Павел Никитин', nameEn: 'Pavel Nikitin', hired: false, salary: 25000, skill: 77, cost: 220000 },
        { id: 'coh', key: 'coach', name: 'Сергей Левин', nameEn: 'Sergei Levin', hired: true, salary: 30000, skill: 76 },
        { id: 'phy', key: 'physio', name: 'Ольга Морозова', nameEn: 'Olga Morozova', hired: false, salary: 20000, skill: 74, cost: 150000 }
    ]
};

// Pitch positions 4-3-3
const pitchPositions = {
    GK: { left: 50, top: 92 }, LB: { left: 15, top: 75 }, CB1: { left: 35, top: 78 },
    CB2: { left: 65, top: 78 }, RB: { left: 85, top: 75 }, CDM: { left: 50, top: 62 },
    CM1: { left: 30, top: 52 }, CM2: { left: 70, top: 52 }, LW: { left: 18, top: 32 },
    ST: { left: 50, top: 22 }, RW: { left: 82, top: 32 },
    oGK: { left: 50, top: 8 }, oLB: { left: 85, top: 25 }, oCB1: { left: 65, top: 22 },
    oCB2: { left: 35, top: 22 }, oRB: { left: 15, top: 25 }, oCDM: { left: 50, top: 38 },
    oCM1: { left: 70, top: 48 }, oCM2: { left: 30, top: 48 }, oLW: { left: 82, top: 68 },
    oST: { left: 50, top: 78 }, oRW: { left: 18, top: 68 }
};

const matchEvents = [
    { min: 0, type: 'start', textRu: 'Судья даёт свисток! Матч Favourite FC — Динамо начался!', textEn: 'Kick-off! Favourite FC vs Dinamo is underway!' },
    { min: 8, type: 'chance', textRu: 'Зайцев на левом фланге уходит от защитника... удар! Мимо ворот.', textEn: 'Zaitsev beats his man on the left... shoots! Wide.' },
    { min: 14, type: 'goal', team: 'home', textRu: 'ГОООЛ! Фёдоров замыкает передачу Волкова! 1:0!', textEn: 'GOOOAL! Fedorov finishes Volkov\'s pass! 1-0!' },
    { min: 22, type: 'yellow', textRu: 'Жёлтая карточка Иванову (Динамо) за срыв атаки.', textEn: 'Yellow card to Ivanov (Dinamo) for a tactical foul.' },
    { min: 31, type: 'chance', textRu: 'Крылов с правого края навешивает — Ковалёв головой! Вратарь выносит.', textEn: 'Krylov crosses from the right — Kovalev heads! Keeper saves.' },
    { min: 38, type: 'goal', team: 'away', textRu: 'Голевая ошибка в центре! Смирнов (Динамо) бьёт точно — 1:1.', textEn: 'Mistake in midfield! Smirnov (Dinamo) slots it home — 1-1.' },
    { min: 45, type: 'half', textRu: 'Конец первого тайма. Счёт 1:1. Команды уходят на перерыв.', textEn: 'Half-time. Score 1-1. Teams head to the dressing rooms.' },
    { min: 46, type: 'second', textRu: 'Второй тайм! Favourite в атаке с первых секунд.', textEn: 'Second half! Favourite attack from the first whistle.' },
    { min: 53, type: 'yellow', textRu: 'Соколов получает жёлтую за жёсткий отбор в центре поля.', textEn: 'Sokolov booked for a hard challenge in midfield.' },
    { min: 61, type: 'chance', textRu: 'Волков с линии штрафной! Удар в штангу! Какой момент!', textEn: 'Volkov from the edge of the box! Hits the post! What a chance!' },
    { min: 67, type: 'goal', team: 'home', textRu: 'ГОООЛ! Волков подбирает отскок и пробивает в угол! 2:1!', textEn: 'GOOOAL! Volkov pounces on the rebound and slots it in! 2-1!' },
    { min: 74, type: 'sub', textRu: 'Замена: Новиков вместо Зайцева. Свежие ноги на фланге.', textEn: 'Substitution: Novikov on for Zaitsev. Fresh legs on the wing.' },
    { min: 81, type: 'chance', textRu: 'Динамо наседает. Угловой... удар головой — Воронов в броске!', textEn: 'Dinamo pile on. Corner... header — Voronov with a diving save!' },
    { min: 87, type: 'goal', team: 'home', textRu: 'ГОООЛ! Контратака! Новиков уходит один на один и кладёт в девятку! 3:1!', textEn: 'GOOOAL! Counter-attack! Novikov goes one-on-one and finds the top corner! 3-1!' },
    { min: 90, type: 'end', textRu: 'Финальный свисток! Favourite FC побеждает 3:1! Отличная игра!', textEn: 'Full time! Favourite FC win 3-1! Superb performance!' }
];


const demoMails = [
    { id: 1, from: 'Система', fromEn: 'System', subj: 'Добро пожаловать в Favourite FC', subjEn: 'Welcome to Favourite FC', body: 'Управляйте клубом, тренируйте игроков и пишите другим менеджерам.', unread: true, date: '13.12' },
    { id: 2, from: 'Менеджер Динамо', fromEn: 'Dynamo Manager', subj: 'Товарищеский матч?', subjEn: 'Friendly match?', body: 'Готовы сыграть дружеский матч на выходных?', unread: true, date: '12.12' },
    { id: 3, from: 'Лига', fromEn: 'League', subj: 'Расписание 6-го тура', subjEn: 'Matchday 6 schedule', body: 'Ваш матч против Спартака — суббота 18:00.', unread: false, date: '10.12' },
];
const demoForum = [
    { id: 1, user: 'IGOR87', team: 'Belogorie', league: 'II.3', flag: '🇷🇺', title: 'Как тренировать фланг?', replies: 12, date: '13.12' },
    { id: 2, user: 'AlexFC', team: 'Favourite FC', league: 'I', flag: '🇷🇺', title: 'Ищем соперника на sparring', replies: 5, date: '12.12' },
    { id: 3, user: 'CoachMax', team: 'Спартак', league: 'I', flag: '🇷🇺', title: 'Тактика 1-5-5-3', replies: 28, date: '11.12' },
    { id: 4, user: 'Nordic', team: 'Polar United', league: 'III.2', flag: '🇸🇪', title: 'Transfers market tips', replies: 9, date: '10.12' },
    { id: 5, user: 'RomaFan', team: 'Roma Academy', league: 'II.1', flag: '🇮🇹', title: 'Youth players development', replies: 15, date: '09.12' },
];
let trainingPlan = JSON.parse(localStorage.getItem('fav_training') || '{}');

const startingXI = [
    { key: 'GK', playerId: 1 }, { key: 'LB', playerId: 4 }, { key: 'CB1', playerId: 2 },
    { key: 'CB2', playerId: 3 }, { key: 'RB', playerId: 5 }, { key: 'CDM', playerId: 6 },
    { key: 'CM1', playerId: 7 }, { key: 'CM2', playerId: 8 }, { key: 'LW', playerId: 10 },
    { key: 'ST', playerId: 12 }, { key: 'RW', playerId: 11 }
];

const opponentXI = [
    { key: 'oGK', name: 'Кузнецов', nameEn: 'Kuznetsov', pos: 'GK' },
    { key: 'oLB', name: 'Иванов', nameEn: 'Ivanov', pos: 'LB' },
    { key: 'oCB1', name: 'Петров', nameEn: 'Petrov', pos: 'CB' },
    { key: 'oCB2', name: 'Сидоров', nameEn: 'Sidorov', pos: 'CB' },
    { key: 'oRB', name: 'Козлов', nameEn: 'Kozlov', pos: 'RB' },
    { key: 'oCDM', name: 'Морозов', nameEn: 'Morozov', pos: 'CDM' },
    { key: 'oCM1', name: 'Васильев', nameEn: 'Vasiliev', pos: 'CM' },
    { key: 'oCM2', name: 'Николаев', nameEn: 'Nikolaev', pos: 'CM' },
    { key: 'oLW', name: 'Смирнов', nameEn: 'Smirnov', pos: 'LW' },
    { key: 'oST', name: 'Алексеев', nameEn: 'Alekseev', pos: 'ST' },
    { key: 'oRW', name: 'Фёдоров', nameEn: 'Fedorov', pos: 'RW' }
];

// ========== REALISTIC PORTRAITS ==========
// Photo-like faces via seeded avatars + kit overlay (jersey color + logo)
/* faces from faces.js */


// ========== HELPERS ==========
function getPlayer(id) {
    return demo.squad.find(p => p.id === id);
}

function playerName(p) {
    return lang === 'en' ? (p.nameEn || p.name) : p.name;
}

function teamName(row) {
    return lang === 'en' ? (row.teamEn || row.team) : row.team;
}

function avatarColor(pos) {
    const map = {
        GK: '#1a5c3a', CB: '#2a4a6a', LB: '#2a4a6a', RB: '#2a4a6a',
        CDM: '#4a3a1a', CM: '#4a3a1a', AM: '#5a2a4a',
        LW: '#5a2a2a', RW: '#5a2a2a', ST: '#6a1a1a'
    };
    return map[pos] || '#333';
}

function skillBar(label, value) {
    const color = value >= 80 ? 'var(--success)' : value >= 65 ? 'var(--accent)' : 'var(--text-secondary)';
    return `
        <div class="skill-row">
            <span class="skill-label">${label}</span>
            <div class="skill-bar"><div class="skill-fill" style="width:${value}%;background:${color}"></div></div>
            <span class="skill-val">${value}</span>
        </div>`;
}

function formatMoney(n) {
    return n.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
}

function stadiumCapacity() {
    return stadiumState.standard + stadiumState.comfort + stadiumState.vip;
}

function isListed(id) {
    return listedTransfers.includes(id);
}

async function toggleListPlayer(id) {
    const next = !isListed(id);
    try {
        await apiPost('/api/players/' + id + '/list', { listed: next });
        if (next) listedTransfers = [...listedTransfers, id];
        else listedTransfers = listedTransfers.filter(x => x !== id);
        const p = demo.squad.find(x => x.id === id);
        if (p) p.listed = next;
        navigate('transfers');
    } catch (e) { alert(e.message); }
}

async function expandStand(type) {
    try {
        const res = await apiPost('/api/stadium/expand', { type });
        demo.club.balance = res.balance;
        stadiumState = res.stadium;
        updateBalanceUI();
        navigate('stadium');
    } catch (e) { alert(e.message); }
}

async function upgradeInfra(key) {
    try {
        const res = await apiPost('/api/stadium/upgrade', { key });
        demo.club.balance = res.balance;
        stadiumState = res.stadium;
        updateBalanceUI();
        navigate('stadium');
    } catch (e) { alert(e.message); }
}

async function hireStaff(id) {
    try {
        const res = await apiPost('/api/staff/' + id + '/hire', {});
        if (res.balance != null) demo.club.balance = res.balance;
        const s = demo.staff.find(x => x.id === id);
        if (s) s.hired = true;
        updateBalanceUI();
        navigate('staff');
    } catch (e) { alert(e.message); }
}

function setLang(l) {
    lang = l;
    store.set('lang', l);
    document.documentElement.lang = l === 'en' ? 'en' : 'ru';
    applyChrome();
    navigate('settings');
}

function setTheme(th) {
    theme = th;
    store.set('theme', th);
    document.body.dataset.theme = th;
    if (tg) {
        const bg = th === 'mono' ? '#111111' : '#0a0a0a';
        try { tg.setHeaderColor(bg); tg.setBackgroundColor(bg); } catch {}
    }
    navigate('settings');
}

function updateBalanceUI() {
    const el = document.getElementById('balance');
    if (el) el.textContent = formatMoney(demo.club.balance);
}

function applyChrome() {
    const meta = document.getElementById('club-meta');
    if (meta) meta.textContent = `${t('division')} • ${t('season')}`;
    updateBalanceUI();
    renderSidebar();
}

function lineIcon(page) {
    const map = {
        home: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 11.5L12 4l9 7.5"/><path d="M5 10.5V20h14v-9.5"/><path d="M10 20v-6h4v6"/></svg>',
        squad: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3 19c0-2.5 2.5-4.5 6-4.5s6 2 6 4.5"/><path d="M14.5 14.5c2.2.3 4.5 1.6 4.5 4.5"/></svg>',
        matches: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 3c2.5 2.5 2.5 15.5 0 18"/><path d="M3 12h18"/></svg>',
        table: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h16M4 12h16M4 18h16"/><path d="M9 6v12"/></svg>',
        transfers: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 8h12l-3-3"/><path d="M17 16H5l3 3"/></svg>',
        finance: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
        stadium: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 19V9l9-5 9 5v10"/><path d="M7 19v-6h10v6"/></svg>',
        staff: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="6" y="10" width="12" height="10" rx="1"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>',
        settings: '<svg class="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/></svg>'
    };
    return map[page] || '';
}

function renderSidebar() {
    const nav = document.getElementById('sidebar');
    if (!nav) return;
    const groups = [
        { title: lang==='en'?'Account':'Личный кабинет', items: [['home','home'], ['mail','mail'], ['forum','forum'], ['settings','settings']] },
        { title: 'Favourite FC', items: [['manager','manager'], ['stadium','stadium'], ['staff','staff'], ['finance','finance'], ['transfers','transfers']] },
        { title: lang==='en'?'First team':'Основная команда', items: [['squad','squad'], ['matches','matches'], ['lineup','lineup'], ['training','training'], ['table','table']] },
    ];
    const active = document.querySelector('.nav-btn.active')?.dataset.page || 'home';
    let html = '';
    for (const g of groups) {
        html += `<div class="nav-section-title">${g.title}</div>`;
        html += g.items.map(([page]) => `
            <button class="nav-btn ${page === active ? 'active' : ''}" data-page="${page}">
                <span class="nav-label">${t(page)}</span>
            </button>`).join('');
    }
    if (window.__user && window.__user.is_admin) {
        html += `<div class="nav-section-title">Admin</div><a class="nav-btn" href="/admin"><span class="nav-label">Admin</span></a>`;
    }
    html += `<button class="nav-btn" id="btn-logout-nav"><span class="nav-label">${lang === 'en' ? 'Logout' : 'Выйти'}</span></button>`;
    nav.innerHTML = html;
    nav.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
        btn.addEventListener('click', () => navigate(btn.dataset.page));
    });
    const lo = document.getElementById('btn-logout-nav');
    if (lo) lo.addEventListener('click', async () => {
        try { await apiPost('/api/auth/logout', {}); } catch {}
        localStorage.removeItem('fav_token');
        location.href = '/login';
    });
    renderRightPanel();
}

function renderRightPanel() {
    const el = document.getElementById('sidebar-right');
    if (!el) return;
    const top = (demo.table || []).slice(0, 5);
    const next = demo.nextMatch || { away: 'Динамо', awayEn: 'Dynamo', date: 'Сб 18:00', dateEn: 'Sat 18:00' };
    el.innerHTML = `
        <div class="rpanel-card">
            <h4>${lang==='en'?'Club':'Клуб'}</h4>
            <div class="rpanel-row"><span>${lang==='en'?'Balance':'Баланс'}</span><span class="rpanel-val">${formatMoney(demo.club.balance)}</span></div>
            <div class="rpanel-row"><span>${lang==='en'?'Division':'Дивизион'}</span><span class="rpanel-val">${demo.club.division}</span></div>
            <div class="rpanel-row"><span>${lang==='en'?'Season':'Сезон'}</span><span class="rpanel-val">${demo.club.season}</span></div>
            <div class="rpanel-row"><span>${lang==='en'?'Squad':'Состав'}</span><span class="rpanel-val">${demo.squad.length}</span></div>
        </div>
        <div class="rpanel-card">
            <h4>${lang==='en'?'Next match':'Следующий матч'}</h4>
            <div class="rpanel-row"><span>Favourite FC</span><span class="rpanel-val">vs</span></div>
            <div class="rpanel-row"><span>${lang==='en'?next.awayEn:next.away}</span><span class="rpanel-val">${lang==='en'?next.dateEn:next.date}</span></div>
            <button class="btn btn-primary" style="width:100%;margin-top:10px;font-size:12px" onclick="navigate('matches')">${lang==='en'?'Open match':'К матчу'}</button>
        </div>
        <div class="rpanel-card">
            <h4>${lang==='en'?'Table top-5':'Топ-5 таблицы'}</h4>
            ${top.map(r => {
                const name = lang==='en'?(r.teamEn||r.team):r.team;
                const me = r.team==='Favourite FC'?'rpanel-val':'';
                return `<div class="rpanel-row"><span>${r.pos}. ${name}</span><span class="${me}">${r.pts}</span></div>`;
            }).join('')}
            <button class="btn btn-outline" style="width:100%;margin-top:10px;font-size:12px" onclick="navigate('table')">${lang==='en'?'Full table':'Вся таблица'}</button>
        </div>
        <div class="rpanel-card">
            <h4>${t('manager')}</h4>
            <div style="display:flex;align-items:center;gap:10px">
                ${(typeof faceHTML==='function'?faceHTML('manager', 48):'')}
                <button class="btn btn-outline" style="font-size:12px" onclick="navigate('manager')">${lang==='en'?'Edit face':'Изменить'}</button>
            </div>
        </div>
    `;
}


// ========== MATCH STATE ==========
let matchState = {
    running: false, matchMinute: 0, scoreHome: 0, scoreAway: 0,
    eventIndex: 0, intervalId: null
};

function stopMatch() {
    if (matchState.intervalId) {
        clearInterval(matchState.intervalId);
        matchState.intervalId = null;
    }
    matchState.running = false;
}

function startDemoMatch() {
    stopMatch();
    matchState = { running: true, matchMinute: 0, scoreHome: 0, scoreAway: 0, eventIndex: 0, intervalId: null };
    const SEC_PER_MATCH_MIN = 1.5;
    const scoreEl = document.getElementById('live-score');
    const timeEl = document.getElementById('live-time');
    const logEl = document.getElementById('commentator-log');
    const btn = document.getElementById('btn-start-match');

    if (scoreEl) scoreEl.textContent = '0 : 0';
    if (timeEl) timeEl.textContent = "0'";
    if (logEl) logEl.innerHTML = '';
    if (btn) { btn.disabled = true; btn.textContent = t('runningMatch'); btn.style.opacity = '0.6'; }

    function addComment(text, type = 'info') {
        if (!logEl) return;
        const div = document.createElement('div');
        div.className = `comment-line comment-${type}`;
        div.innerHTML = `<span class="comment-min">${String(matchState.matchMinute).padStart(2, '0')}'</span> ${text}`;
        logEl.prepend(div);
        while (logEl.children.length > 12) logEl.removeChild(logEl.lastChild);
    }

    function finishMatchUI() {
        stopMatch();
        if (timeEl) timeEl.textContent = 'FT';
        if (btn) { btn.disabled = false; btn.textContent = t('restartMatch'); btn.style.opacity = '1'; }
    }

    function processEvents() {
        while (matchState.eventIndex < matchEvents.length &&
               matchEvents[matchState.eventIndex].min <= matchState.matchMinute) {
            const ev = matchEvents[matchState.eventIndex++];
            const text = lang === 'en' ? ev.textEn : ev.textRu;
            if (ev.type === 'goal') {
                if (ev.team === 'home') matchState.scoreHome++;
                else matchState.scoreAway++;
                if (scoreEl) scoreEl.textContent = `${matchState.scoreHome} : ${matchState.scoreAway}`;
                addComment(text, 'goal');
                if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
            } else if (ev.type === 'yellow') {
                addComment(text, 'yellow');
            } else if (ev.type === 'half' || ev.type === 'second' || ev.type === 'end') {
                addComment(text, 'system');
            } else {
                addComment(text, 'info');
            }
            if (ev.type === 'end') { finishMatchUI(); return; }
        }
    }

    matchState.intervalId = setInterval(() => {
        if (!matchState.running) return;
        matchState.matchMinute++;
        if (timeEl) timeEl.textContent = matchState.matchMinute <= 90 ? `${matchState.matchMinute}'` : '90+';
        processEvents();
        if (matchState.matchMinute >= 90) {
            if (matchState.eventIndex < matchEvents.length) {
                matchState.matchMinute = 90;
                processEvents();
            }
            finishMatchUI();
        }
    }, SEC_PER_MATCH_MIN * 1000);

    processEvents();
}

// ========== STADIUM VISUAL ==========
function stadiumVisualHTML() {
    return `
    <div class="stadium-scene">
        <div class="scene-sky"></div>
        <div class="scene-trees left">
            <span></span><span></span><span></span><span></span>
        </div>
        <div class="scene-trees right">
            <span></span><span></span><span></span><span></span>
        </div>
        <div class="scene-road">
            <div class="road-line"></div>
            <div class="car c1"></div>
            <div class="car c2"></div>
            <div class="car c3"></div>
        </div>
        <div class="scene-bridge"></div>
        <div class="stadium-bowl">
            <div class="stand stand-n"></div>
            <div class="stand stand-s"></div>
            <div class="stand stand-e"></div>
            <div class="stand stand-w"></div>
            <div class="pitch-mini">
                <div class="pitch-mini-line"></div>
                <div class="pitch-mini-circle"></div>
            </div>
            <div class="stadium-lights l1"></div>
            <div class="stadium-lights l2"></div>
            <div class="stadium-lights l3"></div>
            <div class="stadium-lights l4"></div>
        </div>
        <div class="scene-infra">
            <div class="infra-block shop">🏪</div>
            <div class="infra-block park">🅿️</div>
            <div class="infra-block train">🏃</div>
        </div>
    </div>`;
}

// ========== PAGES ==========
const pages = {
    home: () => `
        <div class="card">
            <div class="card-title">Favourite FC · ${lang==='en'?'Club':'Клуб'}</div>
            <div class="ht-club-head">
                <div>
                    <div class="ht-emblem">F</div>
                    <div style="text-align:center;margin-top:6px;font-size:11px;color:#2e6b2e;cursor:pointer" onclick="navigate('stadium')">${lang==='en'?'Change emblem':'Изменить эмблему'}</div>
                </div>
                <div class="ht-club-meta">
                    <div><strong>${lang==='en'?'Current competition':'Текущие соревнования'}</strong><br>${lang==='en'?'5th place in Div 1':'5 место в Дивизионе 1'}</div>
                    <div style="margin-top:8px"><strong>${lang==='en'?'Club info':'Информация о клубе'}</strong></div>
                    <div>${lang==='en'?'Manager':'Менеджер'}: <a class="ht-link" href="#" onclick="navigate('manager');return false;">${window.__user?.display_name || 'Manager'}</a></div>
                    <div>${lang==='en'?'Stadium':'Стадион'}: <a class="ht-link" href="#" onclick="navigate('stadium');return false;">Favourite Arena</a> (12 000)</div>
                    <div>${lang==='en'?'Team spirit':'Командный дух'}: ${lang==='en'?'good':'хороший'} ▲</div>
                    <div>${lang==='en'?'Confidence':'Уверенность'}: ${lang==='en'?'solid':'уверенная'} ▲</div>
                    <div>${lang==='en'?'Rating':'Рейтинг'}: #12 579</div>
                </div>
            </div>
        </div>
        <div class="stats-grid">
            <div class="stat-box"><div class="stat-value">2</div><div class="stat-label">${t('place')}</div></div>
            <div class="stat-box"><div class="stat-value">18</div><div class="stat-label">${t('points')}</div></div>
            <div class="stat-box"><div class="stat-value">14</div><div class="stat-label">${t('scored')}</div></div>
            <div class="stat-box"><div class="stat-value">7</div><div class="stat-label">${t('conceded')}</div></div>
        </div>
        <div class="card">
            <div class="card-title">${lang==='en'?'Team events':'События в команде'}</div>
            <div class="ht-events">
                <div class="ht-event"><span class="ht-event-date">13.12</span><span>${lang==='en'?'Away league match played.':'Команда сыграла гостевой матч в лиге.'}</span></div>
                <div class="ht-event"><span class="ht-event-date">13.12</span><span>${lang==='en'?'Weekly finance update.':'Еженедельное финансовое обновление.'}</span></div>
                <div class="ht-event"><span class="ht-event-date">10.12</span><span>${lang==='en'?'1 new fan joined. Contributions 1 200.':'В клубе появился 1 болельщик. Собрано 1 200.'}</span></div>
                <div class="ht-event"><span class="ht-event-date">09.12</span><span>${lang==='en'?'Friendly match scheduled.':'Назначена товарищеская игра.'}</span></div>
                <div class="ht-event"><span class="ht-event-date">09.12</span><span>${lang==='en'?'Cup match away. Ticket income 2 960 088.':'Кубковый матч в гостях. Доход от билетов — 2 960 088.'}</span></div>
            </div>
        </div>
        <div class="card">
            <div class="card-title">${t('nextMatch')}</div>
            <div class="next-match">
                <div class="team"><div class="team-logo">F</div><div class="team-name">Favourite FC</div></div>
                <div class="match-vs">VS</div>
                <div class="team"><div class="team-logo">Д</div><div class="team-name">${lang === 'en' ? demo.nextMatch.awayEn : demo.nextMatch.away}</div></div>
            </div>
            <div class="match-info">${t('championship')} • ${lang === 'en' ? demo.nextMatch.dateEn : demo.nextMatch.date}</div>
            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
                <button class="btn btn-primary" onclick="navigate('matches')">${t('watchDemo')}</button>
                <button class="btn btn-outline" onclick="navigate('lineup')">${t('lineup')}</button>
            </div>
        </div>
    `,

    squad: () => `
        <div class="card">
            <div class="card-title">${t('squadTitle')}</div>
            <div class="squad-grid">
                ${demo.squad.map(p => `
                    <div class="player-card" onclick="showPlayerModal(${p.id})">
                        <div class="pc-top">
                            <div class="pc-avatar-wrap">${faceHTML(p.id, 56)}</div>
                            <div class="pc-rating">${p.rating}</div>
                        </div>
                        <div class="pc-pos">${p.pos}</div>
                        <div class="pc-name">${lang==='en' && p.nameEn ? p.nameEn : p.name}</div>
                        <div class="pc-meta">${p.age} ${t('years')} · ${t('form')} ${p.form}/10</div>
                        <div class="pc-skills">${skillsBlock(p.skills)}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `,

    matches: () => `
        <div class="card">
            <div class="card-title">${t('demoMatch')} <button class="btn-icon lineup-pencil" title="${t('lineup')}" onclick="event.stopPropagation();navigate('lineup')">✏️</button></div>
            <div class="live-header">
                <div class="live-teams">
                    <span class="live-team home">Favourite</span>
                    <span class="live-score" id="live-score">0 : 0</span>
                    <span class="live-team away">${lang === 'en' ? 'Dinamo' : 'Динамо'}</span>
                </div>
                <div class="live-time" id="live-time">—</div>
            </div>
            <div class="pitch-wrap">
                <div class="pitch">
                    <div class="pitch-center-line"></div>
                    <div class="pitch-circle"></div>
                    <div class="pitch-penalty top"></div>
                    <div class="pitch-penalty bottom"></div>
                    <div class="pitch-goal top"></div>
                    <div class="pitch-goal bottom"></div>
                    ${startingXI.map(slot => {
                        const p = getPlayer(slot.playerId);
                        if (!p) return '';
                        const pos = pitchPositions[slot.key] || {left:50,top:50};
                        return `<div class="pitch-player home-player" style="left:${pos.left}%;top:${pos.top}%;" title="${playerName(p)}">
                            <div class="pp-face">${faceHTML(p.id, 28)}</div>
                            <div class="pp-name">${playerName(p).split(' ').pop()}</div>
                        </div>`;
                    }).join('')}
                    ${opponentXI.map(slot => {
                        const pos = pitchPositions[slot.key];
                        const nm = lang === 'en' ? slot.nameEn : slot.name;
                        return `<div class="pitch-player away-player" style="left:${pos.left}%;top:${pos.top}%;" title="${nm}">
                            <div class="pp-face away-face">${faceHTML(slot.key, 28)}</div>
                            <div class="pp-name">${nm}</div>
                        </div>`;
                    }).join('')}
                </div>
            </div>
            <div class="commentator">
                <div class="commentator-header">
                    <div class="comm-avatar">${faceHTML('commentator', 28)}</div>
                    <span>${t('commentator')}</span>
                    <button class="btn btn-primary btn-sm" id="btn-start-match" onclick="startDemoMatch()">${t('startMatch')}</button>
                </div>
                <div class="commentator-log" id="commentator-log">
                    <div class="comment-line comment-system">${t('matchHint')}</div>
                </div>
            </div>
        </div>
        <div class="card">
            <div class="card-title">${t('lastResults')}</div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Favourite FC 2 – 1 ${lang === 'en' ? 'Spartak' : 'Спартак'}</div>
                    <div class="player-meta">${t('championship')} • ${t('win')}</div>
                </div>
                <div style="color:var(--success);font-weight:600;">W</div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">${lang === 'en' ? 'Zvezda' : 'Звезда'} 1 – 1 Favourite FC</div>
                    <div class="player-meta">${t('championship')} • ${t('draw')}</div>
                </div>
                <div style="color:var(--text-secondary);font-weight:600;">D</div>
            </div>
        </div>
    `,

    table: () => `
        <div class="card">
            <div class="card-title">${t('leagueTable')} · 16</div>
            <div class="table-scroll">
            <table class="league-table">
                <thead>
                    <tr>
                        <th>#</th><th>${t('team')}</th><th>${t('played')}</th>
                        <th>W</th><th>D</th><th>L</th>
                        <th>${t('gf')}</th><th>${t('ga')}</th><th>${t('gd')}</th>
                        <th>${t('pts')}</th>
                    </tr>
                </thead>
                <tbody>
                    ${demo.table.map(r => {
                        const name = lang==='en' ? (r.teamEn||r.team) : r.team;
                        const gd = (r.gf||0) - (r.ga||0);
                        const me = r.team === 'Favourite FC' ? 'me' : '';
                        return `<tr class="${me}">
                            <td>${r.pos}</td>
                            <td class="team-cell">${name}</td>
                            <td>${r.played}</td>
                            <td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
                            <td>${r.gf}</td><td>${r.ga}</td>
                            <td>${gd > 0 ? '+'+gd : gd}</td>
                            <td><strong>${r.pts}</strong></td>
                        </tr>`;
                    }).join('')}
                </tbody>
            </table>
            </div>
        </div>
    `,

    transfers: () => {
        const listed = demo.squad.filter(p => isListed(p.id));
        return `
        <div class="card">
            <div class="card-title">${t('yourListings')}</div>
            ${listed.length === 0
                ? `<div class="empty-state" style="padding:20px;"><div class="icon">🔄</div><div>${t('noListings')}</div></div>`
                : listed.map(p => `
                    <div class="player-row">
                        <div class="pc-avatar-wrap" style="width:40px;height:40px">${faceHTML(p.id, 40)}</div>
                        <div class="player-info">
                            <div class="player-name">${playerName(p)}</div>
                            <div class="player-meta">${p.pos} · OVR ${p.rating} · ~${formatMoney(p.rating * 120000)}</div>
                        </div>
                        <button class="btn btn-outline btn-sm" onclick="toggleListPlayer(${p.id})">${t('unlist')}</button>
                    </div>
                `).join('')}
        </div>
        <div class="card">
            <div class="card-title">${t('squad')}</div>
            ${demo.squad.map(p => `
                <div class="player-row">
                    <div class="pc-avatar-wrap" style="width:40px;height:40px">${faceHTML(p.id, 40)}</div>
                    <div class="player-info">
                        <div class="player-name">${playerName(p)}</div>
                        <div class="player-meta">${p.pos} · ${p.age} ${t('years')} · OVR ${p.rating}</div>
                    </div>
                    ${isListed(p.id)
                        ? `<span class="badge-listed">${t('listed')}</span>`
                        : `<button class="btn btn-primary btn-sm" onclick="toggleListPlayer(${p.id})">${t('listPlayer')}</button>`}
                </div>
            `).join('')}
        </div>`;
    },

    finance: () => `
        <div class="stats-grid">
            <div class="stat-box"><div class="stat-value" style="font-size:16px;">12.45M</div><div class="stat-label">${t('balance')}</div></div>
            <div class="stat-box"><div class="stat-value" style="font-size:16px;">+840K</div><div class="stat-label">${t('week')}</div></div>
        </div>
        <div class="card">
            <div class="card-title">${t('incomeExpense')}</div>
            <div class="player-row">
                <div class="player-info"><div class="player-name">${t('tickets')}</div><div class="player-meta">${t('lastMatch')}</div></div>
                <div style="color:var(--success);">+320 000</div>
            </div>
            <div class="player-row">
                <div class="player-info"><div class="player-name">${t('salaries')}</div><div class="player-meta">${t('week')}</div></div>
                <div style="color:var(--danger);">−180 000</div>
            </div>
            <div class="player-row">
                <div class="player-info"><div class="player-name">${t('sponsors')}</div><div class="player-meta">${t('week')}</div></div>
                <div style="color:var(--success);">+700 000</div>
            </div>
        </div>
    `,

    stadium: () => {
        const cap = stadiumCapacity();
        return `
        <div class="card">
            <div class="card-title">${t('stadiumName')}</div>
            ${stadiumVisualHTML()}
            <div class="stats-grid" style="margin-top:14px;">
                <div class="stat-box"><div class="stat-value">${formatMoney(cap)}</div><div class="stat-label">${t('capacity')}</div></div>
                <div class="stat-box"><div class="stat-value">72%</div><div class="stat-label">${t('occupancy')}</div></div>
            </div>
        </div>
        <div class="card">
            <div class="card-title">${t('stands')}</div>
            ${['standard', 'comfort', 'vip'].map(type => `
                <div class="player-row">
                    <div class="player-info">
                        <div class="player-name">${t(type)}</div>
                        <div class="player-meta">${formatMoney(stadiumState[type])} ${lang === 'en' ? 'seats' : 'мест'}</div>
                    </div>
                    <button class="btn btn-outline btn-sm" onclick="expandStand('${type}')">${t('expand')}</button>
                </div>
            `).join('')}
        </div>
        <div class="card">
            <div class="card-title">${t('infrastructure')}</div>
            ${[
                ['parking', t('parking')],
                ['shop', t('shop')],
                ['training', t('trainingGround')]
            ].map(([key, label]) => {
                const lv = stadiumState[key];
                const maxed = lv >= 3;
                return `
                <div class="player-row">
                    <div class="player-info">
                        <div class="player-name">${label}</div>
                        <div class="player-meta">${t('level')} ${lv}/3</div>
                    </div>
                    ${maxed
                        ? `<span class="badge-listed">${t('maxLevel')}</span>`
                        : `<button class="btn btn-primary btn-sm" onclick="upgradeInfra('${key}')">${t('upgrade')}</button>`}
                </div>`;
            }).join('')}
        </div>`;
    },

    staff: () => `
        <div class="card">
            <div class="card-title">${t('staffTitle')}</div>
            ${demo.staff.map(s => `
                <div class="player-row staff-row">
                    <div class="pc-avatar-wrap" style="width:48px;height:48px">${faceHTML(s.id, 48)}</div>
                    <div class="player-info">
                        <div class="player-name">${lang === 'en' ? s.nameEn : s.name}</div>
                        <div class="player-meta">${t(s.key)} · ${lang === 'en' ? 'Skill' : 'Навык'} ${s.skill}
                            ${s.hired ? ` · ${formatMoney(s.salary)}/${lang === 'en' ? 'wk' : 'нед'}` : ''}</div>
                    </div>
                    ${s.hired
                        ? `<span class="badge-listed">${t('employed')}</span>`
                        : `<button class="btn btn-primary btn-sm" onclick="hireStaff('${s.id}')">${t('hire')} · ${formatMoney(s.cost)}</button>`}
                </div>
            `).join('')}
        </div>
    `,

    settings: () => `
        <div class="card">
            <div class="card-title">${t('settings')}</div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">${t('notifications')}</div>
                    <div class="player-meta">${t('matches')} / ${t('transfers')}</div>
                </div>
                <div style="color:var(--accent);">ON</div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">${t('language')}</div>
                    <div class="player-meta">RU / EN</div>
                </div>
                <div class="seg-control">
                    <button class="seg-btn ${lang === 'ru' ? 'active' : ''}" onclick="setLang('ru')">RU</button>
                    <button class="seg-btn ${lang === 'en' ? 'active' : ''}" onclick="setLang('en')">EN</button>
                </div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">${t('themeLabel')}</div>
                    <div class="player-meta">${theme === 'gold' ? t('themeGold') : t('themeMono')}</div>
                </div>
                <div class="seg-control">
                    <button class="seg-btn ${theme === 'gold' ? 'active' : ''}" onclick="setTheme('gold')">Gold</button>
                    <button class="seg-btn ${theme === 'mono' ? 'active' : ''}" onclick="setTheme('mono')">B/W</button>
                </div>
            </div>
        </div>
        <div class="card">
            <div class="card-title">${t('about')}</div>
            <div style="font-size:13px;color:var(--text-secondary);line-height:1.5;">
                <strong style="color:var(--accent);">Favourite</strong> — ${t('aboutText')}<br>
                ${t('version')}<br>
                ${t('demoData')}
            </div>
        </div>
    `
,

    manager: () => {
        const f = getManagerFace();
        const hairNames = lang==='en'
            ? ['Short','Side part','Fringe','Wavy','Long','Buzz','Balding','Thick']
            : ['Короткие','Пробор','Чёлка','Волнистые','Длинные','Ёжик','Залысины','Густые'];
        const facialNames = lang==='en'
            ? ['Clean','Stubble','Mustache','Goatee','Short beard','Full beard']
            : ['Без бороды','Щетина','Усы','Эспаньолка','Короткая борода','Полная борода'];
        return `
        <div class="card">
            <div class="card-title">${t('manager')}</div>
            <div class="mgr-editor">
                <div class="mgr-preview" id="mgr-preview">${faceHTML('manager', 120)}</div>
                <div class="mgr-controls">
                    <label>${lang==='en'?'Hair':'Причёска'}</label>
                    <select id="mgr-hair" onchange="mgrUpdate()">
                        ${hairNames.map((n,i)=>`<option value="${i}" ${f.hairStyle===i?'selected':''}>${n}</option>`).join('')}
                    </select>
                    <label>${lang==='en'?'Facial hair':'Борода / усы'}</label>
                    <select id="mgr-facial" onchange="mgrUpdate()">
                        ${facialNames.map((n,i)=>`<option value="${i}" ${f.facial===i?'selected':''}>${n}</option>`).join('')}
                    </select>
                    <label>${lang==='en'?'Skin':'Кожа'}</label>
                    <div class="color-row" id="mgr-skins">
                        ${['#f5d0b0','#e8b890','#d4a078','#c68642','#deb887','#a86b3c','#8d5524'].map(c=>
                            `<button type="button" class="color-dot ${f.skin===c?'on':''}" style="background:${c}" onclick="mgrSet('skin','${c}')"></button>`
                        ).join('')}
                    </div>
                    <label>${lang==='en'?'Hair color':'Цвет волос'}</label>
                    <div class="color-row">
                        ${['#1a1410','#2b1d14','#3d2918','#1c1c1c','#6b4e32','#5c4030'].map(c=>
                            `<button type="button" class="color-dot ${f.hair===c?'on':''}" style="background:${c}" onclick="mgrSet('hair','${c}')"></button>`
                        ).join('')}
                    </div>
                    <label>${lang==='en'?'Eyes':'Глаза'}</label>
                    <div class="color-row">
                        ${['#3d2914','#1e3a5f','#2d4a22','#1a1a1a','#4a3728'].map(c=>
                            `<button type="button" class="color-dot ${f.eye===c?'on':''}" style="background:${c}" onclick="mgrSet('eye','${c}')"></button>`
                        ).join('')}
                    </div>
                    <label>${lang==='en'?'Nose':'Нос'}</label>
                    <select id="mgr-nose" onchange="mgrUpdate()">
                        <option value="0" ${f.nose===0?'selected':''}>1</option>
                        <option value="1" ${f.nose===1?'selected':''}>2</option>
                        <option value="2" ${f.nose===2?'selected':''}>3</option>
                    </select>
                    <label>${lang==='en'?'Smile':'Улыбка'}</label>
                    <select id="mgr-smile" onchange="mgrUpdate()">
                        <option value="0" ${f.smile===0?'selected':''}>—</option>
                        <option value="1" ${f.smile===1?'selected':''}>🙂</option>
                        <option value="2" ${f.smile===2?'selected':''}>😄</option>
                    </select>
                    <button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="mgrSave()">${t('saveFace')}</button>
                </div>
            </div>
        </div>`;
    },
    lineup: () => {
        const rows = [
            { title: 'ATT', slots: LINEUP_SLOTS.filter(s=>s.role==='att') },
            { title: 'MID', slots: LINEUP_SLOTS.filter(s=>s.role==='mid') },
            { title: 'DEF', slots: LINEUP_SLOTS.filter(s=>s.role==='def') },
            { title: 'GK', slots: LINEUP_SLOTS.filter(s=>s.role==='gk') },
        ];
        return `
        <div class="card">
            <div class="card-title">${t('lineup')} · 1-5-5-3</div>
            <div class="lineup-pitch">
                ${rows.map(row => `
                    <div class="lu-row">
                        ${row.slots.map(slot => {
                            const pid = lineup[slot.id];
                            const p = pid ? demo.squad.find(x=>x.id===pid) : null;
                            return `<button type="button" class="lu-slot ${p?'filled':''}" onclick="openLineupPick('${slot.id}')">
                                ${p ? faceHTML(p.id, 40) : '<span class="lu-plus">+</span>'}
                                <span class="lu-label">${slot.label}</span>
                                ${p ? `<span class="lu-name">${(lang==='en'&&p.nameEn?p.nameEn:p.name).split(' ').pop()}</span>` : ''}
                            </button>`;
                        }).join('')}
                    </div>
                `).join('')}
            </div>
            <p class="hint">${lang==='en'?'Tap empty slot to pick a player (sorted by skill).':'Нажмите на пустой слот — выбор игрока по скилам позиции.'}</p>
        </div>
        <div id="lineup-modal" class="modal hidden"></div>`;
    },


    mail: () => {
        const mails = demoMails || [];
        return `
        <div class="card">
            <div class="card-title">${t('mail')} · ${t('inbox')}</div>
            <div class="mail-list">
                ${mails.map(m => `
                    <div class="mail-row ${m.unread?'unread':''}" onclick="openMail(${m.id})">
                        ${faceHTML('mail-'+m.id, 36)}
                        <div>
                            <div class="mail-subj">${lang==='en'?(m.subjEn||m.subj):m.subj}</div>
                            <div class="mail-meta">${lang==='en'?(m.fromEn||m.from):m.from} · ${m.date}</div>
                        </div>
                        <span style="color:#888;font-size:11px">${m.unread?'●':''}</span>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="card">
            <div class="card-title">${t('compose')}</div>
            <input id="mail-to" placeholder="${lang==='en'?'To (manager name)':'Кому (имя менеджера)'}" style="width:100%;padding:8px;margin-bottom:8px;border:1px solid #c5d0c5;border-radius:6px"/>
            <input id="mail-subj" placeholder="${lang==='en'?'Subject':'Тема'}" style="width:100%;padding:8px;margin-bottom:8px;border:1px solid #c5d0c5;border-radius:6px"/>
            <textarea id="mail-body" rows="4" placeholder="${lang==='en'?'Message':'Сообщение'}" style="width:100%;padding:8px;border:1px solid #c5d0c5;border-radius:6px"></textarea>
            <button class="btn btn-primary" style="margin-top:10px" onclick="sendMail()">${t('send')}</button>
        </div>`;
    },
    forum: () => {
        const posts = demoForum || [];
        return `
        <div class="card">
            <div class="card-title">${t('forum')}</div>
            <div class="forum-list">
                <div class="forum-row" style="font-weight:700;background:#e8f5e9;cursor:default">
                    <span></span>
                    <span>${lang==='en'?'Topic':'Тема'}</span>
                    <span>${lang==='en'?'Manager / Team':'Менеджер / Клуб'}</span>
                    <span>${lang==='en'?'Replies':'Ответы'}</span>
                </div>
                ${posts.map(p => `
                    <div class="forum-row" onclick="alert('${p.title}')">
                        <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
                            ${faceHTML('forum-'+p.id, 36)}
                            <span class="forum-flags">${p.flag}</span>
                        </div>
                        <div>
                            <div class="mail-subj">${p.title}</div>
                            <div class="mail-meta">${p.league} · ${p.date}</div>
                        </div>
                        <div class="mail-meta"><strong>${p.user}</strong><br>${p.team}</div>
                        <div style="text-align:center;font-weight:600;color:#2e7d32">${p.replies}</div>
                    </div>
                `).join('')}
            </div>
            <button class="btn btn-outline" style="margin-top:12px" onclick="alert(lang==='en'?'New topic (demo)':'Новая тема (демо)')">${lang==='en'?'New topic':'Новая тема'}</button>
        </div>`;
    },
    training: () => {
        const skills = SKILL_KEYS || ['gk','def','mid','att','set','wing','pass'];
        return `
        <div class="card">
            <div class="card-title">${t('training')}</div>
            <p class="hint">${lang==='en'?'Assign weekly training focus per player. Progress is simulated.':'Назначьте недельную тренировку игроку. Прогресс симулируется.'}</p>
            <div class="train-grid">
                ${demo.squad.map(p => {
                    const cur = trainingPlan[p.id] || '';
                    return `<div class="train-card">
                        <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">
                            ${faceHTML(p.id, 40)}
                            <div>
                                <strong style="font-size:12px">${lang==='en'&&p.nameEn?p.nameEn:p.name}</strong>
                                <div class="mail-meta">${p.pos} · OVR ${p.rating}</div>
                            </div>
                        </div>
                        <select id="train-${p.id}" onchange="setTraining(${p.id}, this.value)">
                            <option value="">—</option>
                            ${skills.map(k => `<option value="${k}" ${cur===k?'selected':''}>${skillLabel(k)}</option>`).join('')}
                        </select>
                        <button class="btn btn-primary btn-sm" onclick="doTrain(${p.id})">${lang==='en'?'Train +1':'Тренировать +1'}</button>
                    </div>`;
                }).join('')}
            </div>
        </div>`;
    },

};


// ========== MAIL / TRAINING HELPERS ==========
function openMail(id) {
    const m = (typeof demoMails !== 'undefined' ? demoMails : []).find(x => x.id === id);
    if (!m) return;
    m.unread = false;
    const badge = document.getElementById('mail-badge');
    if (badge) badge.textContent = String((demoMails || []).filter(x => x.unread).length);
    alert(((typeof lang !== 'undefined' && lang === 'en') ? (m.subjEn || m.subj) : m.subj) + '\n\n' + m.body);
}
function sendMail() {
    const to = document.getElementById('mail-to')?.value || '';
    const subj = document.getElementById('mail-subj')?.value || '';
    if (!to || !subj) {
        alert(lang === 'en' ? 'Fill to & subject' : 'Укажите получателя и тему');
        return;
    }
    alert(lang === 'en' ? `Message sent to ${to}` : `Сообщение отправлено: ${to}`);
    navigate('mail');
}
function setTraining(pid, skill) {
    trainingPlan[pid] = skill;
    localStorage.setItem('fav_training', JSON.stringify(trainingPlan));
}
function doTrain(pid) {
    const skill = trainingPlan[pid];
    if (!skill) {
        alert(lang === 'en' ? 'Choose skill first' : 'Сначала выберите навык');
        return;
    }
    const p = getPlayer(pid);
    if (!p) return;
    p.skills[skill] = Math.min(99, (p.skills[skill] || 0) + 1);
    alert((lang === 'en' ? (p.nameEn || p.name) : p.name) + ': ' + skillLabel(skill) + ' → ' + p.skills[skill]);
    navigate('training');
}

// ========== MANAGER FACE ==========
function mgrCurrentFromUI() {
    const f = getManagerFace();
    const hair = document.getElementById('mgr-hair');
    const facial = document.getElementById('mgr-facial');
    const nose = document.getElementById('mgr-nose');
    const smile = document.getElementById('mgr-smile');
    if (hair) f.hairStyle = +hair.value;
    if (facial) f.facial = +facial.value;
    if (nose) f.nose = +nose.value;
    if (smile) { f.smile = +smile.value; f.express = +smile.value; f.mouth = +smile.value; }
    return f;
}
function mgrUpdate() {
    const f = mgrCurrentFromUI();
    saveManagerFace(f);
    const prev = document.getElementById('mgr-preview');
    if (prev) prev.innerHTML = faceHTML('manager', 120);
    updateManagerBadge();
}
function mgrSet(key, val) {
    const f = mgrCurrentFromUI();
    f[key] = val;
    saveManagerFace(f);
    navigate('manager');
}
function mgrSave() {
    mgrUpdate();
    alert(lang === 'en' ? 'Face saved' : 'Лицо сохранено');
}
function updateManagerBadge() {
    const el = document.getElementById('mgr-badge');
    if (el) el.innerHTML = faceHTML('manager', 32, 'mgr-top');
    const badge = document.getElementById('mail-badge');
    if (badge && typeof demoMails !== 'undefined') {
        badge.textContent = String(demoMails.filter(x => x.unread).length);
    }
}

// ========== LINEUP ==========
function openLineupPick(slotId) {
    const slot = LINEUP_SLOTS.find(s => s.id === slotId);
    if (!slot) return;
    const used = new Set(Object.values(lineup).filter(Boolean));
    const candidates = bestPlayersFor(slot.skill, 12).filter(p => !used.has(p.id) || lineup[slotId] === p.id);
    document.getElementById('lineup-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'lineup-modal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-box">
            <button class="modal-close" onclick="closeLineupPick()">×</button>
            <h3>${t('pickPlayer')} · ${slot.label}</h3>
            <div class="pick-list">
                ${candidates.map(p => `
                    <button type="button" class="pick-item" onclick="assignLineup('${slotId}', ${p.id})">
                        ${faceHTML(p.id, 36)}
                        <span class="pick-info">
                            <strong>${lang==='en'&&p.nameEn?p.nameEn:p.name}</strong>
                            <span>${p.pos} · ${skillLabel(slot.skill)} ${p.skills[slot.skill]||0}</span>
                        </span>
                    </button>
                `).join('')}
                ${lineup[slotId] ? `<button type="button" class="btn btn-outline" style="width:100%;margin-top:8px" onclick="assignLineup('${slotId}', null)">${lang==='en'?'Clear':'Очистить'}</button>` : ''}
            </div>
        </div>`;
    document.body.appendChild(modal);
}
function closeLineupPick() {
    document.getElementById('lineup-modal')?.remove();
}
function assignLineup(slotId, playerId) {
    if (playerId == null) delete lineup[slotId];
    else {
        for (const k of Object.keys(lineup)) {
            if (lineup[k] === playerId) delete lineup[k];
        }
        lineup[slotId] = playerId;
    }
    store.set('lineup', lineup);
    closeLineupPick();
    navigate('lineup');
}

function showPlayerModal(id) {
    const p = getPlayer(id);
    if (!p) return;
    document.getElementById('player-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'player-modal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-box">
            <button class="modal-close" onclick="this.closest('.modal').remove()">×</button>
            <div class="modal-face">${faceHTML(p.id, 100)}</div>
            <h3 class="modal-name">${lang==='en'&&p.nameEn?p.nameEn:p.name}</h3>
            <p class="modal-meta">${p.pos} · ${p.age} ${t('years')} · OVR ${p.rating} · ${t('form')} ${p.form}/10</p>
            <div class="pc-skills">${skillsBlock(p.skills)}</div>
            <button class="btn btn-primary" onclick="toggleListPlayer(${p.id});this.closest('.modal').remove()">${isListed(p.id)?t('unlist'):t('listPlayer')}</button>
        </div>`;
    document.body.appendChild(modal);
}

function navigate(page) {
    try { closeLineupPick(); } catch (e) {}
    const content = document.getElementById('content');
    if (!content) return;
    const fn = pages[page];
    if (!fn) {
        content.innerHTML = `<div class="card"><p>Page: ${page}</p></div>`;
    } else {
        try {
            content.innerHTML = typeof fn === 'function' ? fn() : fn;
        } catch (err) {
            console.error('page render error', page, err);
            content.innerHTML = `<div class="card"><p>Ошибка страницы: ${page}</p><pre style="font-size:11px;white-space:pre-wrap">${String(err)}</pre></div>`;
        }
    }
    try { window.scrollTo(0, 0); } catch (e) {}
    updateManagerBadge();
    const nav = document.getElementById('sidebar');
    if (nav) {
        renderSidebar();
        nav.querySelectorAll('.nav-btn[data-page]').forEach(b => {
            b.classList.toggle('active', b.dataset.page === page);
        });
    } else {
        try { renderRightPanel(); } catch (e) {}
    }
}

// ========== INIT ==========
document.body.dataset.theme = (typeof theme !== 'undefined' ? theme : 'gold');
document.body.classList.add('ht-theme');

(async function boot() {
    try { await ensureAuth(); } catch (e) { console.warn('auth', e); }
    try { if (typeof loadGameData === 'function') await loadGameData(); } catch (e) { console.warn('load', e); }
    try { applyChrome(); } catch (e) {}
    try { renderSidebar(); } catch (e) { console.error('sidebar', e); }
    try { updateManagerBadge(); } catch (e) {}
    try { navigate('home'); } catch (e) { console.error('nav', e); }
})();

window.navigate = navigate;
window.startDemoMatch = startDemoMatch;
window.stopMatch = stopMatch;
window.showPlayerModal = showPlayerModal;
window.openLineupPick = openLineupPick;
window.assignLineup = assignLineup;
window.closeLineupPick = closeLineupPick;
window.mgrUpdate = mgrUpdate;
window.mgrSet = mgrSet;
window.mgrSave = mgrSave;
window.toggleListPlayer = toggleListPlayer;
window.openMail = openMail;
window.sendMail = sendMail;
window.setTraining = setTraining;
window.doTrain = doTrain;
