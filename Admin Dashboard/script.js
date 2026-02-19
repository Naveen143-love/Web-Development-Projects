// Sample Data
const ordersData = [
    { id: '#ORD-001', customer: 'John Doe', product: 'Laptop', amount: 1299, status: 'completed', date: '2024-01-15' },
    { id: '#ORD-002', customer: 'Jane Smith', product: 'Smartphone', amount: 899, status: 'pending', date: '2024-01-14' },
    { id: '#ORD-003', customer: 'Mike Johnson', product: 'Tablet', amount: 599, status: 'completed', date: '2024-01-13' },
    { id: '#ORD-004', customer: 'Sarah Williams', product: 'Headphones', amount: 199, status: 'cancelled', date: '2024-01-12' },
    { id: '#ORD-005', customer: 'David Brown', product: 'Monitor', amount: 449, status: 'completed', date: '2024-01-11' },
    { id: '#ORD-006', customer: 'Emily Davis', product: 'Keyboard', amount: 129, status: 'pending', date: '2024-01-10' },
    { id: '#ORD-007', customer: 'Chris Wilson', product: 'Mouse', amount: 79, status: 'completed', date: '2024-01-09' },
    { id: '#ORD-008', customer: 'Lisa Anderson', product: 'Webcam', amount: 159, status: 'completed', date: '2024-01-08' },
    { id: '#ORD-009', customer: 'Tom Martinez', product: 'Speaker', amount: 249, status: 'pending', date: '2024-01-07' },
    { id: '#ORD-010', customer: 'Anna Taylor', product: 'Router', amount: 189, status: 'completed', date: '2024-01-06' }
];

let currentPage = 1;
const rowsPerPage = 5;
let filteredData = [...ordersData];

// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    themeToggle.innerHTML = newTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    localStorage.setItem('theme', newTheme);
});

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', savedTheme);
themeToggle.innerHTML = savedTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';

// Sidebar Toggle
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');

menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// Notification Toggle
const notificationIcon = document.getElementById('notificationIcon');
const notificationDropdown = document.getElementById('notificationDropdown');

notificationIcon.addEventListener('click', (e) => {
    e.stopPropagation();
    notificationDropdown.classList.toggle('show');
});

document.addEventListener('click', () => {
    notificationDropdown.classList.remove('show');
});

// Search Functionality
const searchInput = document.getElementById('searchInput');
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    document.querySelectorAll('.nav-item').forEach(item => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(query) ? 'flex' : 'none';
    });
});

// Charts
const chartColors = {
    primary: '#667eea',
    secondary: '#764ba2',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6'
};

// Revenue Chart
const revenueCtx = document.getElementById('revenueChart').getContext('2d');
const revenueChart = new Chart(revenueCtx, {
    type: 'line',
    data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
            label: 'Revenue',
            data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
            borderColor: chartColors.primary,
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            tension: 0.4,
            fill: true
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

// Sales Chart
const salesCtx = document.getElementById('salesChart').getContext('2d');
const salesChart = new Chart(salesCtx, {
    type: 'bar',
    data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'Sales',
            data: [65, 78, 90, 81, 95, 105],
            backgroundColor: [
                chartColors.primary,
                chartColors.success,
                chartColors.warning,
                chartColors.danger,
                chartColors.info,
                chartColors.secondary
            ]
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: { display: false }
        }
    }
});

// User Growth Chart
const userGrowthCtx = document.getElementById('userGrowthChart').getContext('2d');
const userGrowthChart = new Chart(userGrowthCtx, {
    type: 'line',
    data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'New Users',
            data: [1200, 1900, 1500, 2500, 2200, 3000],
            borderColor: chartColors.success,
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4,
            fill: true
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: { display: false }
        }
    }
});

