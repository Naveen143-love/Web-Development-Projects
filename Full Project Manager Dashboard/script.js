// Data Storage
const storage = {
    get: (key) => JSON.parse(localStorage.getItem(key)) || [],
    set: (key, data) => localStorage.setItem(key, JSON.stringify(data))
};

let tasks = storage.get('tasks');
let projects = storage.get('projects');
let team = storage.get('team');
let currentEditId = null;

// Initialize with sample data if empty
if (tasks.length === 0) {
    tasks = [
        { id: 1, title: 'Design Dashboard UI', desc: 'Create wireframes and mockups', priority: 'high', status: 'completed', dueDate: '2024-01-15', assignee: 'John Doe' },
        { id: 2, title: 'Implement Authentication', desc: 'Add login and signup functionality', priority: 'high', status: 'inprogress', dueDate: '2024-01-20', assignee: 'Jane Smith' },
        { id: 3, title: 'Write Documentation', desc: 'API documentation', priority: 'medium', status: 'todo', dueDate: '2024-01-25', assignee: 'Mike Johnson' },
        { id: 4, title: 'Setup Database', desc: 'Configure PostgreSQL', priority: 'high', status: 'completed', dueDate: '2024-01-10', assignee: 'Sarah Wilson' },
        { id: 5, title: 'Code Review', desc: 'Review pull requests', priority: 'low', status: 'inprogress', dueDate: '2024-01-18', assignee: 'John Doe' }
    ];
    storage.set('tasks', tasks);
}

if (projects.length === 0) {
    projects = [
        { id: 1, name: 'E-Commerce Platform', desc: 'Build online shopping platform', progress: 75, tasks: 24, completed: 18 },
        { id: 2, name: 'Mobile App', desc: 'iOS and Android app', progress: 45, tasks: 16, completed: 7 },
        { id: 3, name: 'Marketing Website', desc: 'Company landing page', progress: 90, tasks: 10, completed: 9 },
        { id: 4, name: 'API Integration', desc: 'Third-party API setup', progress: 30, tasks: 12, completed: 4 }
    ];
    storage.set('projects', projects);
}

if (team.length === 0) {
    team = [
        { id: 1, name: 'John Doe', role: 'Project Manager', tasks: 8, avatar: 'John+Doe' },
        { id: 2, name: 'Jane Smith', role: 'Frontend Developer', tasks: 12, avatar: 'Jane+Smith' },
        { id: 3, name: 'Mike Johnson', role: 'Backend Developer', tasks: 10, avatar: 'Mike+Johnson' },
        { id: 4, name: 'Sarah Wilson', role: 'UI/UX Designer', tasks: 6, avatar: 'Sarah+Wilson' }
    ];
    storage.set('team', team);
}

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(page).classList.add('active');
        
        if (page === 'dashboard') updateDashboard();
        if (page === 'tasks') renderTasks();
        if (page === 'projects') renderProjects();
        if (page === 'team') renderTeam();
        if (page === 'analytics') renderAnalytics();
    });
});

// Theme Toggle
document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const icon = document.querySelector('#themeToggle i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
});

// Search Functionality
document.getElementById('searchInput').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = tasks.filter(task => 
        task.title.toLowerCase().includes(query) || 
        task.desc.toLowerCase().includes(query)
    );
    renderTasks(filtered);
});

// Modal Controls
const modal = document.getElementById('taskModal');
const addTaskBtn = document.getElementById('addTaskBtn');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');

addTaskBtn.addEventListener('click', () => {
    currentEditId = null;
    document.getElementById('modalTitle').textContent = 'Add New Task';
    document.getElementById('taskForm').reset();
    modal.classList.add('active');
});

closeModal.addEventListener('click', () => modal.classList.remove('active'));
cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

