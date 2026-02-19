let habits = JSON.parse(localStorage.getItem('habits')) || [];
let habitData = JSON.parse(localStorage.getItem('habitData')) || {};
let notes = JSON.parse(localStorage.getItem('notes')) || {};
let currentDate = new Date();
let currentView = 'calendar';

const festivals = {
    '01-01': '🎆 New Year',
    '01-26': '🇮🇳 Republic Day',
    '02-14': '💝 Valentine\'s Day',
    '03-08': '👩 Women\'s Day',
    '04-22': '🌍 Earth Day',
    '05-01': '👷 Labour Day',
    '06-21': '🧘 Yoga Day',
    '08-15': '🇮🇳 Independence Day',
    '10-02': '🕊️ Gandhi Jayanti',
    '10-31': '🎃 Halloween',
    '11-14': '👶 Children\'s Day',
    '12-25': '🎄 Christmas',
    '12-31': '🎊 New Year Eve'
};

const quotes = [
    { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
    { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
    { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
    { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" }
];

const habitInput = document.getElementById('habitInput');
const addHabitBtn = document.getElementById('addHabitBtn');
const habitsList = document.getElementById('habitsList');
const heatmap = document.getElementById('heatmap');
const currentMonthEl = document.getElementById('currentMonth');
const currentMonthHeatEl = document.getElementById('currentMonthHeat');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const prevMonthHeatBtn = document.getElementById('prevMonthHeat');
const nextMonthHeatBtn = document.getElementById('nextMonthHeat');
const todayBtn = document.getElementById('todayBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const fileInput = document.getElementById('fileInput');
const calendarDays = document.getElementById('calendarDays');
const toggleBtns = document.querySelectorAll('.toggle-btn');
const datesScroll = document.getElementById('datesScroll');
const scrollLeftBtn = document.getElementById('scrollLeft');
const scrollRightBtn = document.getElementById('scrollRight');

const motivationImages = [
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=300&fit=crop',
    'https://images.unsplash.com/photo-1495364141860-b0d03eccd065?w=800&h=300&fit=crop',
    'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&h=300&fit=crop',
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=300&fit=crop'
];

addHabitBtn.addEventListener('click', addHabit);
habitInput.addEventListener('keypress', (e) => e.key === 'Enter' && addHabit());
prevMonthBtn.addEventListener('click', () => changeMonth(-1));
nextMonthBtn.addEventListener('click', () => changeMonth(1));
prevMonthHeatBtn.addEventListener('click', () => changeMonthHeat(-1));
nextMonthHeatBtn.addEventListener('click', () => changeMonthHeat(1));
todayBtn.addEventListener('click', goToToday);
exportBtn.addEventListener('click', exportData);
importBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', importData);
toggleBtns.forEach(btn => btn.addEventListener('click', toggleView));
scrollLeftBtn.addEventListener('click', () => datesScroll.scrollBy({ left: -200, behavior: 'smooth' }));
scrollRightBtn.addEventListener('click', () => datesScroll.scrollBy({ left: 200, behavior: 'smooth' }));

function toggleView(e) {
    currentView = e.target.dataset.view;
    toggleBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    if (currentView === 'calendar') {
        document.getElementById('calendarView').style.display = 'block';
        document.getElementById('heatmapView').style.display = 'none';
    } else {
        document.getElementById('calendarView').style.display = 'none';
        document.getElementById('heatmapView').style.display = 'block';
        renderHeatmap();
    }
}

function goToToday() {
    currentDate = new Date();
    renderCalendar();
}

function getFestival(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return festivals[`${month}-${day}`] || null;
}

function addHabit() {
    const habitName = habitInput.value.trim();
    if (!habitName) return;
    
    const habit = {
        id: Date.now(),
        name: habitName,
        createdAt: new Date().toISOString()
    };
    
    habits.push(habit);
    saveData();
    habitInput.value = '';
    renderHabits();
    updateStats();
}

function deleteHabit(id) {
    habits = habits.filter(h => h.id !== id);
    Object.keys(habitData).forEach(date => {
        habitData[date] = habitData[date].filter(hId => hId !== id);
        if (habitData[date].length === 0) delete habitData[date];
    });
    saveData();
    renderHabits();
    renderHeatmap();
    updateStats();
}

function toggleHabit(id) {
    const today = getDateString(new Date());
    if (!habitData[today]) habitData[today] = [];
    
    const index = habitData[today].indexOf(id);
    if (index > -1) {
        habitData[today].splice(index, 1);
        if (habitData[today].length === 0) delete habitData[today];
    } else {
        habitData[today].push(id);
    }
    
    saveData();
    renderHabits();
    renderHeatmap();
    renderHorizontalDates();
    updateStats();
}

function renderHabits() {
    const today = getDateString(new Date());
    habitsList.innerHTML = habits.map(habit => {
        const isChecked = habitData[today]?.includes(habit.id);
        const totalCount = Object.values(habitData).filter(arr => arr.includes(habit.id)).length;
        
        return `
            <div class="habit-item">
                <div class="habit-info">
                    <span class="habit-name">${habit.name}</span>
                    <span class="habit-count">${totalCount} days</span>
                </div>
                <div class="habit-actions">
                    <button class="check-btn ${isChecked ? 'checked' : ''}" onclick="toggleHabit(${habit.id})">
                        ${isChecked ? '✓ Done' : 'Mark'}
                    </button>
                    <button class="delete-btn" onclick="deleteHabit(${habit.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    currentMonthEl.textContent = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    calendarDays.innerHTML = '';
    
    for (let i = 0; i < firstDay.getDay(); i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day empty';
        calendarDays.appendChild(emptyCell);
    }
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const dateStr = getDateString(date);
        const count = habitData[dateStr]?.length || 0;
        const festival = getFestival(date);
        const isToday = date.getTime() === today.getTime();
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        
        const cell = document.createElement('div');
        cell.className = `calendar-day ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''}`;
        
        cell.innerHTML = `
            <div class="date-number">${day}</div>
            ${festival ? `<div class="festival">${festival}</div>` : ''}
            ${count > 0 ? `<div class="habit-dots">${'●'.repeat(Math.min(count, 5))}</div>` : ''}
            ${notes[dateStr] ? '<div class="note-indicator">📝</div>' : ''}
        `;
        
        cell.onclick = () => openDayModal(dateStr, date);
        calendarDays.appendChild(cell);
    }
}

function renderHeatmap() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    currentMonthHeatEl.textContent = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = (firstDay.getDay() + 6) % 7;
    
    heatmap.innerHTML = '';
    
    for (let i = 0; i < startOffset; i++) {
        const emptyCell = document.createElement('div');
        heatmap.appendChild(emptyCell);
    }
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const dateStr = getDateString(date);
        const count = habitData[dateStr]?.length || 0;
        const level = Math.min(Math.floor(count / Math.max(1, habits.length) * 5), 4);
        
        const cell = document.createElement('div');
        cell.className = `day-cell level-${level}`;
        cell.title = `${dateStr}: ${count} habit${count !== 1 ? 's' : ''} completed`;
        cell.onclick = () => openDayModal(dateStr, date);
        heatmap.appendChild(cell);
    }
}

function openDayModal(dateStr, date) {
    const count = habitData[dateStr]?.length || 0;
    const habitNames = habitData[dateStr]?.map(id => 
        habits.find(h => h.id === id)?.name
    ).filter(Boolean).join('\n• ') || 'No habits completed';
    
    const festival = getFestival(date);
    const note = notes[dateStr] || '';
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const fullDate = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    
    let message = `${dayName}, ${fullDate}\n`;
    if (festival) message += `${festival}\n`;
    message += `\n${count} habit${count !== 1 ? 's' : ''} completed:\n• ${habitNames}`;
    if (note) message += `\n\nNote: ${note}`;
    
    const newNote = prompt(message + '\n\nAdd/Edit note (or leave empty):', note);
    if (newNote !== null) {
        if (newNote.trim()) {
            notes[dateStr] = newNote.trim();
        } else {
            delete notes[dateStr];
        }
        localStorage.setItem('notes', JSON.stringify(notes));
        renderCalendar();
    }
}

function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderCalendar();
}

function changeMonthHeat(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderHeatmap();
}

function updateStats() {
    const dates = Object.keys(habitData).sort();
    const totalDays = dates.length;
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i <= 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        const dateStr = getDateString(checkDate);
        
        if (habitData[dateStr]?.length > 0) {
            tempStreak++;
            if (i === 0 || currentStreak > 0) currentStreak = tempStreak;
            longestStreak = Math.max(longestStreak, tempStreak);
        } else {
            if (i === 0) currentStreak = 0;
            tempStreak = 0;
        }
    }
    
    const totalPossibleDays = habits.length > 0 ? 
        Math.floor((today - new Date(Math.min(...habits.map(h => new Date(h.createdAt))))) / (1000 * 60 * 60 * 24)) + 1 : 1;
    const completionRate = habits.length > 0 ? 
        Math.round((Object.values(habitData).flat().length / (totalPossibleDays * habits.length)) * 100) : 0;
    
    document.getElementById('currentStreak').textContent = currentStreak;
    document.getElementById('longestStreak').textContent = longestStreak;
    document.getElementById('totalDays').textContent = totalDays;
    document.getElementById('completionRate').textContent = completionRate + '%';
}

function getDateString(date) {
    return date.toISOString().split('T')[0];
}

function saveData() {
    localStorage.setItem('habits', JSON.stringify(habits));
    localStorage.setItem('habitData', JSON.stringify(habitData));
}

function exportData() {
    const data = { habits, habitData };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habit-tracker-${getDateString(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (data.habits && data.habitData) {
                habits = data.habits;
                habitData = data.habitData;
                saveData();
                renderHabits();
                renderHeatmap();
                updateStats();
                alert('Data imported successfully!');
            }
        } catch (error) {
            alert('Invalid file format!');
        }
    };
    reader.readAsText(file);
    fileInput.value = '';
}

function renderHorizontalDates() {
    const today = new Date();
    datesScroll.innerHTML = '';
    
    for (let i = -15; i <= 15; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        const dateStr = getDateString(date);
        const count = habitData[dateStr]?.length || 0;
        const isToday = i === 0;
        const festival = getFestival(date);
        
        const dateCard = document.createElement('div');
        dateCard.className = `date-card ${isToday ? 'today' : ''} ${count > 0 ? 'has-habits' : ''}`;
        dateCard.innerHTML = `
            <div class="date-day">${date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
            <div class="date-number">${date.getDate()}</div>
            <div class="date-month">${date.toLocaleDateString('en-US', { month: 'short' })}</div>
            ${festival ? `<div class="date-festival">${festival.split(' ')[0]}</div>` : ''}
            ${count > 0 ? `<div class="date-count">${count}</div>` : ''}
        `;
        dateCard.onclick = () => openDayModal(dateStr, date);
        datesScroll.appendChild(dateCard);
    }
    
    setTimeout(() => {
        const todayCard = datesScroll.querySelector('.date-card.today');
        if (todayCard) {
            todayCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }, 100);
}

function displayQuote() {
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    const img = motivationImages[Math.floor(Math.random() * motivationImages.length)];
    document.getElementById('motivationalQuote').textContent = `"${quote.text}"`;
    document.getElementById('quoteAuthor').textContent = `— ${quote.author}`;
    document.getElementById('motivationImg').src = img;
}

renderHabits();
renderCalendar();
renderHorizontalDates();
updateStats();
displayQuote();
setInterval(displayQuote, 30000);
