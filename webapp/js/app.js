// Favourite Football Manager — v0.3.0

const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0a0a0a');
    tg.setBackgroundColor('#0a0a0a');
}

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
        squadTitle: 'Состав клуба · 20 игроков',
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
        cartoonNote: 'Портрет в стиле мультфильма',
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
        squadTitle: 'Squad · 20 players',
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
        cartoonNote: 'Cartoon-style portrait',
        maxLevel: 'Max', cost: 'Cost'
    }
};

function t(key) {
    return (i18n[lang] && i18n[lang][key]) || i18n.ru[key] || key;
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
        { id: 1,  pos: 'GK', name: 'Алексей Воронов', nameEn: 'Alexei Voronov', age: 28, rating: 78, form: 7, skills: { pace: 42, shoot: 18, pass: 55, def: 82, phys: 76, skill: 35 } },
        { id: 2,  pos: 'CB', name: 'Игорь Соколов', nameEn: 'Igor Sokolov', age: 31, rating: 75, form: 6, skills: { pace: 58, shoot: 32, pass: 62, def: 80, phys: 84, skill: 48 } },
        { id: 3,  pos: 'CB', name: 'Дмитрий Ковалёв', nameEn: 'Dmitry Kovalev', age: 24, rating: 72, form: 8, skills: { pace: 68, shoot: 28, pass: 65, def: 76, phys: 78, skill: 52 } },
        { id: 4,  pos: 'LB', name: 'Артём Лебедев', nameEn: 'Artem Lebedev', age: 26, rating: 71, form: 7, skills: { pace: 78, shoot: 40, pass: 70, def: 68, phys: 72, skill: 65 } },
        { id: 5,  pos: 'RB', name: 'Никита Орлов', nameEn: 'Nikita Orlov', age: 23, rating: 70, form: 6, skills: { pace: 80, shoot: 38, pass: 68, def: 66, phys: 70, skill: 62 } },
        { id: 6,  pos: 'CDM', name: 'Максим Белов', nameEn: 'Maxim Belov', age: 27, rating: 76, form: 8, skills: { pace: 65, shoot: 55, pass: 78, def: 74, phys: 80, skill: 70 } },
        { id: 7,  pos: 'CM', name: 'Павел Морозов', nameEn: 'Pavel Morozov', age: 25, rating: 74, form: 7, skills: { pace: 70, shoot: 62, pass: 80, def: 58, phys: 68, skill: 75 } },
        { id: 8,  pos: 'CM', name: 'Сергей Гришин', nameEn: 'Sergei Grishin', age: 29, rating: 73, form: 6, skills: { pace: 66, shoot: 58, pass: 76, def: 62, phys: 72, skill: 68 } },
        { id: 9,  pos: 'AM', name: 'Егор Волков', nameEn: 'Egor Volkov', age: 22, rating: 77, form: 9, skills: { pace: 76, shoot: 72, pass: 82, def: 40, phys: 62, skill: 85 } },
        { id: 10, pos: 'LW', name: 'Кирилл Зайцев', nameEn: 'Kirill Zaitsev', age: 24, rating: 73, form: 7, skills: { pace: 86, shoot: 68, pass: 70, def: 32, phys: 58, skill: 78 } },
        { id: 11, pos: 'RW', name: 'Андрей Крылов', nameEn: 'Andrei Krylov', age: 26, rating: 72, form: 6, skills: { pace: 84, shoot: 70, pass: 68, def: 30, phys: 60, skill: 76 } },
        { id: 12, pos: 'ST', name: 'Роман Фёдоров', nameEn: 'Roman Fedorov', age: 29, rating: 79, form: 8, skills: { pace: 78, shoot: 84, pass: 62, def: 28, phys: 80, skill: 72 } },
        { id: 13, pos: 'ST', name: 'Илья Новиков', nameEn: 'Ilya Novikov', age: 21, rating: 68, form: 7, skills: { pace: 82, shoot: 72, pass: 55, def: 25, phys: 68, skill: 70 } },
        { id: 14, pos: 'GK', name: 'Владимир Петров', nameEn: 'Vladimir Petrov', age: 34, rating: 72, form: 5, skills: { pace: 35, shoot: 15, pass: 50, def: 78, phys: 74, skill: 30 } },
        { id: 15, pos: 'CB', name: 'Олег Титов', nameEn: 'Oleg Titov', age: 22, rating: 67, form: 6, skills: { pace: 64, shoot: 25, pass: 58, def: 72, phys: 76, skill: 45 } },
        { id: 16, pos: 'CM', name: 'Денис Смирнов', nameEn: 'Denis Smirnov', age: 20, rating: 65, form: 7, skills: { pace: 72, shoot: 55, pass: 70, def: 50, phys: 62, skill: 68 } },
        { id: 17, pos: 'LW', name: 'Тимур Алиев', nameEn: 'Timur Aliev', age: 23, rating: 69, form: 8, skills: { pace: 88, shoot: 65, pass: 66, def: 28, phys: 55, skill: 80 } },
        { id: 18, pos: 'RB', name: 'Ярослав Кузнецов', nameEn: 'Yaroslav Kuznetsov', age: 27, rating: 68, form: 5, skills: { pace: 74, shoot: 35, pass: 65, def: 70, phys: 75, skill: 58 } },
        { id: 19, pos: 'AM', name: 'Артём Соловьёв', nameEn: 'Artem Solovyov', age: 19, rating: 66, form: 8, skills: { pace: 74, shoot: 68, pass: 74, def: 35, phys: 58, skill: 82 } },
        { id: 20, pos: 'ST', name: 'Максим Ершов', nameEn: 'Maxim Ershov', age: 25, rating: 71, form: 7, skills: { pace: 76, shoot: 78, pass: 58, def: 30, phys: 74, skill: 68 } }
    ],
    table: [
        { pos: 1, team: 'Звезда', teamEn: 'Zvezda', played: 8, pts: 20 },
        { pos: 2, team: 'Favourite FC', teamEn: 'Favourite FC', played: 8, pts: 18 },
        { pos: 3, team: 'Динамо', teamEn: 'Dinamo', played: 8, pts: 16 },
        { pos: 4, team: 'Спартак', teamEn: 'Spartak', played: 8, pts: 14 },
        { pos: 5, team: 'Локомотив', teamEn: 'Lokomotiv', played: 8, pts: 12 },
        { pos: 6, team: 'Торпедо', teamEn: 'Torpedo', played: 8, pts: 10 },
        { pos: 7, team: 'Рубин', teamEn: 'Rubin', played: 8, pts: 8 },
        { pos: 8, team: 'Урал', teamEn: 'Ural', played: 8, pts: 5 }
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

// ========== CARTOON FACE (SVG, procedural, chest-up) ==========
// Deterministic hash from id
function hashId(id) {
    const s = String(id);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}
function pick(h, arr) { return arr[h % arr.length]; }
function pickN(h, n) { return (h >>> 0) % n; }

function faceSeed(id) {
    let h = hashId(id);
    const next = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h; };
    const skins = ['#f7d5b8', '#f0c9a0', '#e8b88a', '#d4a06a', '#c68642', '#a86b3c', '#8d5524', '#f5e0c8', '#deb887', '#c4a574'];
    const hairs = ['#1a1a1a', '#2c1810', '#3b2f2f', '#4a3728', '#6b4423', '#8b6914', '#c4a35a', '#2c3e50', '#1c2833', '#5d4037', '#4e342e', '#212121'];
    const eyes = ['#2c3e50', '#1a5276', '#196f3d', '#5d4e37', '#1c2833', '#4a3728', '#0e6655', '#1b4f72', '#6c3483'];
    const lips = ['#c07060', '#b55a4a', '#a84848', '#d08070', '#9a5048'];
    return {
        skin: pick(next(), skins),
        hair: pick(next(), hairs),
        eyes: pick(next(), eyes),
        lip: pick(next(), lips),
        hairStyle: pickN(next(), 8),      // 0 short, 1 side part, 2 top knot-ish, 3 curly, 4 long, 5 buzz, 6 bald, 7 afro short
        earType: pickN(next(), 3),       // 0 normal, 1 large, 2 pointed
        brow: pickN(next(), 4),          // thickness / arch
        eyeShape: pickN(next(), 3),      // round, almond, narrow
        nose: pickN(next(), 4),          // small, wide, long, button
        mouth: pickN(next(), 4),         // smile, neutral, grin, closed
        beard: pickN(next(), 5),         // 0 none, 1 stubble, 2 goatee, 3 full short, 4 mustache
        freckles: pickN(next(), 4) === 0,
        jerseyDark: '#1a1a1a',
        jerseyGold: '#d4af37'
    };
}