// Traffic Chart
const trafficCtx = document.getElementById('trafficChart').getContext('2d');
const trafficChart = new Chart(trafficCtx, {
    type: 'doughnut',
    data: {
        labels: ['Direct', 'Social', 'Organic', 'Referral'],
        datasets: [{
            data: [35, 25, 30, 10],
            backgroundColor: [
                chartColors.primary,
                chartColors.success,
                chartColors.warning,
                chartColors.danger
            ]
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true
    }
});

// Table Functions
function renderTable() {
    const tableBody = document.getElementById('tableBody');
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageData = filteredData.slice(start, end);

    tableBody.innerHTML = pageData.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.product}</td>
            <td>$${order.amount}</td>
            <td><span class="status ${order.status}">${order.status}</span></td>
            <td>${order.date}</td>
            <td>
                <button class="action-btn" onclick="viewOrder('${order.id}')"><i class="fas fa-eye"></i></button>
                <button class="action-btn" onclick="editOrder('${order.id}')"><i class="fas fa-edit"></i></button>
                <button class="action-btn" onclick="deleteOrder('${order.id}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');

    renderPagination();
}

function renderPagination() {
    const pagination = document.getElementById('pagination');
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);

    let buttons = '<button onclick="changePage(-1)"><i class="fas fa-chevron-left"></i></button>';
    
    for (let i = 1; i <= totalPages; i++) {
        buttons += `<button class="${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
    }
    
    buttons += '<button onclick="changePage(0)"><i class="fas fa-chevron-right"></i></button>';
    pagination.innerHTML = buttons;
}

function changePage(page) {
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    
    if (page === -1) {
        currentPage = Math.max(1, currentPage - 1);
    } else if (page === 0) {
        currentPage = Math.min(totalPages, currentPage + 1);
    } else {
        currentPage = page;
    }
    
    renderTable();
}

// Table Filter
const tableFilter = document.getElementById('tableFilter');
tableFilter.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    filteredData = ordersData.filter(order => 
        order.id.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query) ||
        order.product.toLowerCase().includes(query) ||
        order.status.toLowerCase().includes(query)
    );
    currentPage = 1;
    renderTable();
});

// Table Sorting
let sortDirection = {};

function sortTable(columnIndex) {
    const columns = ['id', 'customer', 'product', 'amount', 'status', 'date'];
    const column = columns[columnIndex];
    
    sortDirection[column] = !sortDirection[column];
    
    filteredData.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];
        
        if (column === 'amount') {
            aVal = parseFloat(aVal);
            bVal = parseFloat(bVal);
        }
        
        if (aVal < bVal) return sortDirection[column] ? -1 : 1;
        if (aVal > bVal) return sortDirection[column] ? 1 : -1;
        return 0;
    });
    
    renderTable();
}

// Action Functions
function viewOrder(id) {
    alert(`Viewing order ${id}`);
}

function editOrder(id) {
    alert(`Editing order ${id}`);
}

function deleteOrder(id) {
    if (confirm(`Delete order ${id}?`)) {
        const index = ordersData.findIndex(order => order.id === id);
        if (index > -1) {
            ordersData.splice(index, 1);
            filteredData = [...ordersData];
            renderTable();
        }
    }
}

// Real-time Stats Update
function updateStats() {
    const totalUsers = document.getElementById('totalUsers');
    const revenue = document.getElementById('revenue');
    const orders = document.getElementById('orders');
    const conversion = document.getElementById('conversion');

    setInterval(() => {
        const userChange = Math.floor(Math.random() * 10);
        const revenueChange = Math.floor(Math.random() * 100);
        const orderChange = Math.floor(Math.random() * 5);
        
        totalUsers.textContent = (parseInt(totalUsers.textContent.replace(',', '')) + userChange).toLocaleString();
        revenue.textContent = '$' + (parseInt(revenue.textContent.replace(/[$,]/g, '')) + revenueChange).toLocaleString();
        orders.textContent = (parseInt(orders.textContent.replace(',', '')) + orderChange).toLocaleString();
    }, 5000);
}

// Initialize
renderTable();
updateStats();

// Export Function
document.querySelector('.btn-primary').addEventListener('click', () => {
    const csv = [
        ['Order ID', 'Customer', 'Product', 'Amount', 'Status', 'Date'],
        ...filteredData.map(order => [order.id, order.customer, order.product, order.amount, order.status, order.date])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orders.csv';
    a.click();
});
