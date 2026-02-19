# Admin Dashboard

A modern, feature-rich admin dashboard with interactive charts, data tables, and real-time updates.

## Features

### Core Features
- 📊 **Interactive Charts** - Line, Bar, Pie, and Doughnut charts using Chart.js
- 📇 **Statistics Cards** - Real-time updating stats with trend indicators
- 📋 **Data Tables** - Sortable, filterable, and paginated tables
- 🔔 **Notifications System** - Real-time notification dropdown
- 🌓 **Dark/Light Mode** - Toggle between themes with localStorage persistence
- 📱 **Fully Responsive** - Mobile-friendly design
- 🔍 **Search Functionality** - Search through navigation and table data
- 📈 **Real-time Updates** - Auto-updating statistics every 5 seconds
- 💾 **Export Data** - Export table data to CSV format

### Dashboard Components

#### 1. Statistics Cards
- Total Users with growth percentage
- Revenue tracking
- Order count
- Conversion rate metrics

#### 2. Charts
- **Revenue Overview** - Line chart with time period filter
- **Sales Distribution** - Bar chart showing monthly sales
- **User Growth** - Line chart tracking user acquisition
- **Traffic Sources** - Doughnut chart for traffic analysis

#### 3. Data Table
- Sortable columns (click headers to sort)
- Real-time filtering
- Pagination (5 rows per page)
- Action buttons (View, Edit, Delete)
- CSV export functionality

#### 4. Additional Features
- Sidebar navigation with active states
- Notification center with badge counter
- User profile section
- Responsive mobile menu
- Smooth animations and transitions

## Technologies Used
- HTML5
- CSS3 (Custom Properties, Grid, Flexbox)
- JavaScript (ES6+)
- Chart.js (for data visualization)
- Font Awesome (for icons)

## How to Use

1. Open `index.html` in your browser
2. Navigate through different sections using the sidebar
3. Toggle dark/light mode using the moon/sun icon
4. Click notification bell to view notifications
5. Use search box to filter navigation items
6. Sort table columns by clicking headers
7. Filter table data using the filter input
8. Export data using the Export button

## Customization

### Changing Colors
Edit CSS variables in `style.css`:
```css
:root {
    --primary: #667eea;
    --secondary: #764ba2;
    --success: #10b981;
    --warning: #f59e0b;
    --danger: #ef4444;
}
```

### Adding More Data
Edit the `ordersData` array in `script.js`:
```javascript
const ordersData = [
    { id: '#ORD-001', customer: 'Name', product: 'Product', amount: 1299, status: 'completed', date: '2024-01-15' }
];
```

### Modifying Charts
Update chart data in `script.js` for each chart instance.

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Future Enhancements
- User authentication
- Backend integration
- More chart types
- Advanced filtering options
- Data export in multiple formats
- Real-time WebSocket updates
- Role-based access control

## License
Free to use for personal and commercial projects.