function hairSVG(s, cx, topY) {
    const c = s.hair;
    switch (s.hairStyle) {
        case 0: // short neat
            return `<ellipse cx="${cx}" cy="${topY + 6}" rx="23" ry="14" fill="${c}"/>
                <path d="M${cx - 24} ${topY + 18} Q${cx - 26} ${topY + 2} ${cx} ${topY} Q${cx + 26} ${topY + 2} ${cx + 24} ${topY + 18} Z" fill="${c}"/>`;
        case 1: // side part swept
            return `<path d="M${cx - 22} ${topY + 22} Q${cx - 28} ${topY - 2} ${cx + 4} ${topY - 4} Q${cx + 26} ${topY + 2} ${cx + 22} ${topY + 20}
                L${cx + 18} ${topY + 14} Q${cx} ${topY + 4} ${cx - 18} ${topY + 16} Z" fill="${c}"/>
                <path d="M${cx - 8} ${topY + 2} Q${cx + 10} ${topY - 8} ${cx + 22} ${topY + 8}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
        case 2: // spiky / textured top
            return `<path d="M${cx - 22} ${topY + 20} Q${cx - 24} ${topY + 4} ${cx - 10} ${topY}
                L${cx - 6} ${topY - 6} L${cx} ${topY - 2} L${cx + 6} ${topY - 8} L${cx + 12} ${topY}
                Q${cx + 24} ${topY + 4} ${cx + 22} ${topY + 20} Z" fill="${c}"/>`;
        case 3: // curly
            return `<circle cx="${cx - 14}" cy="${topY + 8}" r="9" fill="${c}"/>
                <circle cx="${cx}" cy="${topY + 2}" r="10" fill="${c}"/>
                <circle cx="${cx + 14}" cy="${topY + 8}" r="9" fill="${c}"/>
                <circle cx="${cx - 8}" cy="${topY + 14}" r="7" fill="${c}"/>
                <circle cx="${cx + 8}" cy="${topY + 14}" r="7" fill="${c}"/>
                <ellipse cx="${cx}" cy="${topY + 12}" rx="20" ry="10" fill="${c}"/>`;
        case 4: // long-ish sides
            return `<path d="M${cx - 24} ${topY + 18} Q${cx - 28} ${topY} ${cx} ${topY - 2} Q${cx + 28} ${topY} ${cx + 24} ${topY + 18}
                L${cx + 26} ${topY + 36} Q${cx + 20} ${topY + 28} ${cx + 18} ${topY + 20}
                L${cx - 18} ${topY + 20} Q${cx - 20} ${topY + 28} ${cx - 26} ${topY + 36} Z" fill="${c}"/>
                <ellipse cx="${cx}" cy="${topY + 8}" rx="22" ry="12" fill="${c}"/>`;
        case 5: // buzz / very short
            return `<ellipse cx="${cx}" cy="${topY + 10}" rx="21" ry="11" fill="${c}" opacity="0.85"/>
                <path d="M${cx - 20} ${topY + 18} Q${cx} ${topY + 4} ${cx + 20} ${topY + 18}" fill="${c}" opacity="0.7"/>`;
        case 6: // bald / receding
            return `<path d="M${cx - 18} ${topY + 20} Q${cx - 16} ${topY + 10} ${cx - 8} ${topY + 8} Q${cx} ${topY + 14} ${cx + 8} ${topY + 8} Q${cx + 16} ${topY + 10} ${cx + 18} ${topY + 20}" fill="${c}" opacity="0.55"/>`;
        case 7: // short afro / volume
            return `<circle cx="${cx}" cy="${topY + 8}" r="20" fill="${c}"/>
                <circle cx="${cx - 12}" cy="${topY + 14}" r="12" fill="${c}"/>
                <circle cx="${cx + 12}" cy="${topY + 14}" r="12" fill="${c}"/>
                <circle cx="${cx}" cy="${topY + 16}" r="14" fill="${c}"/>`;
        default:
            return `<ellipse cx="${cx}" cy="${topY + 8}" rx="22" ry="13" fill="${c}"/>`;
    }
}

