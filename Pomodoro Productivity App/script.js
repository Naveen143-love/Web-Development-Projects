const MODES = {
    pomodoro: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
};

const QUOTES = [
    "Focus on being productive instead of busy.",
    "The secret of getting ahead is getting started.",
    "You don't have to be great to start, but you have to start to be great.",
    "Success is the sum of small efforts repeated day in and day out.",
    "The way to get started is to quit talking and begin doing.",
    "Don't watch the clock; do what it does. Keep going.",
    "The future depends on what you do today.",
    "Believe you can and you're halfway there."
];

const SOUNDS = {
    bell: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0pBSh+zPDajzsKElyx6OyrWBUIQ5zd8sFuJAUuhM/z24k2CBhku+zooVARC0yl4fG5ZRwFNo3V7859KQUofsz',
    chime: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0pBSh+zPDajzsKElyx6OyrWBUIQ5zd8sFuJAUuhM/z24k2CBhku+zooVARC0yl4fG5ZRwFNo3V7859KQUofsz',
    ding: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGGS57OihUBELTKXh8bllHAU2jdXvzn0pBSh+zPDajzsKElyx6OyrWBUIQ5zd8sFuJAUuhM/z24k2CBhku+zooVARC0yl4fG5ZRwFNo3V7859KQUofsz'
};

let currentMode = 'pomodoro';
let timeLeft = MODES[currentMode];
let isRunning = false;
let timerInterval = null;
let sessions = 0;
let stats = {
    pomodoros: 0,
    minutes: 0,
    tasksCompleted: 0
};
let settings = {
    pomodoroTime: 25,
    shortBreakTime: 5,
    longBreakTime: 15,
    sound: 'bell',
    autoStart: false,
    showQuotes: true
};
let weeklyData = [];

const timeDisplay = document.getElementById('timeDisplay');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const sessionCount = document.getElementById('sessionCount');
const modeButtons = document.querySelectorAll('.mode-btn');
const themeToggle = document.getElementById('themeToggle');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const progressBar = document.querySelector('.progress-ring-bar');
const taskPriority = document.getElementById('taskPriority');
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const closeSettings = document.getElementById('closeSettings');
const saveSettings = document.getElementById('saveSettings');
const autoStartCheck = document.getElementById('autoStart');
const focusModeBtn = document.getElementById('focusMode');
const exportBtn = document.getElementById('exportBtn');
const quoteSection = document.getElementById('quoteSection');
const quoteText = document.getElementById('quoteText');

// Initialize
loadSettings();
loadData();
updateDisplay();
updateStats();
renderWeeklyChart();

// Mode switching
modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (isRunning) return;
        modeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentMode = btn.dataset.mode;
        timeLeft = MODES[currentMode];
        updateDisplay();
        resetProgress();
    });
});

// Timer controls
startBtn.addEventListener('click', () => {
    if (isRunning) {
        pauseTimer();
    } else {
        startTimer();
    }
});

resetBtn.addEventListener('click', () => {
    resetTimer();
});

function startTimer() {
    isRunning = true;
    startBtn.textContent = 'Pause';
    timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay();
        updateProgress();
        
        if (timeLeft === 0) {
            timerComplete();
        }
    }, 1000);
}

function pauseTimer() {
    isRunning = false;
    startBtn.textContent = 'Start';
    clearInterval(timerInterval);
}

function resetTimer() {
    pauseTimer();
    timeLeft = MODES[currentMode];
    updateDisplay();
    resetProgress();
}

function timerComplete() {
    pauseTimer();
    playSound();
    
    if (currentMode === 'pomodoro') {
        sessions++;
        stats.pomodoros++;
        stats.minutes += settings.pomodoroTime;
        sessionCount.textContent = sessions;
        updateStats();
        saveData();
        updateWeeklyData();
        
        if (sessions % 4 === 0) {
            switchMode('long');
        } else {
            switchMode('short');
        }
        
        if (settings.showQuotes) {
            showQuote();
        }
    } else {
        switchMode('pomodoro');
        hideQuote();
    }
    
    showNotification();
    
    if (settings.autoStart) {
        setTimeout(() => startTimer(), 3000);
    }
}