// Task Form Submit
document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const task = {
        id: currentEditId || Date.now(),
        title: document.getElementById('taskTitle').value,
        desc: document.getElementById('taskDesc').value,
        priority: document.getElementById('taskPriority').value,
        status: document.getElementById('taskStatus').value,
        dueDate: document.getElementById('taskDueDate').value,
        assignee: document.getElementById('taskAssignee').value
    };
    
    if (currentEditId) {
        const index = tasks.findIndex(t => t.id === currentEditId);
        tasks[index] = task;
    } else {
        tasks.push(task);
    }
    
    storage.set('tasks', tasks);
    modal.classList.remove('active');
    updateDashboard();
    renderTasks();
});

// Update Dashboard
function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const inProgress = tasks.filter(t => t.status === 'inprogress').length;
    const overdue = tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'completed').length;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = inProgress;
    document.getElementById('overdueTasks').textContent = overdue;
    
    renderRecentTasks();
    renderCharts();
}

// Render Recent Tasks
function renderRecentTasks() {
    const recent = tasks.slice(-5).reverse();
    const html = recent.map(task => `
        <div class="task-item">
            <div class="task-info">
                <div class="task-title">${task.title}</div>
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                    <span class="status-badge status-${task.status}">${task.status.replace('inprogress', 'In Progress').replace('todo', 'To Do')}</span>
                    <span><i class="far fa-calendar"></i> ${task.dueDate}</span>
                </div>
            </div>
            <div class="task-actions">
                <button onclick="editTask(${task.id})"><i class="fas fa-edit"></i></button>
                <button onclick="deleteTask(${task.id})"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join('');
    document.getElementById('recentTasksList').innerHTML = html;
}

// Render All Tasks
function renderTasks(taskList = tasks) {
    const statusFilter = document.getElementById('filterStatus').value;
    const priorityFilter = document.getElementById('filterPriority').value;
    
    let filtered = taskList;
    if (statusFilter !== 'all') filtered = filtered.filter(t => t.status === statusFilter);
    if (priorityFilter !== 'all') filtered = filtered.filter(t => t.priority === priorityFilter);
    
    const html = filtered.map(task => `
        <div class="task-item">
            <div class="task-info">
                <div class="task-title">${task.title}</div>
                <p style="color: var(--text-light); font-size: 14px; margin: 4px 0;">${task.desc}</p>
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                    <span class="status-badge status-${task.status}">${task.status.replace('inprogress', 'In Progress').replace('todo', 'To Do')}</span>
                    <span><i class="far fa-calendar"></i> ${task.dueDate}</span>
                    <span><i class="fas fa-user"></i> ${task.assignee}</span>
                </div>
            </div>
            <div class="task-actions">
                <button onclick="editTask(${task.id})"><i class="fas fa-edit"></i></button>
                <button onclick="deleteTask(${task.id})"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join('');
    document.getElementById('tasksList').innerHTML = html || '<p>No tasks found</p>';
}

// Edit Task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    currentEditId = id;
    
    document.getElementById('modalTitle').textContent = 'Edit Task';
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDesc').value = task.desc;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskStatus').value = task.status;
    document.getElementById('taskDueDate').value = task.dueDate;
    document.getElementById('taskAssignee').value = task.assignee;
    
    modal.classList.add('active');
}

// Delete Task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        storage.set('tasks', tasks);
        updateDashboard();
        renderTasks();
    }
}

// Render Projects
function renderProjects() {
    const html = projects.map(project => `
        <div class="project-card">
            <div class="project-header">
                <div>
                    <div class="project-title">${project.name}</div>
                    <p style="color: var(--text-light); font-size: 14px; margin-top: 8px;">${project.desc}</p>
                </div>
            </div>
            <div style="display: flex; gap: 20px; margin: 16px 0;">
                <div>
                    <div style="font-size: 24px; font-weight: 600; color: var(--primary);">${project.tasks}</div>
                    <div style="font-size: 12px; color: var(--text-light);">Total Tasks</div>
                </div>
                <div>
                    <div style="font-size: 24px; font-weight: 600; color: var(--success);">${project.completed}</div>
                    <div style="font-size: 12px; color: var(--text-light);">Completed</div>
                </div>
            </div>
            <div class="project-progress">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="font-size: 14px; font-weight: 600;">Progress</span>
                    <span style="font-size: 14px; font-weight: 600; color: var(--primary);">${project.progress}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${project.progress}%"></div>
                </div>
            </div>
        </div>
    `).join('');
    document.getElementById('projectsList').innerHTML = html;
}

