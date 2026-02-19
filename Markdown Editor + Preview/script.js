const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const wordCount = document.getElementById('wordCount');
const charCount = document.getElementById('charCount');
const saveStatus = document.getElementById('saveStatus');
const themeToggle = document.getElementById('themeToggle');
const fullscreenBtn = document.getElementById('fullscreen');
const copyBtn = document.getElementById('copyBtn');
const exportHtml = document.getElementById('exportHtml');
const exportMd = document.getElementById('exportMd');
const clearBtn = document.getElementById('clearBtn');
const helpBtn = document.getElementById('helpBtn');
const helpModal = document.getElementById('helpModal');
const closeModal = document.querySelector('.close');

// Configure marked for syntax highlighting
marked.setOptions({
    highlight: function(code, lang) {
        if (lang && hljs.getLanguage(lang)) {
            return hljs.highlight(code, { language: lang }).value;
        }
        return hljs.highlightAuto(code).value;
    },
    breaks: true,
    gfm: true
});

// Load saved content
const savedContent = localStorage.getItem('markdownContent');
if (savedContent) {
    editor.value = savedContent;
}

// Load theme preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}

// Update preview with animation
function updatePreview() {
    const markdown = editor.value;
    preview.style.opacity = '0.7';
    setTimeout(() => {
        preview.innerHTML = marked.parse(markdown);
        preview.style.opacity = '1';
    }, 100);
    updateStats();
    autoSave();
}

// Update statistics with animation
function updateStats() {
    const text = editor.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = editor.value.length;
    
    animateNumber(wordCount, words);
    animateNumber(charCount, chars);
}

function animateNumber(element, newValue) {
    const oldValue = parseInt(element.textContent) || 0;
    if (oldValue !== newValue) {
        element.style.transform = 'scale(1.3)';
        element.style.color = '#4caf50';
        setTimeout(() => {
            element.textContent = newValue;
            element.style.transform = 'scale(1)';
            element.style.color = '';
        }, 150);
    }
}

// Auto-save
let saveTimeout;
function autoSave() {
    clearTimeout(saveTimeout);
    saveStatus.textContent = '💾 Saving...';
    
    saveTimeout = setTimeout(() => {
        localStorage.setItem('markdownContent', editor.value);
        saveStatus.textContent = '✓ Auto-saved';
    }, 1000);
}

// Theme toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
});

// Fullscreen toggle
fullscreenBtn.addEventListener('click', () => {
    document.body.classList.toggle('fullscreen');
});

// Copy to clipboard with animation
copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(editor.value).then(() => {
        copyBtn.textContent = '✓ Copied!';
        copyBtn.style.background = '#4caf50';
        setTimeout(() => {
            copyBtn.textContent = '📋';
            copyBtn.style.background = '';
        }, 2000);
    });
});

// Help modal
helpBtn.addEventListener('click', () => {
    helpModal.style.display = 'block';
});

closeModal.addEventListener('click', () => {
    helpModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === helpModal) {
        helpModal.style.display = 'none';
    }
});

// Export as HTML
exportHtml.addEventListener('click', () => {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Markdown Export</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
        pre { background: #282c34; color: #abb2bf; padding: 15px; border-radius: 8px; overflow-x: auto; }
        pre code { background: none; color: inherit; }
    </style>
</head>
<body>
${preview.innerHTML}
</body>
</html>`;
    
    downloadFile(html, 'markdown-export.html', 'text/html');
});

// Export as Markdown
exportMd.addEventListener('click', () => {
    downloadFile(editor.value, 'markdown-export.md', 'text/markdown');
});

// Download file helper
function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// Clear editor
clearBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all content?')) {
        editor.value = '';
        updatePreview();
        localStorage.removeItem('markdownContent');
    }
});

// Tab key support
editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 4;
    }
});

// Listen for input with typing animation
let typingTimer;
editor.addEventListener('input', () => {
    clearTimeout(typingTimer);
    saveStatus.textContent = '✍️ Typing...';
    typingTimer = setTimeout(() => {
        updatePreview();
    }, 300);
});

// Initial render
updatePreview();
