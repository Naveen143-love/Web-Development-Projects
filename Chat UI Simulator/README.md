# Chat UI Simulator

A modern, feature-rich chat interface simulator built with vanilla HTML, CSS, and JavaScript.

## Features

### Core Features
- ✅ Real-time messaging interface
- ✅ Multiple chat contacts
- ✅ Typing indicators
- ✅ Message timestamps
- ✅ Read receipts (double checkmarks)
- ✅ Auto-scroll to latest message
- ✅ User online/offline status

### Interactive Features
- 🎨 Dark/Light mode toggle
- 😊 Emoji picker with 20+ emojis
- 📎 File/Image sharing with preview
- 🔍 Message search functionality
- 🔔 Sound notifications
- 💬 Auto-response simulation
- ⌨️ Real-time typing detection

### UI/UX Features
- 📱 Responsive design
- 🎭 Smooth animations
- 🎯 Modern WhatsApp-inspired design
- 🖱️ Hover effects
- 🌈 Custom scrollbars

## How to Use

1. Open `index.html` in your browser
2. Click on any contact to start chatting
3. Type a message and press Enter or click Send
4. Use the emoji button (😊) to add emojis
5. Use the attach button (📎) to share images
6. Toggle dark/light mode with the moon/sun icon
7. Search messages using the search bar

## File Structure

```
Chat UI Simulator/
├── index.html      # Main HTML structure
├── style.css       # Styling and themes
├── script.js       # All functionality
└── README.md       # Documentation
```

## Technologies Used

- HTML5
- CSS3 (Custom Properties, Flexbox, Grid, Animations)
- Vanilla JavaScript (ES6+)
- LocalStorage for theme persistence

## Browser Support

Works on all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Customization

### Add More Contacts
Edit the `contacts` array in `script.js`:
```javascript
const contacts = [
    { id: 5, name: 'Your Name', avatar: '🙂', status: 'online', lastMsg: 'Hello!' }
];
```

### Add More Emojis
Edit the `emojis` array in `script.js`:
```javascript
const emojis = ['😀','😂','😍', /* add more */];
```

### Change Colors
Modify CSS variables in `style.css`:
```css
:root {
    --accent: #00a884; /* Change primary color */
}
```

## Future Enhancements

- Voice message support
- Video call interface
- Group chat functionality
- Message editing/deletion
- Stickers and GIFs
- Chat backup/export
- Multi-language support

## License

Free to use for personal and commercial projects.

---

Created with ❤️ for learning and demonstration purposes.
