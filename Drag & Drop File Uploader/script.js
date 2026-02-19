const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const filesContainer = document.getElementById('filesContainer');
const uploadBtn = document.getElementById('uploadBtn');
const clearBtn = document.getElementById('clearBtn');
const themeToggle = document.getElementById('themeToggle');
const fileCountEl = document.getElementById('fileCount');
const totalSizeEl = document.getElementById('totalSize');
const filterButtons = document.getElementById('filterButtons');
const stats = document.getElementById('stats');

let selectedFiles = [];
let currentFilter = 'all';
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    themeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
});

document.addEventListener('paste', async (e) => {
    const items = e.clipboardData.items;
    for (let item of items) {
        if (item.type.indexOf('image') !== -1) {
            const file = item.getAsFile();
            if (file) {
                const compressedFile = await compressImage(file);
                handleFiles([compressedFile]);
            }
        }
    }
});

clearBtn.addEventListener('click', () => {
    if (confirm('Clear all files?')) {
        selectedFiles = [];
        filesContainer.innerHTML = '';
        updateStats();
        updateUploadButton();
    }
});

filterButtons.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        applyFilter();
    }
});

uploadArea.addEventListener('click', () => fileInput.click());
browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
});

fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
});

async function handleFiles(files) {
    for (let file of files) {
        if (validateFile(file)) {
            if (file.type.startsWith('image/') && file.size > 1024 * 1024) {
                file = await compressImage(file);
            }
            selectedFiles.push(file);
            displayFile(file);
        }
    }
    updateStats();
    updateUploadButton();
    if (selectedFiles.length > 0) {
        filterButtons.style.display = 'flex';
    }
}

function validateFile(file) {
    if (file.size > MAX_FILE_SIZE) {
        alert(`${file.name} exceeds 10MB limit`);
        return false;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
        alert(`${file.name} is not a supported file type`);
        return false;
    }
    return true;
}

function displayFile(file) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.dataset.fileName = file.name;

    const preview = document.createElement('div');
    preview.className = 'file-preview';

    if (file.type.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        preview.appendChild(img);
    } else if (file.type === 'application/pdf') {
        preview.textContent = '📄';
    } else {
        preview.textContent = '📝';
    }

    const details = document.createElement('div');
    details.className = 'file-details';
    details.innerHTML = `
        <div class="file-name">${file.name}</div>
        <div class="file-size">${formatFileSize(file.size)}</div>
        <div class="file-progress">
            <div class="progress-bar"></div>
        </div>
        <div class="file-status"></div>
    `;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = '×';
    removeBtn.onclick = () => removeFile(file.name, fileItem);

    fileItem.appendChild(preview);
    fileItem.appendChild(details);
    fileItem.appendChild(removeBtn);
    filesContainer.appendChild(fileItem);
}

function removeFile(fileName, fileItem) {
    selectedFiles = selectedFiles.filter(f => f.name !== fileName);
    fileItem.remove();
    updateStats();
    updateUploadButton();
    if (selectedFiles.length === 0) {
        filterButtons.style.display = 'none';
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function updateUploadButton() {
    uploadBtn.disabled = selectedFiles.length === 0;
    clearBtn.disabled = selectedFiles.length === 0;
}

function updateStats() {
    fileCountEl.textContent = selectedFiles.length;
    const totalBytes = selectedFiles.reduce((sum, file) => sum + file.size, 0);
    totalSizeEl.textContent = formatFileSize(totalBytes);
}

function applyFilter() {
    const items = document.querySelectorAll('.file-item');
    items.forEach(item => {
        const fileName = item.dataset.fileName;
        const file = selectedFiles.find(f => f.name === fileName);
        if (!file) return;
        
        if (currentFilter === 'all') {
            item.style.display = 'flex';
        } else if (currentFilter === 'image' && file.type.startsWith('image/')) {
            item.style.display = 'flex';
        } else if (currentFilter === 'document' && !file.type.startsWith('image/')) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

async function compressImage(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const maxSize = 1920;
                
                if (width > height && width > maxSize) {
                    height *= maxSize / width;
                    width = maxSize;
                } else if (height > maxSize) {
                    width *= maxSize / height;
                    height = maxSize;
                }
                
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob((blob) => {
                    resolve(new File([blob], file.name, { type: 'image/jpeg' }));
                }, 'image/jpeg', 0.8);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

uploadBtn.addEventListener('click', () => {
    if (selectedFiles.length === 0) return;
    
    selectedFiles.forEach((file, index) => {
        simulateUpload(file, index);
    });
    
    uploadBtn.disabled = true;
});

function simulateUpload(file, index) {
    const fileItem = document.querySelector(`[data-file-name="${file.name}"]`);
    const progressBar = fileItem.querySelector('.progress-bar');
    const statusDiv = fileItem.querySelector('.file-status');
    const removeBtn = fileItem.querySelector('.remove-btn');
    
    removeBtn.disabled = true;
    removeBtn.style.opacity = '0.5';
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 100) progress = 100;
        
        progressBar.style.width = progress + '%';
        
        if (progress === 100) {
            clearInterval(interval);
            statusDiv.textContent = '✓ Uploaded';
            statusDiv.className = 'file-status success';
            selectedFiles = selectedFiles.filter(f => f.name !== file.name);
            
            if (selectedFiles.length === 0) {
                setTimeout(() => {
                    alert('All files uploaded successfully!');
                }, 500);
            }
        }
    }, 200);
}
