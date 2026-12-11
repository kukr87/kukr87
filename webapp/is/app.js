// Favourite Football Manager — Frontend

const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0a0a0a');
    tg.setBackgroundColor('#0a0a0a');
}

// ========== DEMO DATA ==========
const demo = {
    club: {
        name: "Favourite FC",
        balance: 12450000,
        division: "Дивизион 1",
        season: 1
    },
    squad: [
        { id: 1,  pos: "GK", name: "Алексей Воронов", age: 28, rating: 78, form: 7, skills: { pace: 42, shoot: 18, pass: 55, def: 82, phys: 76, skill: 35 } },
        { id: 2,  pos: "CB", name: "Игорь Соколов", age: 31, rating: 75, form: 6, skills: { pace: 58, shoot: 32, pass: 62, def: 80, phys: 84, skill: 48 } },
        { id: 3,  pos: "CB", name: "Дмитрий Ковалёв", age: 24, rating: 72, form: 8, skills: { pace: 68, shoot: 28, pass: 65, def: 76, phys: 78, skill: 52 } },
        { id: 4,  pos: "LB", name: "Артём Лебедев", age: 26, rating: 71, form: 7, skills: { pace: 78, shoot: 40, pass: 70, def: 68, phys: 72, skill: 65 } },
        { id: 5,  pos: "RB", name: "Никита Орлов", age: 23, rating: 70, form: 6, skills: { pace: 80, shoot: 38, pass: 68, def: 66, phys: 70, skill: 62 } },
        { id: 6,  pos: "CDM", name: "Максим Белов", age: 27, rating: 76, form: 8, skills: { pace: 65, shoot: 55, pass: 78, def: 74, phys: 80, skill: 70 } },
        { id: 7,  pos: "CM", name: "Павел Морозов", age: 25, rating: 74, form: 7, skills: { pace: 70, shoot: 62, pass: 80, def: 58, phys: 68, skill: 75 } },
        { id: 8,  pos: "CM", name: "Сергей Гришин", age: 29, rating: 73, form: 6, skills: { pace: 66, shoot: 58, pass: 76, def: 62, phys: 72, skill: 68 } },
        { id: 9,  pos: "AM", name: "Егор Волков", age: 22, rating: 77, form: 9, skills: { pace: 76, shoot: 72, pass: 82, def: 40, phys: 62, skill: 85 } },
        { id: 10, pos: "LW", name: "Кирилл Зайцев", age: 24, rating: 73, form: 7, skills: { pace: 86, shoot: 68, pass: 70, def: 32, phys: 58, skill: 78 } },
        { id: 11, pos: "RW", name: "Андрей Крылов", age: 26, rating: 72, form: 6, skills: { pace: 84, shoot: 70, pass: 68, def: 30, phys: 60, skill: 76 } },
        { id: 12, pos: "ST", name: "Роман Фёдоров", age: 29, rating: 79, form: 8, skills: { pace: 78, shoot: 84, pass: 62, def: 28, phys: 80, skill: 72 } },
        { id: 13, pos: "ST", name: "Илья Новиков", age: 21, rating: 68, form: 7, skills: { pace: 82, shoot: 72, pass: 55, def: 25, phys: 68, skill: 70 } },
        { id: 14, pos: "GK", name: "Владимир Петров", age: 34, rating: 72, form: 5, skills: { pace: 35, shoot: 15, pass: 50, def: 78, phys: 74, skill: 30 } },
        { id: 15, pos: "CB", name: "Олег Титов", age: 22, rating: 67, form: 6, skills: { pace: 64, shoot: 25, pass: 58, def: 72, phys: 76, skill: 45 } },
        { id: 16, pos: "CM", name: "Денис Смирнов", age: 20, rating: 65, form: 7, skills: { pace: 72, shoot: 55, pass: 70, def: 50, phys: 62, skill: 68 } },
        { id: 17, pos: "LW", name: "Тимур Алиев", age: 23, rating: 69, form: 8, skills: { pace: 88, shoot: 65, pass: 66, def: 28, phys: 55, skill: 80 } },
        { id: 18, pos: "RB", name: "Ярослав Кузнецов", age: 27, rating: 68, form: 5, skills: { pace: 74, shoot: 35, pass: 65, def: 70, phys: 75, skill: 58 } },
        { id: 19, pos: "AM", name: "Артём Соловьёв", age: 19, rating: 66, form: 8, skills: { pace: 74, shoot: 68, pass: 74, def: 35, phys: 58, skill: 82 } },
        { id: 20, pos: "ST", name: "Максим Ершов", age: 25, rating: 71, form: 7, skills: { pace: 76, shoot: 78, pass: 58, def: 30, phys: 74, skill: 68 } }
    ],
    table: [
        { pos: 1, team: "Звезда", played: 8, pts: 20 },
        { pos: 2, team: "Favourite FC", played: 8, pts: 18 },
        { pos: 3, team: "Динамо", played: 8, pts: 16 },
        { pos: 4, team: "Спартак", played: 8, pts: 14 },
        { pos: 5, team: "Локомотив", played: 8, pts: 12 },
        { pos: 6, team: "Торпедо", played: 8, pts: 10 },
        { pos: 7, team: "Рубин", played: 8, pts: 8 },
        { pos: 8, team: "Урал", played: 8, pts: 5 }
    ],
    nextMatch: {
        home: "Favourite FC",
        away: "Динамо",
        date: "Сб, 14:00",
        competition: "Чемпионат"
    }
};

