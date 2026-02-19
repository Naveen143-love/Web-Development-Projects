class NotesApp {
    constructor() {
        this.notes = JSON.parse(localStorage.getItem('notes')) || [];
        this.currentNoteId = null;
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.renderNotesList();
        this.attachEventListeners();
    }

    attachEventListeners() {
        document.getElementById('addNoteBtn').addEventListener('click', () => this.createNote());
        document.getElementById('searchInput').addEventListener('input', (e) => this.searchNotes(e.target.value));
        document.getElementById('deleteBtn').addEventListener('click', () => this.deleteNote());
        document.getElementById('favoriteBtn').addEventListener('click', () => this.toggleFavorite());
        document.getElementById('colorBtn').addEventListener('click', () => this.toggleColorPicker());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportNote());
        document.getElementById('noteTitle').addEventListener('input', () => this.saveCurrentNote());
        document.getElementById('editor').addEventListener('input', () => this.saveCurrentNote());
        document.getElementById('fontSize').addEventListener('change', (e) => this.changeFontSize(e.target.value));
        document.getElementById('textColor').addEventListener('change', (e) => this.changeTextColor(e.target.value));

        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', () => this.execCommand(btn.dataset.command));
        });

        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', () => this.changeNoteColor(option.dataset.color));
        });

        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => this.filterNotes(tab.dataset.filter));
        });
    }

    createNote() {
        const note = {
            id: Date.now(),
            title: 'Untitled Note',
            content: '',
            color: '#ffffff',
            favorite: false,
            createdAt: new Date().toISOString(),
            modifiedAt: new Date().toISOString()
        };
        this.notes.unshift(note);
        this.saveToLocalStorage();
        this.renderNotesList();
        this.openNote(note.id);
    }

    openNote(id) {
        this.currentNoteId = id;
        const note = this.notes.find(n => n.id === id);
        if (!note) return;

        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('editorContainer').style.display = 'flex';
        document.getElementById('noteTitle').value = note.title;
        document.getElementById('editor').innerHTML = note.content;
        document.getElementById('editor').style.backgroundColor = note.color;
        document.getElementById('favoriteBtn').innerHTML = note.favorite ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
        document.getElementById('favoriteBtn').classList.toggle('active', note.favorite);
        
        this.updateCharCount();
        this.updateLastModified();
        this.highlightActiveNote();
    }

    saveCurrentNote() {
        if (!this.currentNoteId) return;
        
        const note = this.notes.find(n => n.id === this.currentNoteId);
        if (!note) return;

        note.title = document.getElementById('noteTitle').value || 'Untitled Note';
        note.content = document.getElementById('editor').innerHTML;
        note.modifiedAt = new Date().toISOString();

        this.saveToLocalStorage();
        this.renderNotesList();
        this.updateCharCount();
        this.updateLastModified();
        this.highlightActiveNote();
    }

    deleteNote() {
        if (!this.currentNoteId) return;
        if (!confirm('Are you sure you want to delete this note?')) return;

        this.notes = this.notes.filter(n => n.id !== this.currentNoteId);
        this.saveToLocalStorage();
        this.renderNotesList();
        this.currentNoteId = null;
        document.getElementById('emptyState').style.display = 'flex';
        document.getElementById('editorContainer').style.display = 'none';
    }

    toggleFavorite() {
        if (!this.currentNoteId) return;
        
        const note = this.notes.find(n => n.id === this.currentNoteId);
        if (!note) return;

        note.favorite = !note.favorite;
        document.getElementById('favoriteBtn').innerHTML = note.favorite ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
        document.getElementById('favoriteBtn').classList.toggle('active', note.favorite);
        
        this.saveToLocalStorage();
        this.renderNotesList();
        this.highlightActiveNote();
    }

    toggleColorPicker() {
        const picker = document.getElementById('colorPicker');
        picker.style.display = picker.style.display === 'none' ? 'flex' : 'none';
    }

    changeNoteColor(color) {
        if (!this.currentNoteId) return;
        
        const note = this.notes.find(n => n.id === this.currentNoteId);
        if (!note) return;

        note.color = color;
        document.getElementById('editor').style.backgroundColor = color;
        this.saveToLocalStorage();
        this.renderNotesList();
        this.highlightActiveNote();
        document.getElementById('colorPicker').style.display = 'none';
    }

    execCommand(command) {
        document.execCommand(command, false, null);
        document.getElementById('editor').focus();
    }

    changeFontSize(size) {
        document.execCommand('fontSize', false, size);
        document.getElementById('editor').focus();
    }

    changeTextColor(color) {
        document.execCommand('foreColor', false, color);
        document.getElementById('editor').focus();
    }

    exportNote() {
        if (!this.currentNoteId) return;
        
        const note = this.notes.find(n => n.id === this.currentNoteId);
        if (!note) return;

        const content = `${note.title}\n\n${document.getElementById('editor').innerText}`;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${note.title}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    searchNotes(query) {
        const filtered = this.notes.filter(note => 
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            document.createElement('div').innerHTML = note.content, 
            document.createElement('div').innerText.toLowerCase().includes(query.toLowerCase())
        );
        this.renderNotesList(filtered);
    }

    filterNotes(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.renderNotesList();
    }

    renderNotesList(notesToRender = null) {
        const notesList = document.getElementById('notesList');
        let notes = notesToRender || this.notes;

        if (this.currentFilter === 'favorites') {
            notes = notes.filter(n => n.favorite);
        }

        if (notes.length === 0) {
            notesList.innerHTML = '<div style="text-align: center; padding: 20px; color: #999;">No notes found</div>';
            return;
        }

        notesList.innerHTML = notes.map(note => {
            const preview = document.createElement('div');
            preview.innerHTML = note.content;
            const textPreview = preview.innerText.substring(0, 50);
            const date = new Date(note.modifiedAt).toLocaleDateString();

            return `
                <div class="note-item" data-id="${note.id}" onclick="app.openNote(${note.id})">
                    <div class="note-item-header">
                        <div class="note-item-title">${note.title}</div>
                        ${note.favorite ? '<i class="fas fa-star note-item-favorite"></i>' : ''}
                    </div>
                    <div class="note-item-preview">${textPreview}${textPreview.length >= 50 ? '...' : ''}</div>
                    <div class="note-item-date">${date}</div>
                </div>
            `;
        }).join('');

        this.highlightActiveNote();
    }

    highlightActiveNote() {
        document.querySelectorAll('.note-item').forEach(item => {
            item.classList.toggle('active', parseInt(item.dataset.id) === this.currentNoteId);
        });
    }

    updateCharCount() {
        const text = document.getElementById('editor').innerText;
        document.getElementById('charCount').textContent = `${text.length} characters`;
    }

    updateLastModified() {
        if (!this.currentNoteId) return;
        const note = this.notes.find(n => n.id === this.currentNoteId);
        if (!note) return;
        const date = new Date(note.modifiedAt).toLocaleString();
        document.getElementById('lastModified').textContent = `Last modified: ${date}`;
    }

    saveToLocalStorage() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }
}

const app = new NotesApp();