function earSVG(s, side, cx, cy) {
    // side: -1 left, 1 right
    const ox = cx + side * 24;
    const pointed = s.earType === 2;
    const large = s.earType === 1;
    const rx = large ? 6 : 5;
    const ry = pointed ? 9 : (large ? 8 : 7);
    if (pointed) {
        return `<path d="M${ox} ${cy - 4} Q${ox + side * 8} ${cy} ${ox} ${cy + 8} Q${ox + side * 2} ${cy + 2} ${ox} ${cy - 4}" fill="${s.skin}" stroke="rgba(0,0,0,0.12)" stroke-width="0.6"/>`;
    }
    return `<ellipse cx="${ox}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${s.skin}" stroke="rgba(0,0,0,0.1)" stroke-width="0.6"/>
        <ellipse cx="${ox - side * 1.5}" cy="${cy}" rx="${rx * 0.4}" ry="${ry * 0.5}" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="0.5"/>`;
}

function noseSVG(s, cx, cy) {
    switch (s.nose) {
        case 0: // small
            return `<path d="M${cx} ${cy - 4} L${cx - 3} ${cy + 4} Q${cx} ${cy + 6} ${cx + 3} ${cy + 4} Z" fill="${s.skin}" stroke="rgba(0,0,0,0.15)" stroke-width="0.7"/>`;
        case 1: // wide
            return `<ellipse cx="${cx}" cy="${cy + 2}" rx="6" ry="3.5" fill="${s.skin}" stroke="rgba(0,0,0,0.12)" stroke-width="0.7"/>
                <path d="M${cx - 2} ${cy - 3} L${cx} ${cy + 1} L${cx + 2} ${cy - 3}" fill="none" stroke="rgba(0,0,0,0.1)" stroke-width="0.6"/>`;
        case 2: // long
            return `<path d="M${cx - 1.5} ${cy - 6} Q${cx - 3} ${cy + 4} ${cx} ${cy + 6} Q${cx + 3} ${cy + 4} ${cx + 1.5} ${cy - 6}" fill="${s.skin}" stroke="rgba(0,0,0,0.14)" stroke-width="0.7"/>`;
        default: // button
            return `<ellipse cx="${cx}" cy="${cy + 2}" rx="3.5" ry="3" fill="${s.skin}" stroke="rgba(0,0,0,0.12)" stroke-width="0.7"/>`;
    }
}

