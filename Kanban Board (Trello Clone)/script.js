let draggedTask = null;
let currentColumn = null;
let editingTaskId = null;
let columnIdCounter = 3;
let taskIdCounter = 0;

const modal = document.getElementById('taskModal');
const statsModal = document.getElementById('statsModal');
const modalTitle = document.getElementById('modalTitle');
const taskTitleInput = document.getElementById('taskTitle');
const taskDescriptionInput = document.getElementById('taskDescription');
const taskPrioritySelect = document.getElementById('taskPriority');
const taskDueDateInput = document.getElementById('taskDueDate');
const taskTagsInput = document.getElementById('taskTags');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const closeBtn = document.querySelector('.close');
const closeStatsBtn = document.getElementById('closeStats');
const addColumnBtn = document.getElementById('addColumnBtn');
const themeToggle = document.getElementById('themeToggle');
const searchInput = document.getElementById('searchInput');
const statsBtn = document.getElementById('statsBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');
const board = document.getElementById('board');

loadFromLocalStorage();
loadTheme();
initializeEventListeners();

function initializeEventListeners() {
    document.querySelectorAll('.btn-add-task').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentColumn = e.target.nextElementSibling.dataset.column;
            openModal();
        });
    });

    document.querySelectorAll('.btn-delete-column').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const column = e.target.closest('.column');
            if (confirm('Delete this column and all its tasks?')) {
                column.remove();
                saveToLocalStorage();
            }
        });
    });

    document.querySelectorAll('.column-title').forEach(title => {
        title.addEventListener('blur', saveToLocalStorage);
    });

    addColumnBtn.addEventListener('click', addColumn);
    saveBtn.addEventListener('click', saveTask);
    cancelBtn.addEventListener('click', closeModal);
    closeBtn.addEventListener('click', closeModal);
    closeStatsBtn.addEventListener('click', () => statsModal.style.display = 'none');
    themeToggle.addEventListener('click', toggleTheme);
    searchInput.addEventListener('input', handleSearch);
    statsBtn.addEventListener('click', showStats);
    exportBtn.addEventListener('click', exportData);
    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', importData);
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
        if (e.target === statsModal) statsModal.style.display = 'none';
    });

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            if (document.querySelector('.column')) {
                currentColumn = document.querySelector('.tasks').dataset.column;
                openModal();
            }
        }
        if (e.key === 'Escape') {
            closeModal();
            statsModal.style.display = 'none';
        }
    });

    setupDragAndDrop();
}

function openModal(task = null) {
    if (task) {
        modalTitle.textContent = 'Edit Task';
        taskTitleInput.value = task.title;
        taskDescriptionInput.value = task.description;
        taskPrioritySelect.value = task.priority;
        taskDueDateInput.value = task.dueDate || '';
        taskTagsInput.value = task.tags ? task.tags.join(', ') : '';
        editingTaskId = task.id;
    } else {
        modalTitle.textContent = 'Add New Task';
        taskTitleInput.value = '';
        taskDescriptionInput.value = '';
        taskPrioritySelect.value = 'medium';
        taskDueDateInput.value = '';
        taskTagsInput.value = '';
        editingTaskId = null;
    }
    modal.style.display = 'block';
    taskTitleInput.focus();
}

function closeModal() {
    modal.style.display = 'none';
    editingTaskId = null;
}

function saveTask() {
    const title = taskTitleInput.value.trim();
    if (!title) {
        alert('Please enter a task title');
        return;
    }

    const description = taskDescriptionInput.value.trim();
    const priority = taskPrioritySelect.value;
    const dueDate = taskDueDateInput.value;
    const tags = taskTagsInput.value.split(',').map(t => t.trim()).filter(t => t);

    if (editingTaskId) {
        const taskElement = document.querySelector(`[data-task-id="${editingTaskId}"]`);
        updateTaskElement(taskElement, title, description, priority, dueDate, tags);
    } else {
        const taskId = ++taskIdCounter;
        const taskElement = createTaskElement(taskId, title, description, priority, dueDate, tags);
        const tasksContainer = document.querySelector(`.tasks[data-column="${currentColumn}"]`);
        tasksContainer.appendChild(taskElement);
    }

    updateTaskCount();
    saveToLocalStorage();
    closeModal();
}

function updateTaskElement(taskElement, title, description, priority, dueDate, tags) {
    taskElement.querySelector('.task-title').textContent = title;
    taskElement.querySelector('.task-description').textContent = description;
    taskElement.className = `task priority-${priority}`;
    taskElement.dataset.priority = priority;
    taskElement.dataset.dueDate = dueDate || '';
    taskElement.dataset.tags = tags.join(',');
    
    const metaDiv = taskElement.querySelector('.task-meta');
    metaDiv.innerHTML = '';
    
    if (dueDate) {
        const dueDateSpan = document.createElement('span');
        dueDateSpan.className = 'task-due-date ' + getDueDateClass(dueDate);
        dueDateSpan.textContent = '📅 ' + formatDate(dueDate);
        metaDiv.appendChild(dueDateSpan);
    }
    
    if (tags.length > 0) {
        const tagsDiv = document.createElement('div');
        tagsDiv.className = 'task-tags';
        tags.forEach(tag => {
            const tagSpan = document.createElement('span');
            tagSpan.className = 'task-tag';
            tagSpan.textContent = tag;
            tagsDiv.appendChild(tagSpan);
        });
        metaDiv.appendChild(tagsDiv);
    }
}

