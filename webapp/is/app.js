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
        { pos: "GK", name: "Алексей Воронов", age: 28, rating: 78, form: 7 },
        { pos: "CB", name: "Игорь Соколов", age: 31, rating: 75, form: 6 },
        { pos: "CB", name: "Дмитрий Ковалёв", age: 24, rating: 72, form: 8 },
        { pos: "LB", name: "Артём Лебедев", age: 26, rating: 71, form: 7 },
        { pos: "RB", name: "Никита Орлов", age: 23, rating: 70, form: 6 },
        { pos: "CM", name: "Максим Белов", age: 27, rating: 76, form: 8 },
        { pos: "CM", name: "Павел Морозов", age: 25, rating: 74, form: 7 },
        { pos: "AM", name: "Егор Волков", age: 22, rating: 77, form: 9 },
        { pos: "LW", name: "Кирилл Зайцев", age: 24, rating: 73, form: 7 },
        { pos: "RW", name: "Андрей Крылов", age: 26, rating: 72, form: 6 },
        { pos: "ST", name: "Роман Фёдоров", age: 29, rating: 79, form: 8 }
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
            <div class="card-title">Основной состав</div>
            ${demo.squad.map(p => `
                <div class="player-row">
                    <div class="player-pos">${p.pos}</div>
                    <div class="player-info">
                        <div class="player-name">${p.name}</div>
                        <div class="player-meta">${p.age} лет • Форма ${p.form}/10</div>
                    </div>
                    <div class="player-rating">${p.rating}</div>
                </div>
            `).join('')}
        </div>
    `,

    matches: () => `
        <div class="card">
            <div class="card-title">Ближайшие матчи</div>
            <div class="empty-state">
                <div class="icon">⚽</div>
                <div>Расписание матчей появится здесь</div>
                <div style="margin-top:8px;font-size:12px;">Демо-версия</div>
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
                Версия 0.1.0 (демо)<br>
                Все данные демонстрационные.
            </div>
        </div>
    `
};

// ========== NAVIGATION ==========
function navigate(page) {
    const content = document.getElementById('content');
    content.innerHTML = pages[page] ? pages[page]() : '<div class="empty-state">Страница не найдена</div>';

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === page);
    });

    // Telegram haptic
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