function mouthSVG(s, cx, cy) {
    switch (s.mouth) {
        case 0: // smile
            return `<path d="M${cx - 8} ${cy} Q${cx} ${cy + 7} ${cx + 8} ${cy}" stroke="${s.lip}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
        case 1: // neutral
            return `<path d="M${cx - 7} ${cy + 1} Q${cx} ${cy + 3} ${cx + 7} ${cy + 1}" stroke="${s.lip}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
        case 2: // grin open
            return `<path d="M${cx - 9} ${cy} Q${cx} ${cy + 8} ${cx + 9} ${cy}" fill="#4a2030" stroke="${s.lip}" stroke-width="1.2"/>
                <path d="M${cx - 7} ${cy + 1} L${cx + 7} ${cy + 1}" stroke="#f0f0f0" stroke-width="1.2"/>`;
        default: // closed slight down
            return `<path d="M${cx - 6} ${cy + 2} Q${cx} ${cy} ${cx + 6} ${cy + 2}" stroke="${s.lip}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    }
}

function beardSVG(s, cx, chinY) {
    if (s.beard === 0) return '';
    const c = s.hair;
    if (s.beard === 1) { // stubble dots
        let d = '';
        for (let i = 0; i < 12; i++) {
            const x = cx - 10 + (i % 6) * 4;
            const y = chinY - 6 + Math.floor(i / 6) * 5;
            d += `<circle cx="${x}" cy="${y}" r="0.7" fill="${c}" opacity="0.45"/>`;
        }
        return d;
    }
    if (s.beard === 2) { // goatee
        return `<ellipse cx="${cx}" cy="${chinY + 2}" rx="6" ry="7" fill="${c}" opacity="0.9"/>`;
    }
    if (s.beard === 3) { // full short
        return `<path d="M${cx - 16} ${chinY - 10} Q${cx - 18} ${chinY + 6} ${cx} ${chinY + 10} Q${cx + 18} ${chinY + 6} ${cx + 16} ${chinY - 10}
            Q${cx} ${chinY - 2} ${cx - 16} ${chinY - 10}" fill="${c}" opacity="0.88"/>`;
    }
    // mustache
    return `<path d="M${cx - 10} ${chinY - 12} Q${cx - 4} ${chinY - 8} ${cx} ${chinY - 10} Q${cx + 4} ${chinY - 8} ${cx + 10} ${chinY - 12}"
        stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
}

function cartoonFaceSVG(id, size = 64) {
    const s = faceSeed(id);
    const W = 80, H = 96; // viewBox — chest up
    const cx = 40;
    const faceCy = 38;
    const faceR = 26;

    // eyes
    const eyeY = faceCy - 2;
    const eyeW = s.eyeShape === 2 ? 3.0 : (s.eyeShape === 1 ? 4.0 : 4.4);
    const eyeH = s.eyeShape === 2 ? 2.8 : (s.eyeShape === 1 ? 3.6 : 4.2);
    const pupilR = s.eyeShape === 2 ? 1.4 : 1.9;

    // brows
    const browY = eyeY - 7 - (s.brow % 2);
    const browW = 1.2 + s.brow * 0.35;

    // jersey body
    const jersey = `
        <path d="M12 72 Q18 62 28 64 L40 66 L52 64 Q62 62 68 72 L72 96 L8 96 Z" fill="${s.jerseyDark}"/>
        <path d="M28 64 L40 58 L52 64 L52 70 L40 72 L28 70 Z" fill="${s.jerseyDark}"/>
        <path d="M12 72 L18 68 L28 64" fill="none" stroke="${s.jerseyGold}" stroke-width="1.5"/>
        <path d="M68 72 L62 68 L52 64" fill="none" stroke="${s.jerseyGold}" stroke-width="1.5"/>
        <!-- collar -->
        <path d="M30 63 Q40 71 50 63" fill="none" stroke="${s.jerseyGold}" stroke-width="2.2"/>
        <rect x="20" y="74" width="40" height="3" rx="1" fill="${s.jerseyGold}" opacity="0.35"/>
        <!-- logo left chest -->
        <circle cx="26" cy="79" r="7" fill="${s.jerseyGold}"/>
        <text x="26" y="82.5" text-anchor="middle" font-size="9" font-weight="700" font-family="Arial,sans-serif" fill="#1a1a1a">F</text>
        <!-- gold sleeve trim hint -->
        <path d="M12 78 L16 78" stroke="${s.jerseyGold}" stroke-width="2"/>
        <path d="M68 78 L64 78" stroke="${s.jerseyGold}" stroke-width="2"/>
    `;

    const freckles = s.freckles ? `
        <circle cx="${cx - 10}" cy="${faceCy + 6}" r="0.8" fill="rgba(180,100,60,0.35)"/>
        <circle cx="${cx - 6}" cy="${faceCy + 9}" r="0.7" fill="rgba(180,100,60,0.3)"/>
        <circle cx="${cx + 8}" cy="${faceCy + 7}" r="0.8" fill="rgba(180,100,60,0.35)"/>
        <circle cx="${cx + 12}" cy="${faceCy + 10}" r="0.6" fill="rgba(180,100,60,0.3)"/>
    ` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${size}" height="${size * H / W}">
        <!-- shoulders / jersey -->
        ${jersey}
        <!-- neck -->
        <path d="M${cx - 10} 62 Q${cx} 70 ${cx + 10} 62 L${cx + 8} 72 L${cx - 8} 72 Z" fill="${s.skin}"/>
        <!-- ears -->
        ${earSVG(s, -1, cx, faceCy)}
        ${earSVG(s, 1, cx, faceCy)}
        <!-- head -->
        <circle cx="${cx}" cy="${faceCy}" r="${faceR}" fill="${s.skin}"/>
        <!-- hair -->
        ${hairSVG(s, cx, faceCy - faceR + 2)}
        <!-- brows -->
        <path d="M${cx - 14} ${browY + 2} Q${cx - 9} ${browY - 2} ${cx - 4} ${browY + 1}" stroke="${s.hair}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>
        <path d="M${cx + 4} ${browY + 1} Q${cx + 9} ${browY - 2} ${cx + 14} ${browY + 2}" stroke="${s.hair}" stroke-width="${browW}" fill="none" stroke-linecap="round"/>
        <!-- eyes -->
        <ellipse cx="${cx - 9}" cy="${eyeY}" rx="${eyeW}" ry="${eyeH}" fill="#fff"/>
        <circle cx="${cx - 8.5}" cy="${eyeY}" r="${pupilR}" fill="${s.eyes}"/>
        <circle cx="${cx - 8}" cy="${eyeY - 0.6}" r="0.5" fill="#fff" opacity="0.7"/>
        <ellipse cx="${cx + 9}" cy="${eyeY}" rx="${eyeW}" ry="${eyeH}" fill="#fff"/>
        <circle cx="${cx + 9.5}" cy="${eyeY}" r="${pupilR}" fill="${s.eyes}"/>
        <circle cx="${cx + 10}" cy="${eyeY - 0.6}" r="0.5" fill="#fff" opacity="0.7"/>
        <!-- nose -->
        ${noseSVG(s, cx, faceCy + 6)}
        <!-- mouth -->
        ${mouthSVG(s, cx, faceCy + 16)}
        ${freckles}
        <!-- beard -->
        ${beardSVG(s, cx, faceCy + 22)}
    </svg>`;
}