function switchMode(mode) {
    modeButtons.forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
    currentMode = mode;
    timeLeft = MODES[currentMode];
    updateDisplay();
    resetProgress();
}

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.title = `${timeDisplay.textContent} - Pomodoro Timer`;
}

function updateProgress() {
    const totalTime = MODES[currentMode];
    const progress = (totalTime - timeLeft) / totalTime;
    const circumference = 2 * Math.PI * 140;
    const offset = circumference - (progress * circumference);
    progressBar.style.strokeDashoffset = offset;
}

function resetProgress() {
    progressBar.style.strokeDashoffset = 880;
}

function playSound() {
    if (settings.sound === 'none') return;
    const audio = new Audio(SOUNDS[settings.sound] || SOUNDS.bell);
    audio.play().catch(() => {});
}

function showNotification() {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Pomodoro Timer', {
            body: currentMode === 'pomodoro' ? 'Time for a break!' : 'Time to focus!',
            icon: '🍅'
        });
    }
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// Theme toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    themeToggle.textContent = document.body.classList.contains('light-theme') ? '☀️' : '🌙';
    localStorage.setItem('theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
});

// Load theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeToggle.textContent = '☀️';
}

// Task management
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    
    const task = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: taskPriority.value
    };
    
    createTaskElement(task);
    saveTask(task);
    taskInput.value = '';
}

function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item priority-${task.priority || 'medium'}`;
    if (task.completed) li.classList.add('completed');
    li.dataset.id = task.id;
    
    li.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <span class="task-text">${task.text}</span>
        <button class="task-delete">×</button>
    `;
    
    li.querySelector('.task-checkbox').addEventListener('change', (e) => {
        toggleTask(task.id, e.target.checked);
    });
    
    li.querySelector('.task-delete').addEventListener('click', () => {
        deleteTask(task.id);
    });
    
    taskList.appendChild(li);
}

function toggleTask(id, completed) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = completed;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        document.querySelector(`[data-id="${id}"]`).classList.toggle('completed');
        
        if (completed) {
            stats.tasksCompleted++;
            updateStats();
            saveData();
        }
    }
}

function deleteTask(id) {
    const tasks = getTasks().filter(t => t.id !== id);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    document.querySelector(`[data-id="${id}"]`).remove();
}

function saveTask(task) {
    const tasks = getTasks();
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function getTasks() {
    return JSON.parse(localStorage.getItem('tasks') || '[]');
}

function loadTasks() {
    getTasks().forEach(task => createTaskElement(task));
}

// Statistics
function updateStats() {
    document.getElementById('totalPomodoros').textContent = stats.pomodoros;
    document.getElementById('totalMinutes').textContent = stats.minutes;
    document.getElementById('tasksCompleted').textContent = stats.tasksCompleted;
}

function saveData() {
    localStorage.setItem('sessions', sessions);
    localStorage.setItem('stats', JSON.stringify(stats));
    localStorage.setItem('lastDate', new Date().toDateString());
}

function loadData() {
    const lastDate = localStorage.getItem('lastDate');
    const today = new Date().toDateString();
    
    if (lastDate !== today) {
        stats = { pomodoros: 0, minutes: 0, tasksCompleted: 0 };
        sessions = 0;
    } else {
        sessions = parseInt(localStorage.getItem('sessions') || '0');
        stats = JSON.parse(localStorage.getItem('stats') || '{"pomodoros":0,"minutes":0,"tasksCompleted":0}');
    }
    
    weeklyData = JSON.parse(localStorage.getItem('weeklyData') || '[]');
    sessionCount.textContent = sessions;
    loadTasks();
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        startBtn.click();
    }
});

// Settings
settingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('active');
    document.getElementById('pomodoroTime').value = settings.pomodoroTime;
    document.getElementById('shortBreakTime').value = settings.shortBreakTime;
    document.getElementById('longBreakTime').value = settings.longBreakTime;
    document.getElementById('soundSelect').value = settings.sound;
    document.getElementById('showQuotes').checked = settings.showQuotes;
});