// Starting XI positions on pitch (percent: left, top) — 4-3-3
const pitchPositions = {
    // Favourite (bottom half, attacking up)
    GK:  { left: 50, top: 92 },
    LB:  { left: 15, top: 75 },
    CB1: { left: 35, top: 78 },
    CB2: { left: 65, top: 78 },
    RB:  { left: 85, top: 75 },
    CDM: { left: 50, top: 62 },
    CM1: { left: 30, top: 52 },
    CM2: { left: 70, top: 52 },
    LW:  { left: 18, top: 32 },
    ST:  { left: 50, top: 22 },
    RW:  { left: 82, top: 32 },
    // Opponent (top half)
    oGK:  { left: 50, top: 8 },
    oLB:  { left: 85, top: 25 },
    oCB1: { left: 65, top: 22 },
    oCB2: { left: 35, top: 22 },
    oRB:  { left: 15, top: 25 },
    oCDM: { left: 50, top: 38 },
    oCM1: { left: 70, top: 48 },
    oCM2: { left: 30, top: 48 },
    oLW:  { left: 82, top: 68 },
    oST:  { left: 50, top: 78 },
    oRW:  { left: 18, top: 68 }
};

// Demo match events (match minute → event). Real duration ~30 min → scale 20s per match min
const matchEvents = [
    { min: 0,  type: "start", text: "Судья даёт свисток! Матч Favourite FC — Динамо начался!" },
    { min: 8,  type: "chance", text: "Зайцев на левом фланге уходит от защитника... удар! Мимо ворот." },
    { min: 14, type: "goal", team: "home", scorer: "Роман Фёдоров", text: "ГОООЛ! Фёдоров замыкает передачу Волкова! 1:0!" },
    { min: 22, type: "yellow", team: "away", player: "Иванов", text: "Жёлтая карточка Иванову (Динамо) за срыв атаки." },
    { min: 31, type: "chance", text: "Крылов с правого края навешивает — Ковалёв головой! Вратарь выносит." },
    { min: 38, type: "goal", team: "away", scorer: "Смирнов", text: "Голевая ошибка в центре! Смирнов (Динамо) бьёт точно — 1:1." },
    { min: 45, type: "half", text: "Конец первого тайма. Счёт 1:1. Команды уходят на перерыв." },
    { min: 46, type: "second", text: "Второй тайм! Favourite в атаке с первых секунд." },
    { min: 53, type: "yellow", team: "home", player: "Соколов", text: "Соколов получает жёлтую за жёсткий отбор в центре поля." },
    { min: 61, type: "chance", text: "Волков с линии штрафной! Удар в штангу! Какой момент!" },
    { min: 67, type: "goal", team: "home", scorer: "Егор Волков", text: "ГОООЛ! Волков подбирает отскок и пробивает в угол! 2:1!" },
    { min: 74, type: "sub", text: "Замена: Новиков вместо Зайцева. Свежие ноги на фланге." },
    { min: 81, type: "chance", text: "Динамо наседает. Угловой... удар головой — Воронов в броске!" },
    { min: 87, type: "goal", team: "home", scorer: "Илья Новиков", text: "ГОООЛ! Контратака! Новиков уходит один на один и кладёт в девятку! 3:1!" },
    { min: 90, type: "end", text: "Финальный свисток! Favourite FC побеждает 3:1! Отличная игра!" }
];