// Prefer JPG assets when present (p01-p07, commentator), else rich SVG
const faceAssets = {
    1: 'assets/players/p01.jpg',
    2: 'assets/players/p02.jpg',
    3: 'assets/players/p03.jpg',
    4: 'assets/players/p04.jpg',
    5: 'assets/players/p05.jpg',
    6: 'assets/players/p06.jpg',
    7: 'assets/players/p07.jpg',
    commentator: 'assets/players/commentator.jpg'
};

function faceHTML(id, size = 52, extraClass = '') {
    // Always use procedural SVG for full variety (chest-up, jersey, unique features).
    // JPG assets optional override only if USE_JPG_FACES is true.
    const USE_JPG_FACES = false;
    const src = USE_JPG_FACES ? faceAssets[id] : null;
    if (src) {
        return `<div class="cartoon-face ${extraClass}" style="width:${size}px;height:${size}px">
            <img src="${src}" alt="" width="${size}" height="${size}" style="width:100%;height:100%;object-fit:cover;display:block;" />
        </div>`;
    }
    const h = Math.round(size * 96 / 80);
    return `<div class="cartoon-face ${extraClass}" style="width:${size}px;height:${h}px">${cartoonFaceSVG(id, size)}</div>`;
}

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

function toggleListPlayer(id) {
    if (isListed(id)) {
        listedTransfers = listedTransfers.filter(x => x !== id);
    } else {
        listedTransfers = [...listedTransfers, id];
    }
    store.set('listed', listedTransfers);
    navigate('transfers');
}