// Render Team
function renderTeam() {
    const html = team.map(member => `
        <div class="team-card">
            <img src="https://ui-avatars.com/api/?name=${member.avatar}&background=667eea&color=fff" alt="${member.name}">
            <h4>${member.name}</h4>
            <p>${member.role}</p>
            <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border);">
                <div style="font-size: 24px; font-weight: 600; color: var(--primary);">${member.tasks}</div>
                <div style="font-size: 12px; color: var(--text-light);">Active Tasks</div>
            </div>
        </div>
    `).join('');
    document.getElementById('teamList').innerHTML = html;
}

// Populate assignee dropdown
function populateAssignees() {
    const select = document.getElementById('taskAssignee');
    const options = team.map(member => `<option value="${member.name}">${member.name}</option>`).join('');
    select.innerHTML = '<option value="">Select Member</option>' + options;
}

// Filter listeners
document.getElementById('filterStatus').addEventListener('change', () => renderTasks());
document.getElementById('filterPriority').addEventListener('change', () => renderTasks());

// Render Charts
function renderCharts() {
    const completed = tasks.filter(t => t.status === 'completed').length;
    const inProgress = tasks.filter(t => t.status === 'inprogress').length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    
    const high = tasks.filter(t => t.priority === 'high').length;
    const medium = tasks.filter(t => t.priority === 'medium').length;
    const low = tasks.filter(t => t.priority === 'low').length;
    
    // Progress Chart
    const progressCtx = document.getElementById('progressChart');
    if (progressCtx) {
        new Chart(progressCtx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'In Progress', 'To Do'],
                datasets: [{
                    data: [completed, inProgress, todo],
                    backgroundColor: ['#10b981', '#3b82f6', '#6b7280']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
    
    // Priority Chart
    const priorityCtx = document.getElementById('priorityChart');
    if (priorityCtx) {
        new Chart(priorityCtx, {
            type: 'pie',
            data: {
                labels: ['High', 'Medium', 'Low'],
                datasets: [{
                    data: [high, medium, low],
                    backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
}

// Render Analytics
function renderAnalytics() {
    // Trend Chart
    const trendCtx = document.getElementById('trendChart');
    if (trendCtx) {
        new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Tasks Completed',
                    data: [12, 19, 15, 25],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: true }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
    
    // Team Performance Chart
    const teamCtx = document.getElementById('teamChart');
    if (teamCtx) {
        new Chart(teamCtx, {
            type: 'bar',
            data: {
                labels: team.map(m => m.name.split(' ')[0]),
                datasets: [{
                    label: 'Active Tasks',
                    data: team.map(m => m.tasks),
                    backgroundColor: '#667eea'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
}

// Export Report
document.getElementById('exportBtn').addEventListener('click', () => {
    const report = {
        date: new Date().toISOString(),
        totalTasks: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        inProgress: tasks.filter(t => t.status === 'inprogress').length,
        projects: projects.length,
        teamMembers: team.length,
        tasks: tasks
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project-report-${Date.now()}.json`;
    a.click();
});

// Notification Button
document.getElementById('notificationBtn').addEventListener('click', () => {
    alert('You have 3 new notifications:\n1. New task assigned\n2. Project deadline approaching\n3. Team member completed task');
});

// Add Project Button
document.getElementById('addProjectBtn').addEventListener('click', () => {
    const name = prompt('Enter project name:');
    if (name) {
        const desc = prompt('Enter project description:');
        projects.push({
            id: Date.now(),
            name: name,
            desc: desc || 'No description',
            progress: 0,
            tasks: 0,
            completed: 0
        });
        storage.set('projects', projects);
        renderProjects();
    }
});

// Add Team Member Button
document.getElementById('addMemberBtn').addEventListener('click', () => {
    const name = prompt('Enter member name:');
    if (name) {
        const role = prompt('Enter role:');
        team.push({
            id: Date.now(),
            name: name,
            role: role || 'Team Member',
            tasks: 0,
            avatar: name.replace(' ', '+')
        });
        storage.set('team', team);
        renderTeam();
        populateAssignees();
    }
});

// Initialize
populateAssignees();
updateDashboard();


// Activity Log
let activities = storage.get('activities');

function logActivity(action, details) {
    activities.unshift({
        id: Date.now(),
        action,
        details,
        timestamp: new Date().toISOString()
    });
    if (activities.length > 50) activities = activities.slice(0, 50);
    storage.set('activities', activities);
}

function renderActivityLog() {
    const html = activities.map(activity => {
        const time = new Date(activity.timestamp).toLocaleString();
        const icons = {
            'created': 'fa-plus',
            'updated': 'fa-edit',
            'deleted': 'fa-trash',
            'completed': 'fa-check',
            'timer': 'fa-stopwatch'
        };
        return `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="fas ${icons[activity.action] || 'fa-info'}"></i>
                </div>
                <div class="activity-content">
                    <div><strong>${activity.details}</strong></div>
                    <div class="activity-time">${time}</div>
                </div>
            </div>
        `;
    }).join('');
    document.getElementById('activityLog').innerHTML = html || '<p>No activity yet</p>';
}

document.getElementById('clearActivityBtn').addEventListener('click', () => {
    if (confirm('Clear all activity logs?')) {
        activities = [];
        storage.set('activities', activities);
        renderActivityLog();
    }
});

// Kanban Board
function renderKanban() {
    ['todo', 'inprogress', 'completed'].forEach(status => {
        const container = document.getElementById(`kanban-${status}`);
        const statusTasks = tasks.filter(t => t.status === status);
        container.innerHTML = statusTasks.map(task => `
            <div class="kanban-card" draggable="true" data-id="${task.id}">
                <div class="task-title">${task.title}</div>
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                    ${task.tags ? task.tags.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('') : ''}
                </div>
            </div>
        `).join('');
    });
    
    document.querySelectorAll('.kanban-card').forEach(card => {
        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('dragend', handleDragEnd);
    });
    
    document.querySelectorAll('.kanban-tasks').forEach(zone => {
        zone.addEventListener('dragover', handleDragOver);
        zone.addEventListener('drop', handleDrop);
    });
}

let draggedElement = null;

function handleDragStart(e) {
    draggedElement = this;
    this.classList.add('dragging');
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDrop(e) {
    e.preventDefault();
    const newStatus = this.dataset.status;
    const taskId = parseInt(draggedElement.dataset.id);
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
        task.status = newStatus;
        storage.set('tasks', tasks);
        logActivity('updated', `Task "${task.title}" moved to ${newStatus}`);
        renderKanban();
        updateDashboard();
    }
}

// Time Tracking
let timerInterval = null;
let timerSeconds = 0;
let timerRunning = false;
let timeLogs = storage.get('timeLogs');

document.getElementById('startTimerBtn').addEventListener('click', () => {
    const taskName = prompt('Enter task name for time tracking:');
    if (taskName) {
        timerRunning = true;
        timerSeconds = 0;
        document.getElementById('timerTask').textContent = taskName;
        document.getElementById('pauseTimer').disabled = false;
        document.getElementById('stopTimer').disabled = false;
        
        timerInterval = setInterval(() => {
            timerSeconds++;
            updateTimerDisplay();
        }, 1000);
        
        logActivity('timer', `Started timer for "${taskName}"`);
    }
});

document.getElementById('pauseTimer').addEventListener('click', () => {
    if (timerRunning) {
        clearInterval(timerInterval);
        timerRunning = false;
        document.getElementById('pauseTimer').innerHTML = '<i class="fas fa-play"></i> Resume';
    } else {
        timerInterval = setInterval(() => {
            timerSeconds++;
            updateTimerDisplay();
        }, 1000);
        timerRunning = true;
        document.getElementById('pauseTimer').innerHTML = '<i class="fas fa-pause"></i> Pause';
    }
});

document.getElementById('stopTimer').addEventListener('click', () => {
    clearInterval(timerInterval);
    const taskName = document.getElementById('timerTask').textContent;
    
    timeLogs.unshift({
        id: Date.now(),
        task: taskName,
        duration: timerSeconds,
        date: new Date().toISOString()
    });
    storage.set('timeLogs', timeLogs);
    
    timerSeconds = 0;
    timerRunning = false;
    updateTimerDisplay();
    document.getElementById('timerTask').textContent = 'No active task';
    document.getElementById('pauseTimer').disabled = true;
    document.getElementById('stopTimer').disabled = true;
    document.getElementById('pauseTimer').innerHTML = '<i class="fas fa-pause"></i> Pause';
    
    renderTimeLogs();
    logActivity('timer', `Completed timer for "${taskName}"`);
});

function updateTimerDisplay() {
    const hours = Math.floor(timerSeconds / 3600);
    const minutes = Math.floor((timerSeconds % 3600) / 60);
    const seconds = timerSeconds % 60;
    document.getElementById('timerDisplay').textContent = 
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function renderTimeLogs() {
    const html = timeLogs.slice(0, 10).map(log => {
        const hours = Math.floor(log.duration / 3600);
        const minutes = Math.floor((log.duration % 3600) / 60);
        const time = `${hours}h ${minutes}m`;
        const date = new Date(log.date).toLocaleDateString();
        
        return `
            <div class="time-log-item">
                <div>
                    <div style="font-weight: 600;">${log.task}</div>
                    <div style="font-size: 12px; color: var(--text-light);">${date}</div>
                </div>
                <div style="font-size: 18px; font-weight: 600; color: var(--primary);">${time}</div>
            </div>
        `;
    }).join('');
    document.getElementById('timeLogsList').innerHTML = html || '<p>No time logs yet</p>';
}

// Update task form to include tags
const originalTaskSubmit = document.getElementById('taskForm').onsubmit;
document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const task = {
        id: currentEditId || Date.now(),
        title: document.getElementById('taskTitle').value,
        desc: document.getElementById('taskDesc').value,
        priority: document.getElementById('taskPriority').value,
        status: document.getElementById('taskStatus').value,
        dueDate: document.getElementById('taskDueDate').value,
        assignee: document.getElementById('taskAssignee').value,
        tags: document.getElementById('taskTags').value,
        estimate: document.getElementById('taskEstimate').value,
        comments: document.getElementById('taskComments').value
    };
    
    if (currentEditId) {
        const index = tasks.findIndex(t => t.id === currentEditId);
        tasks[index] = task;
        logActivity('updated', `Updated task "${task.title}"`);
    } else {
        tasks.push(task);
        logActivity('created', `Created task "${task.title}"`);
    }
    
    storage.set('tasks', tasks);
    modal.classList.remove('active');
    updateDashboard();
    renderTasks();
    renderKanban();
});

// Update navigation to include new pages
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(page).classList.add('active');
        
        if (page === 'dashboard') updateDashboard();
        if (page === 'tasks') renderTasks();
        if (page === 'projects') renderProjects();
        if (page === 'team') renderTeam();
        if (page === 'analytics') renderAnalytics();
        if (page === 'kanban') renderKanban();
        if (page === 'timetrack') renderTimeLogs();
        if (page === 'activity') renderActivityLog();
    });
});

// Enhanced delete with activity log
const originalDeleteTask = window.deleteTask;
window.deleteTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        storage.set('tasks', tasks);
        logActivity('deleted', `Deleted task "${task.title}"`);
        updateDashboard();
        renderTasks();
        renderKanban();
    }
};

// Initialize new features
renderActivityLog();
renderTimeLogs();
