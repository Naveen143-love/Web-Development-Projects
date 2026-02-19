let formFields = [];
let selectedField = null;
let draggedElement = null;
let fieldCounter = 0;

const canvas = document.getElementById('canvas');
const properties = document.getElementById('properties');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');

// Drag and Drop from Sidebar
document.querySelectorAll('.field-item').forEach(item => {
    item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('fieldType', e.target.dataset.type);
    });
});

canvas.addEventListener('dragover', (e) => {
    e.preventDefault();
    canvas.classList.add('drag-over');
});

canvas.addEventListener('dragleave', () => {
    canvas.classList.remove('drag-over');
});

canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    canvas.classList.remove('drag-over');
    
    const fieldType = e.dataTransfer.getData('fieldType');
    if (fieldType) {
        addField(fieldType);
    }
});

// Add Field
function addField(type) {
    const field = {
        id: `field_${++fieldCounter}`,
        type: type,
        label: `${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
        placeholder: '',
        required: false,
        options: type === 'select' || type === 'radio' ? 'Option 1\nOption 2\nOption 3' : ''
    };
    
    formFields.push(field);
    renderCanvas();
    hideEmptyState();
}

// Render Canvas
function renderCanvas() {
    const fieldsHtml = formFields.map((field, index) => `
        <div class="form-field" draggable="true" data-id="${field.id}" data-index="${index}">
            <div class="field-header">
                <span class="field-label">${field.label} ${field.required ? '<span class="required">*</span>' : ''}</span>
                <div class="field-actions">
                    <button onclick="selectField('${field.id}')" title="Edit">⚙️</button>
                    <button onclick="deleteField('${field.id}')" title="Delete">🗑️</button>
                </div>
            </div>
            <div class="field-input">
                ${renderFieldInput(field)}
            </div>
        </div>
    `).join('');
    
    canvas.innerHTML = fieldsHtml || '<div class="empty-state"><p>👆 Drag fields here to build your form</p></div>';
    
    // Enable reordering
    document.querySelectorAll('.form-field').forEach(field => {
        field.addEventListener('dragstart', handleDragStart);
        field.addEventListener('dragover', handleDragOver);
        field.addEventListener('drop', handleDrop);
        field.addEventListener('dragend', handleDragEnd);
    });
}

function renderFieldInput(field) {
    switch(field.type) {
        case 'textarea':
            return `<textarea placeholder="${field.placeholder}" ${field.required ? 'required' : ''}></textarea>`;
        case 'select':
            const options = field.options.split('\n').filter(o => o.trim());
            return `<select ${field.required ? 'required' : ''}>
                <option value="">Select...</option>
                ${options.map(opt => `<option value="${opt.trim()}">${opt.trim()}</option>`).join('')}
            </select>`;
        case 'checkbox':
            return `<input type="checkbox" ${field.required ? 'required' : ''}> ${field.label}`;
        case 'radio':
            const radioOptions = field.options.split('\n').filter(o => o.trim());
            return radioOptions.map(opt => 
                `<label><input type="radio" name="${field.id}" value="${opt.trim()}" ${field.required ? 'required' : ''}> ${opt.trim()}</label><br>`
            ).join('');
        default:
            return `<input type="${field.type}" placeholder="${field.placeholder}" ${field.required ? 'required' : ''}>`;
    }
}

// Drag to Reorder
let draggedIndex = null;

function handleDragStart(e) {
    draggedIndex = parseInt(e.target.dataset.index);
    e.target.classList.add('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDrop(e) {
    e.preventDefault();
    const dropIndex = parseInt(e.target.closest('.form-field').dataset.index);
    
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
        const [draggedField] = formFields.splice(draggedIndex, 1);
        formFields.splice(dropIndex, 0, draggedField);
        renderCanvas();
    }
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    draggedIndex = null;
}

// Select Field
function selectField(id) {
    selectedField = formFields.find(f => f.id === id);
    
    document.querySelectorAll('.form-field').forEach(f => f.classList.remove('selected'));
    document.querySelector(`[data-id="${id}"]`).classList.add('selected');
    
    renderProperties();
}

// Render Properties Panel
function renderProperties() {
    if (!selectedField) {
        properties.innerHTML = '<h3>Properties</h3><div class="empty-props">Select a field to edit</div>';
        return;
    }
    
    const needsOptions = selectedField.type === 'select' || selectedField.type === 'radio';
    
    properties.innerHTML = `
        <h3>Properties</h3>
        <div class="prop-group">
            <label>Label</label>
            <input type="text" id="propLabel" value="${selectedField.label}">
        </div>
        <div class="prop-group">
            <label>Placeholder</label>
            <input type="text" id="propPlaceholder" value="${selectedField.placeholder}">
        </div>
        ${needsOptions ? `
        <div class="prop-group">
            <label>Options (one per line)</label>
            <textarea id="propOptions">${selectedField.options}</textarea>
        </div>
        ` : ''}
        <div class="prop-group checkbox-group">
            <input type="checkbox" id="propRequired" ${selectedField.required ? 'checked' : ''}>
            <label for="propRequired">Required</label>
        </div>
    `;
    
    document.getElementById('propLabel').addEventListener('input', updateField);
    document.getElementById('propPlaceholder').addEventListener('input', updateField);
    document.getElementById('propRequired').addEventListener('change', updateField);
    if (needsOptions) {
        document.getElementById('propOptions').addEventListener('input', updateField);
    }
}

function updateField() {
    if (!selectedField) return;
    
    selectedField.label = document.getElementById('propLabel').value;
    selectedField.placeholder = document.getElementById('propPlaceholder').value;
    selectedField.required = document.getElementById('propRequired').checked;
    
    if (document.getElementById('propOptions')) {
        selectedField.options = document.getElementById('propOptions').value;
    }
    
    renderCanvas();
    document.querySelector(`[data-id="${selectedField.id}"]`).classList.add('selected');
}

// Delete Field
function deleteField(id) {
    if (confirm('Delete this field?')) {
        formFields = formFields.filter(f => f.id !== id);
        if (selectedField && selectedField.id === id) {
            selectedField = null;
            renderProperties();
        }
        renderCanvas();
        if (formFields.length === 0) showEmptyState();
    }
}

// Preview
document.getElementById('previewBtn').addEventListener('click', () => {
    if (formFields.length === 0) {
        alert('Add some fields first!');
        return;
    }
    
    const previewHtml = `
        <h2>Form Preview</h2>
        <form class="preview-form" onsubmit="handlePreviewSubmit(event)">
            ${formFields.map(field => `
                <div class="form-group">
                    <label>${field.label} ${field.required ? '<span class="required">*</span>' : ''}</label>
                    ${renderFieldInput(field)}
                </div>
            `).join('')}
            <button type="submit">Submit</button>
        </form>
    `;
    
    showModal(previewHtml);
});

window.handlePreviewSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    console.log('Form Data:', data);
    alert('Form submitted! Check console for data.');
};

// Export
document.getElementById('exportBtn').addEventListener('click', () => {
    if (formFields.length === 0) {
        alert('No fields to export!');
        return;
    }
    
    const json = JSON.stringify(formFields, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-builder.json';
    a.click();
    URL.revokeObjectURL(url);
});

// Import
document.getElementById('importBtn').addEventListener('click', () => {
    document.getElementById('fileInput').click();
});

document.getElementById('fileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                formFields = JSON.parse(e.target.result);
                fieldCounter = Math.max(...formFields.map(f => parseInt(f.id.split('_')[1])), 0);
                renderCanvas();
                hideEmptyState();
                alert('Form imported successfully!');
            } catch (err) {
                alert('Invalid JSON file!');
            }
        };
        reader.readAsText(file);
    }
});

// Clear
document.getElementById('clearBtn').addEventListener('click', () => {
    if (confirm('Clear all fields?')) {
        formFields = [];
        selectedField = null;
        fieldCounter = 0;
        renderCanvas();
        renderProperties();
        showEmptyState();
    }
});

// Modal
function showModal(html) {
    modalBody.innerHTML = html;
    modal.style.display = 'block';
}

document.querySelector('.close').addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Helpers
function hideEmptyState() {
    const emptyState = canvas.querySelector('.empty-state');
    if (emptyState) emptyState.remove();
}

function showEmptyState() {
    canvas.innerHTML = '<div class="empty-state"><p>👆 Drag fields here to build your form</p></div>';
}

// Initialize
renderCanvas();
renderProperties();