function expandStand(type) {
    const costs = { standard: 350000, comfort: 550000, vip: 900000 };
    const add = { standard: 1500, comfort: 800, vip: 400 };
    const cost = costs[type];
    if (demo.club.balance < cost) {
        alert(lang === 'en' ? 'Not enough funds' : 'Недостаточно средств');
        return;
    }
    demo.club.balance -= cost;
    stadiumState[type] += add[type];
    store.set('stadium', stadiumState);
    updateBalanceUI();
    navigate('stadium');
}

function upgradeInfra(key) {
    if (stadiumState[key] >= 3) return;
    const cost = 400000 * stadiumState[key];
    if (demo.club.balance < cost) {
        alert(lang === 'en' ? 'Not enough funds' : 'Недостаточно средств');
        return;
    }
    demo.club.balance -= cost;
    stadiumState[key] += 1;
    store.set('stadium', stadiumState);
    updateBalanceUI();
    navigate('stadium');
}

function hireStaff(id) {
    const s = demo.staff.find(x => x.id === id);
    if (!s || s.hired) return;
    if (demo.club.balance < (s.cost || 0)) {
        alert(lang === 'en' ? 'Not enough funds' : 'Недостаточно средств');
        return;
    }
    demo.club.balance -= (s.cost || 0);
    s.hired = true;
    updateBalanceUI();
    navigate('staff');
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

function renderSidebar() {
    const nav = document.getElementById('sidebar');
    if (!nav) return;
    const items = [
        ['home', '🏠'], ['squad', '👥'], ['matches', '⚽'], ['table', '📊'],
        ['transfers', '🔄'], ['finance', '💰'], ['stadium', '🏟️'],
        ['staff', '👔'], ['settings', '⚙️']
    ];
    const active = document.querySelector('.nav-btn.active')?.dataset.page || 'home';
    nav.innerHTML = items.map(([page, icon]) => `
        <button class="nav-btn ${page === active ? 'active' : ''}" data-page="${page}">
            <span class="nav-icon">${icon}</span>
            <span class="nav-label">${t(page)}</span>
        </button>
    `).join('');
    nav.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => navigate(btn.dataset.page));
    });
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
    const SEC_PER_MATCH_MIN = 4;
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
        <div class="stats-grid">
            <div class="stat-box"><div class="stat-value">2</div><div class="stat-label">${t('place')}</div></div>
            <div class="stat-box"><div class="stat-value">18</div><div class="stat-label">${t('points')}</div></div>
            <div class="stat-box"><div class="stat-value">14</div><div class="stat-label">${t('scored')}</div></div>
            <div class="stat-box"><div class="stat-value">7</div><div class="stat-label">${t('conceded')}</div></div>
        </div>
        <div class="card">
            <div class="card-title">${t('nextMatch')}</div>
            <div class="next-match">
                <div class="team"><div class="team-logo">F</div><div class="team-name">Favourite FC</div></div>
                <div class="match-vs">VS</div>
                <div class="team"><div class="team-logo">Д</div><div class="team-name">${lang === 'en' ? demo.nextMatch.awayEn : demo.nextMatch.away}</div></div>
            </div>
            <div class="match-info">${t('championship')} • ${lang === 'en' ? demo.nextMatch.dateEn : demo.nextMatch.date}</div>
            <button class="btn btn-primary" style="width:100%;margin-top:14px;" onclick="navigate('matches')">${t('watchDemo')}</button>
        </div>
        <div class="card">
            <div class="card-title">${t('quickActions')}</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="btn btn-primary" onclick="navigate('squad')">${t('squad')}</button>
                <button class="btn btn-outline" onclick="navigate('matches')">${t('matches')}</button>
                <button class="btn btn-outline" onclick="navigate('transfers')">${t('transfers')}</button>
                <button class="btn btn-outline" onclick="navigate('staff')">${t('staff')}</button>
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
                            <div class="pc-avatar-wrap">
                                ${faceHTML(p.id, 52)}
                                <span class="pc-pos-badge">${p.pos}</span>
                            </div>
                            <div class="pc-rating">${p.rating}</div>
                        </div>
                        <div class="pc-name">${playerName(p)}</div>
                        <div class="pc-meta">${p.age} ${t('years')} · ${t('form')} ${p.form}/10</div>
                        <div class="pc-skills">
                            ${skillBar(t('pace'), p.skills.pace)}
                            ${skillBar(t('shoot'), p.skills.shoot)}
                            ${skillBar(t('pass'), p.skills.pass)}
                            ${skillBar(t('def'), p.skills.def)}
                            ${skillBar(t('phys'), p.skills.phys)}
                            ${skillBar(t('skill'), p.skills.skill)}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `,

    matches: () => `
        <div class="card">
            <div class="card-title">${t('demoMatch')}</div>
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
                        const pos = pitchPositions[slot.key];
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
            <div class="card-title">${t('leagueTable')}</div>
            <table class="league-table">
                <thead><tr><th>#</th><th>${t('team')}</th><th>${t('played')}</th><th>${t('pts')}</th></tr></thead>
                <tbody>
                    ${demo.table.map(r => `
                        <tr class="${r.team === 'Favourite FC' ? 'highlight' : ''}">
                            <td class="pos">${r.pos}</td>
                            <td>${teamName(r)}</td>
                            <td>${r.played}</td>
                            <td><strong>${r.pts}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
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
};

// ========== PLAYER MODAL ==========
function showPlayerModal(id) {
    const p = getPlayer(id);
    if (!p) return;
    const existing = document.getElementById('player-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'player-modal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-card">
            <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            <div class="modal-face">${faceHTML(p.id, 88)}</div>
            <div class="modal-name">${playerName(p)}</div>
            <div class="modal-meta">${p.pos} · ${p.age} ${t('years')} · OVR ${p.rating} · ${t('form')} ${p.form}/10</div>
            <div class="pc-skills" style="margin-top:16px;text-align:left;">
                ${skillBar(t('pace'), p.skills.pace)}
                ${skillBar(t('shoot'), p.skills.shoot)}
                ${skillBar(t('pass'), p.skills.pass)}
                ${skillBar(t('def'), p.skills.def)}
                ${skillBar(t('phys'), p.skills.phys)}
                ${skillBar(t('skill'), p.skills.skill)}
            </div>
            <p style="margin-top:12px;font-size:11px;color:var(--text-secondary);">${t('cartoonNote')}</p>
            <div style="margin-top:12px;display:flex;gap:8px;justify-content:center;">
                ${isListed(p.id)
                    ? `<button class="btn btn-outline btn-sm" onclick="toggleListPlayer(${p.id});this.closest('.modal-overlay').remove()">${t('unlist')}</button>`
                    : `<button class="btn btn-primary btn-sm" onclick="toggleListPlayer(${p.id});this.closest('.modal-overlay').remove()">${t('listPlayer')}</button>`}
            </div>
        </div>`;
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
}

// ========== NAVIGATION ==========
function navigate(page) {
    stopMatch();
    const content = document.getElementById('content');
    try {
        content.innerHTML = pages[page] ? pages[page]() : `<div class="empty-state">${lang === 'en' ? 'Page not found' : 'Страница не найдена'}</div>`;
    } catch (err) {
        console.error('Page render error:', page, err);
        content.innerHTML = `<div class="empty-state"><div class="icon">⚠️</div><div>${err.message}</div></div>`;
    }
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === page);
    });
    if (tg?.HapticFeedback) tg.HapticFeedback.selectionChanged();
}

// Globals for onclick
window.navigate = navigate;
window.startDemoMatch = startDemoMatch;
window.showPlayerModal = showPlayerModal;
window.stopMatch = stopMatch;
window.toggleListPlayer = toggleListPlayer;
window.expandStand = expandStand;
window.upgradeInfra = upgradeInfra;
window.hireStaff = hireStaff;
window.setLang = setLang;
window.setTheme = setTheme;

// Init
document.body.dataset.theme = theme;
applyChrome();
navigate('home');