function createTaskElement(id, title, description, priority, dueDate, tags) {
    const task = document.createElement('div');
    task.className = `task priority-${priority}`;
    task.draggable = true;
    task.dataset.taskId = id;
    task.dataset.priority = priority;
    task.dataset.dueDate = dueDate || '';
    task.dataset.tags = tags.join(',');
    
    let metaHTML = '';
    if (dueDate) {
        metaHTML += `<span class="task-due-date ${getDueDateClass(dueDate)}">📅 ${formatDate(dueDate)}</span>`;
    }
    if (tags.length > 0) {
        metaHTML += '<div class="task-tags">';
        tags.forEach(tag => {
            metaHTML += `<span class="task-tag">${tag}</span>`;
        });
        metaHTML += '</div>';
    }
    
    task.innerHTML = `
        <div class="task-header">
            <div class="task-title">${title}</div>
            <div class="task-actions">
                <button class="btn-edit" onclick="editTask(${id})">✏️</button>
                <button class="btn-delete" onclick="deleteTask(${id})">🗑️</button>
            </div>
        </div>
        <div class="task-description">${description}</div>
        <div class="task-meta">${metaHTML}</div>
    `;

    task.addEventListener('dragstart', handleDragStart);
    task.addEventListener('dragend', handleDragEnd);

    return task;
}