// Starting XI mapping for pitch
const startingXI = [
    { key: "GK",  playerId: 1 },
    { key: "LB",  playerId: 4 },
    { key: "CB1", playerId: 2 },
    { key: "CB2", playerId: 3 },
    { key: "RB",  playerId: 5 },
    { key: "CDM", playerId: 6 },
    { key: "CM1", playerId: 7 },
    { key: "CM2", playerId: 8 },
    { key: "LW",  playerId: 10 },
    { key: "ST",  playerId: 12 },
    { key: "RW",  playerId: 11 }
];

const opponentXI = [
    { key: "oGK",  name: "Кузнецов", pos: "GK" },
    { key: "oLB",  name: "Иванов", pos: "LB" },
    { key: "oCB1", name: "Петров", pos: "CB" },
    { key: "oCB2", name: "Сидоров", pos: "CB" },
    { key: "oRB",  name: "Козлов", pos: "RB" },
    { key: "oCDM", name: "Морозов", pos: "CDM" },
    { key: "oCM1", name: "Васильев", pos: "CM" },
    { key: "oCM2", name: "Николаев", pos: "CM" },
    { key: "oLW",  name: "Смирнов", pos: "LW" },
    { key: "oST",  name: "Алексеев", pos: "ST" },
    { key: "oRW",  name: "Фёдоров", pos: "RW" }
];

// ========== HELPERS ==========
function getPlayer(id) {
    return demo.squad.find(p => p.id === id);
}

function avatarColor(pos) {
    const map = {
        GK: "#1a5c3a", CB: "#2a4a6a", LB: "#2a4a6a", RB: "#2a4a6a",
        CDM: "#4a3a1a", CM: "#4a3a1a", AM: "#5a2a4a",
        LW: "#5a2a2a", RW: "#5a2a2a", ST: "#6a1a1a"
    };
    return map[pos] || "#333";
}

function initials(name) {
    const parts = name.split(" ");
    return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
}

function skillBar(label, value) {
    const color = value >= 80 ? "var(--success)" : value >= 65 ? "var(--gold)" : "var(--text-secondary)";
    return `
        <div class="skill-row">
            <span class="skill-label">${label}</span>
            <div class="skill-bar"><div class="skill-fill" style="width:${value}%;background:${color}"></div></div>
            <span class="skill-val">${value}</span>
        </div>
    `;
}