closeSettings.addEventListener('click', () => {
    settingsModal.classList.remove('active');
});

saveSettings.addEventListener('click', () => {
    settings.pomodoroTime = parseInt(document.getElementById('pomodoroTime').value);
    settings.shortBreakTime = parseInt(document.getElementById('shortBreakTime').value);
    settings.longBreakTime = parseInt(document.getElementById('longBreakTime').value);
    settings.sound = document.getElementById('soundSelect').value;
    settings.showQuotes = document.getElementById('showQuotes').checked;
    
    MODES.pomodoro = settings.pomodoroTime * 60;
    MODES.short = settings.shortBreakTime * 60;
    MODES.long = settings.longBreakTime * 60;
    
    if (!isRunning) {
        timeLeft = MODES[currentMode];
        updateDisplay();
        resetProgress();
    }
    
    localStorage.setItem('settings', JSON.stringify(settings));
    settingsModal.classList.remove('active');
});

document.getElementById('testSound').addEventListener('click', () => {
    const sound = document.getElementById('soundSelect').value;
    if (sound !== 'none') {
        const audio = new Audio(SOUNDS[sound]);
        audio.play();
    }
});

autoStartCheck.addEventListener('change', (e) => {
    settings.autoStart = e.target.checked;
    localStorage.setItem('settings', JSON.stringify(settings));
});

function loadSettings() {
    const saved = localStorage.getItem('settings');
    if (saved) {
        settings = JSON.parse(saved);
        MODES.pomodoro = settings.pomodoroTime * 60;
        MODES.short = settings.shortBreakTime * 60;
        MODES.long = settings.longBreakTime * 60;
        timeLeft = MODES[currentMode];
    }
    autoStartCheck.checked = settings.autoStart;
}

// Focus Mode
focusModeBtn.addEventListener('click', () => {
    document.body.classList.toggle('focus-mode');
    focusModeBtn.textContent = document.body.classList.contains('focus-mode') ? '🔙' : '🎯';
});

// Export Data
exportBtn.addEventListener('click', () => {
    const data = {
        stats: stats,
        weeklyData: weeklyData,
        tasks: getTasks(),
        settings: settings,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pomodoro-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

// Quotes
function showQuote() {
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    quoteText.textContent = `"${quote}"`;
    quoteSection.style.display = 'block';
}

function hideQuote() {
    quoteSection.style.display = 'none';
}

// Weekly Chart
function updateWeeklyData() {
    const today = new Date().toDateString();
    const existing = weeklyData.find(d => d.date === today);
    
    if (existing) {
        existing.pomodoros = stats.pomodoros;
    } else {
        weeklyData.push({ date: today, pomodoros: stats.pomodoros });
    }
    
    weeklyData = weeklyData.slice(-7);
    localStorage.setItem('weeklyData', JSON.stringify(weeklyData));
    renderWeeklyChart();
}

function renderWeeklyChart() {
    const chart = document.getElementById('weeklyChart');
    chart.innerHTML = '';
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(date.toDateString());
    }
    
    const maxPomodoros = Math.max(...weeklyData.map(d => d.pomodoros), 1);
    
    last7Days.forEach((dateStr, index) => {
        const data = weeklyData.find(d => d.date === dateStr);
        const pomodoros = data ? data.pomodoros : 0;
        const height = (pomodoros / maxPomodoros) * 100;
        
        const barContainer = document.createElement('div');
        barContainer.style.flex = '1';
        barContainer.style.display = 'flex';
        barContainer.style.flexDirection = 'column';
        barContainer.style.alignItems = 'center';
        
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.style.height = `${height}%`;
        bar.style.width = '100%';
        
        if (pomodoros > 0) {
            const value = document.createElement('div');
            value.className = 'chart-value';
            value.textContent = pomodoros;
            bar.appendChild(value);
        }
        
        const label = document.createElement('div');
        label.className = 'chart-label';
        const date = new Date(dateStr);
        label.textContent = days[date.getDay()];
        
        barContainer.appendChild(bar);
        barContainer.appendChild(label);
        chart.appendChild(barContainer);
    });
}