function getDueDateClass(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'overdue';
    if (diffDays <= 2) return 'due-soon';
    return '';
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function editTask(taskId) {
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    const title = taskElement.querySelector('.task-title').textContent;
    const description = taskElement.querySelector('.task-description').textContent;
    const priority = taskElement.dataset.priority;
    const dueDate = taskElement.dataset.dueDate;
    const tags = taskElement.dataset.tags ? taskElement.dataset.tags.split(',') : [];
    
    currentColumn = taskElement.closest('.tasks').dataset.column;
    openModal({ id: taskId, title, description, priority, dueDate, tags });
}

function deleteTask(taskId) {
    if (confirm('Delete this task?')) {
        document.querySelector(`[data-task-id="${taskId}"]`).remove();
        updateTaskCount();
        saveToLocalStorage();
    }
}

function addColumn() {
    const columnId = ++columnIdCounter;
    const column = document.createElement('div');
    column.className = 'column';
    column.dataset.columnId = columnId;
    
    column.innerHTML = `
        <div class="column-header">
            <h2 contenteditable="true" class="column-title">New Column</h2>
            <div class="column-actions">
                <span class="task-count">0</span>
                <button class="btn-delete-column">×</button>
            </div>
        </div>
        <button class="btn-add-task">+ Add Task</button>
        <div class="tasks" data-column="${columnId}"></div>
    `;

    board.appendChild(column);

    column.querySelector('.btn-add-task').addEventListener('click', (e) => {
        currentColumn = e.target.nextElementSibling.dataset.column;
        openModal();
    });

    column.querySelector('.btn-delete-column').addEventListener('click', (e) => {
        if (confirm('Delete this column and all its tasks?')) {
            column.remove();
            saveToLocalStorage();
        }
    });

    column.querySelector('.column-title').addEventListener('blur', saveToLocalStorage);

    setupDragAndDrop();
    saveToLocalStorage();
}

function setupDragAndDrop() {
    document.querySelectorAll('.tasks').forEach(container => {
        container.addEventListener('dragover', handleDragOver);
        container.addEventListener('drop', handleDrop);
        container.addEventListener('dragenter', handleDragEnter);
        container.addEventListener('dragleave', handleDragLeave);
    });
}

function handleDragStart(e) {
    draggedTask = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.tasks').forEach(container => {
        container.style.background = '';
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(e) {
    if (e.target.classList.contains('tasks')) {
        e.target.style.background = 'rgba(102, 126, 234, 0.1)';
    }
}

function handleDragLeave(e) {
    if (e.target.classList.contains('tasks')) {
        e.target.style.background = '';
    }
}

function handleDrop(e) {
    e.stopPropagation();
    e.preventDefault();

    if (e.target.classList.contains('tasks')) {
        e.target.style.background = '';
        e.target.appendChild(draggedTask);
        updateTaskCount();
        saveToLocalStorage();
    }

    return false;
}

function updateTaskCount() {
    document.querySelectorAll('.column').forEach(column => {
        const count = column.querySelectorAll('.task').length;
        column.querySelector('.task-count').textContent = count;
    });
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    document.querySelectorAll('.task').forEach(task => {
        const title = task.querySelector('.task-title').textContent.toLowerCase();
        const description = task.querySelector('.task-description').textContent.toLowerCase();
        const tags = task.dataset.tags.toLowerCase();
        
        if (title.includes(query) || description.includes(query) || tags.includes(query)) {
            task.classList.remove('hidden');
        } else {
            task.classList.add('hidden');
        }
    });
}

function showStats() {
    const stats = calculateStats();
    const statsContent = document.getElementById('statsContent');
    
    statsContent.innerHTML = `
        <div class="stat-card">
            <h3>📊 Overview</h3>
            <p>Total Tasks: ${stats.totalTasks}</p>
            <p>Total Columns: ${stats.totalColumns}</p>
        </div>
        <div class="stat-card">
            <h3>🎯 Priority Breakdown</h3>
            <p>High Priority: ${stats.highPriority}</p>
            <p>Medium Priority: ${stats.mediumPriority}</p>
            <p>Low Priority: ${stats.lowPriority}</p>
        </div>
        <div class="stat-card">
            <h3>📅 Due Dates</h3>
            <p>Overdue: ${stats.overdue}</p>
            <p>Due Soon (2 days): ${stats.dueSoon}</p>
            <p>No Due Date: ${stats.noDueDate}</p>
        </div>
        <div class="stat-card">
            <h3>🏷️ Top Tags</h3>
            <p>${stats.topTags.slice(0, 5).map(t => `${t.tag}: ${t.count}`).join('<br>') || 'No tags yet'}</p>
        </div>
    `;
    
    statsModal.style.display = 'block';
}

function calculateStats() {
    const tasks = document.querySelectorAll('.task');
    const stats = {
        totalTasks: tasks.length,
        totalColumns: document.querySelectorAll('.column').length,
        highPriority: 0,
        mediumPriority: 0,
        lowPriority: 0,
        overdue: 0,
        dueSoon: 0,
        noDueDate: 0,
        topTags: []
    };
    
    const tagCount = {};
    
    tasks.forEach(task => {
        const priority = task.dataset.priority;
        if (priority === 'high') stats.highPriority++;
        else if (priority === 'medium') stats.mediumPriority++;
        else stats.lowPriority++;
        
        const dueDate = task.dataset.dueDate;
        if (dueDate) {
            const dueDateClass = getDueDateClass(dueDate);
            if (dueDateClass === 'overdue') stats.overdue++;
            else if (dueDateClass === 'due-soon') stats.dueSoon++;
        } else {
            stats.noDueDate++;
        }
        
        const tags = task.dataset.tags.split(',').filter(t => t);
        tags.forEach(tag => {
            tagCount[tag] = (tagCount[tag] || 0) + 1;
        });
    });
    
    stats.topTags = Object.entries(tagCount)
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count);
    
    return stats;
}

function exportData() {
    const data = localStorage.getItem('kanbanBoard');
    if (!data) {
        alert('No data to export');
        return;
    }
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kanban-board-${new Date().toISOString().split('T')[0]}.json`;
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
            localStorage.setItem('kanbanBoard', JSON.stringify(data));
            location.reload();
        } catch (error) {
            alert('Invalid file format');
        }
    };
    reader.readAsText(file);
}

function saveToLocalStorage() {
    const data = {
        columns: [],
        taskIdCounter: taskIdCounter,
        columnIdCounter: columnIdCounter
    };

    document.querySelectorAll('.column').forEach(column => {
        const columnData = {
            id: column.dataset.columnId,
            title: column.querySelector('.column-title').textContent,
            tasks: []
        };

        column.querySelectorAll('.task').forEach(task => {
            columnData.tasks.push({
                id: task.dataset.taskId,
                title: task.querySelector('.task-title').textContent,
                description: task.querySelector('.task-description').textContent,
                priority: task.dataset.priority,
                dueDate: task.dataset.dueDate,
                tags: task.dataset.tags.split(',').filter(t => t)
            });
        });

        data.columns.push(columnData);
    });

    localStorage.setItem('kanbanBoard', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const data = JSON.parse(localStorage.getItem('kanbanBoard'));
    if (!data) {
        updateTaskCount();
        return;
    }

    taskIdCounter = data.taskIdCounter || 0;
    columnIdCounter = data.columnIdCounter || 3;

    board.innerHTML = '';

    data.columns.forEach(columnData => {
        const column = document.createElement('div');
        column.className = 'column';
        column.dataset.columnId = columnData.id;
        
        column.innerHTML = `
            <div class="column-header">
                <h2 contenteditable="true" class="column-title">${columnData.title}</h2>
                <div class="column-actions">
                    <span class="task-count">0</span>
                    <button class="btn-delete-column">×</button>
                </div>
            </div>
            <button class="btn-add-task">+ Add Task</button>
            <div class="tasks" data-column="${columnData.id}"></div>
        `;

        board.appendChild(column);

        const tasksContainer = column.querySelector('.tasks');
        columnData.tasks.forEach(taskData => {
            const taskElement = createTaskElement(
                taskData.id,
                taskData.title,
                taskData.description,
                taskData.priority,
                taskData.dueDate || '',
                taskData.tags || []
            );
            tasksContainer.appendChild(taskElement);
        });
    });

    initializeEventListeners();
    updateTaskCount();
}