// ========== MATCH STATE ==========
let matchState = {
    running: false,
    matchMinute: 0,
    scoreHome: 0,
    scoreAway: 0,
    eventIndex: 0,
    intervalId: null,
    realStart: null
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
    matchState = {
        running: true,
        matchMinute: 0,
        scoreHome: 0,
        scoreAway: 0,
        eventIndex: 0,
        intervalId: null,
        realStart: Date.now()
    };

    // 30 real min = 90 match min → 20s per match min. Demo speed: 4s (~6 min total)
    const SEC_PER_MATCH_MIN = 4; // set 20 for full 30-min experience

    const scoreEl = document.getElementById("live-score");
    const timeEl = document.getElementById("live-time");
    const logEl = document.getElementById("commentator-log");
    const btn = document.getElementById("btn-start-match");

    if (scoreEl) scoreEl.textContent = "0 : 0";
    if (timeEl) timeEl.textContent = "0'";
    if (logEl) logEl.innerHTML = "";
    if (btn) {
        btn.disabled = true;
        btn.textContent = "● Идёт матч...";
        btn.style.opacity = "0.6";
    }

    function addComment(text, type = "info") {
        if (!logEl) return;
        const div = document.createElement("div");
        div.className = `comment-line comment-${type}`;
        div.innerHTML = `<span class="comment-min">${String(matchState.matchMinute).padStart(2, "0")}'</span> ${text}`;
        logEl.prepend(div);
        while (logEl.children.length > 12) logEl.removeChild(logEl.lastChild);
    }

    function finishMatchUI() {
        stopMatch();
        if (timeEl) timeEl.textContent = "FT";
        if (btn) {
            btn.disabled = false;
            btn.textContent = "▶ Перезапустить";
            btn.style.opacity = "1";
        }
    }

    function processEvents() {
        while (matchState.eventIndex < matchEvents.length &&
               matchEvents[matchState.eventIndex].min <= matchState.matchMinute) {
            const ev = matchEvents[matchState.eventIndex];
            matchState.eventIndex++;

            if (ev.type === "goal") {
                if (ev.team === "home") matchState.scoreHome++;
                else matchState.scoreAway++;
                if (scoreEl) scoreEl.textContent = `${matchState.scoreHome} : ${matchState.scoreAway}`;
                addComment(ev.text, "goal");
                if (tg?.HapticFeedback) tg.HapticFeedback.notificationOccurred("success");
            } else if (ev.type === "yellow") {
                addComment(ev.text, "yellow");
            } else if (ev.type === "half" || ev.type === "second" || ev.type === "end") {
                addComment(ev.text, "system");
            } else {
                addComment(ev.text, "info");
            }

            if (ev.type === "end") {
                finishMatchUI();
                return;
            }
        }
    }

    matchState.intervalId = setInterval(() => {
        if (!matchState.running) return;
        matchState.matchMinute++;
        if (timeEl) timeEl.textContent = matchState.matchMinute <= 90 ? `${matchState.matchMinute}'` : "90+";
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

// ========== PAGES ==========
const pages = {
    home: () => `
        <div class="stats-grid">
            <div class="stat-box">
                <div class="stat-value">2</div>
                <div class="stat-label">Место</div>
            </div>
            <div class="stat-box">
                <div class="stat-value">18</div>
                <div class="stat-label">Очки</div>
            </div>
            <div class="stat-box">
                <div class="stat-value">14</div>
                <div class="stat-label">Забито</div>
            </div>
            <div class="stat-box">
                <div class="stat-value">7</div>
                <div class="stat-label">Пропущено</div>
            </div>
        </div>

        <div class="card">
            <div class="card-title">Следующий матч</div>
            <div class="next-match">
                <div class="team">
                    <div class="team-logo">F</div>
                    <div class="team-name">${demo.nextMatch.home}</div>
                </div>
                <div class="match-vs">VS</div>
                <div class="team">
                    <div class="team-logo">Д</div>
                    <div class="team-name">${demo.nextMatch.away}</div>
                </div>
            </div>
            <div class="match-info">${demo.nextMatch.competition} • ${demo.nextMatch.date}</div>
            <button class="btn btn-primary" style="width:100%;margin-top:14px;" onclick="navigate('matches')">Смотреть демо-матч</button>
        </div>

        <div class="card">
            <div class="card-title">Быстрые действия</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="btn btn-primary" onclick="navigate('squad')">Состав</button>
                <button class="btn btn-outline" onclick="navigate('matches')">Матчи</button>
                <button class="btn btn-outline" onclick="navigate('transfers')">Трансферы</button>
            </div>
        </div>
    `,

    squad: () => `
        <div class="card">
            <div class="card-title">Состав клуба · 20 игроков</div>
            <div class="squad-grid">
                ${demo.squad.map(p => `
                    <div class="player-card" onclick="showPlayerModal(${p.id})">
                        <div class="pc-top">
                            <div class="pc-avatar" style="background:${avatarColor(p.pos)}">
                                <span class="pc-initials">${initials(p.name)}</span>
                                <span class="pc-pos-badge">${p.pos}</span>
                            </div>
                            <div class="pc-rating">${p.rating}</div>
                        </div>
                        <div class="pc-name">${p.name}</div>
                        <div class="pc-meta">${p.age} лет · Форма ${p.form}/10</div>
                        <div class="pc-skills">
                            ${skillBar("Темп", p.skills.pace)}
                            ${skillBar("Удар", p.skills.shoot)}
                            ${skillBar("Пас", p.skills.pass)}
                            ${skillBar("Защ", p.skills.def)}
                            ${skillBar("Физ", p.skills.phys)}
                            ${skillBar("Тех", p.skills.skill)}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `,

    matches: () => `
        <div class="card">
            <div class="card-title">Демо-матч · Favourite FC — Динамо</div>
            <div class="live-header">
                <div class="live-teams">
                    <span class="live-team home">Favourite</span>
                    <span class="live-score" id="live-score">0 : 0</span>
                    <span class="live-team away">Динамо</span>
                </div>
                <div class="live-time" id="live-time">—</div>
            </div>

            <div class="pitch-wrap">
                <div class="pitch">
                    <div class="pitch-half pitch-top"></div>
                    <div class="pitch-center-line"></div>
                    <div class="pitch-circle"></div>
                    <div class="pitch-penalty top"></div>
                    <div class="pitch-penalty bottom"></div>
                    <div class="pitch-goal top"></div>
                    <div class="pitch-goal bottom"></div>

                    ${startingXI.map(slot => {
                        const p = getPlayer(slot.playerId);
                        const pos = pitchPositions[slot.key];
                        return `
                            <div class="pitch-player home-player" style="left:${pos.left}%;top:${pos.top}%;" title="${p.name}">
                                <div class="pp-circle" style="background:${avatarColor(p.pos)}">
                                    <span>${initials(p.name)}</span>
                                </div>
                                <div class="pp-name">${p.name.split(" ")[1] || p.name}</div>
                            </div>
                        `;
                    }).join('')}

                    ${opponentXI.map(slot => {
                        const pos = pitchPositions[slot.key];
                        return `
                            <div class="pitch-player away-player" style="left:${pos.left}%;top:${pos.top}%;" title="${slot.name}">
                                <div class="pp-circle away">
                                    <span>${slot.name.slice(0, 2).toUpperCase()}</span>
                                </div>
                                <div class="pp-name">${slot.name}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <div class="commentator">
                <div class="commentator-header">
                    <span class="comm-icon">🎙️</span>
                    <span>Комментатор</span>
                    <button class="btn btn-primary btn-sm" id="btn-start-match" onclick="startDemoMatch()">▶ Запустить матч</button>
                </div>
                <div class="commentator-log" id="commentator-log">
                    <div class="comment-line comment-system">Нажмите «Запустить матч», чтобы начать демо (ускоренный режим ~6 мин ≈ 90').</div>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-title">Последние результаты</div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Favourite FC 2 – 1 Спартак</div>
                    <div class="player-meta">Чемпионат • Победа</div>
                </div>
                <div style="color:var(--success);font-weight:600;">W</div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Звезда 1 – 1 Favourite FC</div>
                    <div class="player-meta">Чемпионат • Ничья</div>
                </div>
                <div style="color:var(--text-secondary);font-weight:600;">D</div>
            </div>
        </div>
    `,

    table: () => `
        <div class="card">
            <div class="card-title">Турнирная таблица</div>
            <table class="league-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Команда</th>
                        <th>И</th>
                        <th>О</th>
                    </tr>
                </thead>
                <tbody>
                    ${demo.table.map(r => `
                        <tr class="${r.team === 'Favourite FC' ? 'highlight' : ''}">
                            <td class="pos">${r.pos}</td>
                            <td>${r.team}</td>
                            <td>${r.played}</td>
                            <td><strong>${r.pts}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `,

    transfers: () => `
        <div class="card">
            <div class="card-title">Трансферный рынок</div>
            <div class="empty-state">
                <div class="icon">🔄</div>
                <div>Список игроков на рынке</div>
                <div style="margin-top:8px;font-size:12px;">Функционал в разработке</div>
            </div>
            <button class="btn btn-primary" style="width:100%;margin-top:12px;">Искать игроков</button>
        </div>
    `,

    finance: () => `
        <div class="stats-grid">
            <div class="stat-box">
                <div class="stat-value" style="font-size:16px;">12.45M</div>
                <div class="stat-label">Баланс</div>
            </div>
            <div class="stat-box">
                <div class="stat-value" style="font-size:16px;">+840K</div>
                <div class="stat-label">Неделя</div>
            </div>
        </div>
        <div class="card">
            <div class="card-title">Доходы / Расходы</div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Билеты</div>
                    <div class="player-meta">Последний матч</div>
                </div>
                <div style="color:var(--success);">+320 000</div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Зарплаты</div>
                    <div class="player-meta">Неделя</div>
                </div>
                <div style="color:var(--danger);">−180 000</div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Спонсоры</div>
                    <div class="player-meta">Еженедельно</div>
                </div>
                <div style="color:var(--success);">+700 000</div>
            </div>
        </div>
    `,

    stadium: () => `
        <div class="card">
            <div class="card-title">Стадион «Favourite Arena»</div>
            <div class="stats-grid">
                <div class="stat-box">
                    <div class="stat-value">18 500</div>
                    <div class="stat-label">Вместимость</div>
                </div>
                <div class="stat-box">
                    <div class="stat-value">72%</div>
                    <div class="stat-label">Заполняемость</div>
                </div>
            </div>
            <div class="empty-state" style="padding:20px;">
                <div class="icon">🏟️</div>
                <div>Улучшения стадиона</div>
                <button class="btn btn-outline" style="margin-top:12px;">Расширить трибуны</button>
            </div>
        </div>
    `,

    settings: () => `
        <div class="card">
            <div class="card-title">Настройки</div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Уведомления</div>
                    <div class="player-meta">Матчи и трансферы</div>
                </div>
                <div style="color:var(--gold);">Вкл</div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Язык</div>
                    <div class="player-meta">Интерфейс</div>
                </div>
                <div>Русский</div>
            </div>
            <div class="player-row">
                <div class="player-info">
                    <div class="player-name">Тема</div>
                    <div class="player-meta">Чёрно-золотая</div>
                </div>
                <div style="color:var(--gold);">●</div>
            </div>
        </div>
        <div class="card">
            <div class="card-title">О приложении</div>
            <div style="font-size:13px;color:var(--text-secondary);line-height:1.5;">
                <strong style="color:var(--gold);">Favourite</strong> — оригинальный футбольный менеджер.<br>
                Версия 0.2.0 (демо-матч + состав)<br>
                Все данные демонстрационные.
            </div>
        </div>
    `
};

// ========== PLAYER MODAL ==========
function showPlayerModal(id) {
    const p = getPlayer(id);
    if (!p) return;

    const existing = document.getElementById("player-modal");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "player-modal";
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-card">
            <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            <div class="modal-avatar" style="background:${avatarColor(p.pos)}">
                <span class="pc-initials" style="font-size:28px;">${initials(p.name)}</span>
            </div>
            <div class="modal-name">${p.name}</div>
            <div class="modal-meta">${p.pos} · ${p.age} лет · OVR ${p.rating} · Форма ${p.form}/10</div>
            <div class="pc-skills" style="margin-top:16px;">
                ${skillBar("Темп", p.skills.pace)}
                ${skillBar("Удар", p.skills.shoot)}
                ${skillBar("Пас", p.skills.pass)}
                ${skillBar("Защита", p.skills.def)}
                ${skillBar("Физика", p.skills.phys)}
                ${skillBar("Техника", p.skills.skill)}
            </div>
            <p style="margin-top:14px;font-size:12px;color:var(--text-secondary);text-align:center;">
                Портрет в стиле мультфильма (от плеча) появится позже
            </p>
        </div>
    `;
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
}

// ========== NAVIGATION ==========
function navigate(page) {
    stopMatch(); // stop any running match when leaving
    const content = document.getElementById('content');
    content.innerHTML = pages[page] ? pages[page]() : '<div class="empty-state">Страница не найдена</div>';

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === page);
    });

    if (tg?.HapticFeedback) {
        tg.HapticFeedback.selectionChanged();
    }
}

// Init
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.page));
});

// Start on home
navigate('home');

// Update balance from demo
document.getElementById('balance').textContent = demo.club.balance.toLocaleString('ru-RU');
