const contacts = [
    { id: 1, name: 'Alice Johnson', avatar: '👩', status: 'online', lastMsg: 'Hey! How are you?' },
    { id: 2, name: 'Bob Smith', avatar: '👨', status: 'offline', lastMsg: 'See you tomorrow!' },
    { id: 3, name: 'Carol White', avatar: '👧', status: 'online', lastMsg: 'Thanks for your help' },
    { id: 4, name: 'David Brown', avatar: '🧑', status: 'offline', lastMsg: 'Got it!' }
];

const emojis = ['😀','😂','😍','🥰','😎','🤔','👍','❤️','🎉','🔥','✨','💯','🙌','👏','🚀','⭐','💪','🎯','✅','❌'];

let currentChat = null;
let messages = {};
let typingTimeout;

const elements = {
    contactsList: document.getElementById('contactsList'),
    messagesContainer: document.getElementById('messagesContainer'),
    messageInput: document.getElementById('messageInput'),
    sendBtn: document.getElementById('sendBtn'),
    themeToggle: document.getElementById('themeToggle'),
    emojiBtn: document.getElementById('emojiBtn'),
    emojiPicker: document.getElementById('emojiPicker'),
    attachBtn: document.getElementById('attachBtn'),
    fileInput: document.getElementById('fileInput'),
    typingIndicator: document.getElementById('typingIndicator'),
    chatName: document.getElementById('chatName'),
    userStatus: document.getElementById('userStatus'),
    searchInput: document.getElementById('searchInput'),
    notificationSound: document.getElementById('notificationSound')
};

function init() {
    renderContacts();
    setupEventListeners();
    loadTheme();
    renderEmojiPicker();
}

function renderContacts() {
    elements.contactsList.innerHTML = contacts.map(contact => `
        <div class="contact" data-id="${contact.id}">
            <div class="avatar">${contact.avatar}</div>
            <div class="contact-info">
                <h4>${contact.name}</h4>
                <p>${contact.lastMsg}</p>
            </div>
        </div>
    `).join('');
}

function setupEventListeners() {
    elements.contactsList.addEventListener('click', (e) => {
        const contact = e.target.closest('.contact');
        if (contact) {
            const id = parseInt(contact.dataset.id);
            selectChat(id);
        }
    });

    elements.sendBtn.addEventListener('click', sendMessage);
    elements.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    elements.messageInput.addEventListener('input', () => {
        if (currentChat) {
            showTypingIndicator();
            clearTimeout(typingTimeout);
            typingTimeout = setTimeout(() => {
                elements.typingIndicator.classList.remove('active');
            }, 1000);
        }
    });

    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.emojiBtn.addEventListener('click', () => {
        elements.emojiPicker.classList.toggle('active');
    });

    elements.attachBtn.addEventListener('click', () => {
        elements.fileInput.click();
    });

    elements.fileInput.addEventListener('change', handleFileUpload);

    elements.searchInput.addEventListener('input', (e) => {
        searchMessages(e.target.value);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.emoji-btn') && !e.target.closest('.emoji-picker')) {
            elements.emojiPicker.classList.remove('active');
        }
    });
}

function selectChat(id) {
    currentChat = contacts.find(c => c.id === id);
    if (!messages[id]) messages[id] = [];

    document.querySelectorAll('.contact').forEach(c => c.classList.remove('active'));
    document.querySelector(`[data-id="${id}"]`).classList.add('active');

    elements.chatName.textContent = currentChat.name;
    elements.userStatus.textContent = currentChat.status;
    elements.userStatus.className = `status ${currentChat.status}`;

    renderMessages();
    simulateIncomingMessage();
}

function renderMessages() {
    if (!currentChat) return;

    elements.messagesContainer.innerHTML = messages[currentChat.id].map(msg => `
        <div class="message ${msg.type}">
            <div class="message-content">
                ${msg.image ? `<img src="${msg.image}" alt="image">` : ''}
                <div class="message-text">${msg.text}</div>
                <div class="message-time">
                    ${msg.time}
                    ${msg.type === 'sent' ? '<span class="read-receipt">✓✓</span>' : ''}
                </div>
                ${msg.reactions ? `<div class="reactions">${msg.reactions.map(r => `<span class="reaction">${r}</span>`).join('')}</div>` : ''}
            </div>
        </div>
    `).join('');

    scrollToBottom();
}

function sendMessage() {
    const text = elements.messageInput.value.trim();
    if (!text || !currentChat) return;

    const message = {
        text,
        type: 'sent',
        time: getCurrentTime(),
        reactions: []
    };

    messages[currentChat.id].push(message);
    elements.messageInput.value = '';
    renderMessages();
    playNotification();

    setTimeout(() => {
        simulateResponse();
    }, 2000);
}

function simulateResponse() {
    if (!currentChat) return;

    const responses = [
        'That sounds great!',
        'I agree with you',
        'Let me think about it',
        'Sure, no problem!',
        'Thanks for letting me know',
        'Interesting point!'
    ];

    showTypingIndicator();

    setTimeout(() => {
        const message = {
            text: responses[Math.floor(Math.random() * responses.length)],
            type: 'received',
            time: getCurrentTime(),
            reactions: []
        };

        messages[currentChat.id].push(message);
        elements.typingIndicator.classList.remove('active');
        renderMessages();
        playNotification();
    }, 1500);
}

function simulateIncomingMessage() {
    if (!currentChat || messages[currentChat.id].length > 0) return;

    setTimeout(() => {
        const message = {
            text: 'Hi there! How can I help you today?',
            type: 'received',
            time: getCurrentTime(),
            reactions: []
        };

        messages[currentChat.id].push(message);
        renderMessages();
        playNotification();
    }, 1000);
}

function showTypingIndicator() {
    elements.typingIndicator.classList.add('active');
}

function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file || !currentChat) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const message = {
            text: 'Shared an image',
            image: event.target.result,
            type: 'sent',
            time: getCurrentTime(),
            reactions: []
        };

        messages[currentChat.id].push(message);
        renderMessages();
        playNotification();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
}

function renderEmojiPicker() {
    elements.emojiPicker.innerHTML = emojis.map(emoji => 
        `<span onclick="insertEmoji('${emoji}')">${emoji}</span>`
    ).join('');
}

function insertEmoji(emoji) {
    elements.messageInput.value += emoji;
    elements.messageInput.focus();
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    elements.themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    elements.themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

function searchMessages(query) {
    if (!query) {
        renderContacts();
        return;
    }

    const filtered = contacts.filter(c => 
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.lastMsg.toLowerCase().includes(query.toLowerCase())
    );

    elements.contactsList.innerHTML = filtered.map(contact => `
        <div class="contact" data-id="${contact.id}">
            <div class="avatar">${contact.avatar}</div>
            <div class="contact-info">
                <h4>${contact.name}</h4>
                <p>${contact.lastMsg}</p>
            </div>
        </div>
    `).join('');
}

function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

function playNotification() {
    elements.notificationSound.play().catch(() => {});
}

init();
