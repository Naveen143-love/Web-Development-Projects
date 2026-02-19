let mainChart, sectorChart, performanceChart;
let watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
let currentPeriod = '1D';

const stockData = {
    'AAPL': { name: 'Apple Inc.', sector: 'Technology', price: 178.50 },
    'GOOGL': { name: 'Alphabet Inc.', sector: 'Technology', price: 142.30 },
    'MSFT': { name: 'Microsoft Corp.', sector: 'Technology', price: 378.90 },
    'AMZN': { name: 'Amazon.com Inc.', sector: 'Consumer', price: 151.20 },
    'TSLA': { name: 'Tesla Inc.', sector: 'Automotive', price: 242.80 },
    'META': { name: 'Meta Platforms', sector: 'Technology', price: 352.60 },
    'NVDA': { name: 'NVIDIA Corp.', sector: 'Technology', price: 495.20 },
    'JPM': { name: 'JPMorgan Chase', sector: 'Finance', price: 158.40 },
    'V': { name: 'Visa Inc.', sector: 'Finance', price: 252.30 },
    'WMT': { name: 'Walmart Inc.', sector: 'Retail', price: 165.80 }
};

function initCharts() {
    const ctx1 = document.getElementById('mainChart').getContext('2d');
    mainChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: generateTimeLabels(currentPeriod),
            datasets: [{
                label: 'Portfolio Value',
                data: generateRandomData(currentPeriod),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: false }
            }
        }
    });

    const ctx2 = document.getElementById('sectorChart').getContext('2d');
    sectorChart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: ['Technology', 'Finance', 'Consumer', 'Automotive', 'Retail'],
            datasets: [{
                data: [45, 20, 15, 12, 8],
                backgroundColor: ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    const ctx3 = document.getElementById('performanceChart').getContext('2d');
    performanceChart = new Chart(ctx3, {
        type: 'bar',
        data: {
            labels: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'],
            datasets: [{
                label: 'Performance %',
                data: [12.5, 8.3, 15.2, -3.4, 22.1],
                backgroundColor: ['#28a745', '#28a745', '#28a745', '#dc3545', '#28a745']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function generateTimeLabels(period) {
    const labels = [];
    let count = 0;
    
    switch(period) {
        case '1D': count = 24; break;
        case '1W': count = 7; break;
        case '1M': count = 30; break;
        case '3M': count = 90; break;
        case '1Y': count = 12; break;
    }
    
    for(let i = 0; i < count; i++) {
        labels.push('');
    }
    return labels;
}

function generateRandomData(period) {
    let count = 0;
    switch(period) {
        case '1D': count = 24; break;
        case '1W': count = 7; break;
        case '1M': count = 30; break;
        case '3M': count = 90; break;
        case '1Y': count = 12; break;
    }
    
    const data = [];
    let value = 50000;
    for(let i = 0; i < count; i++) {
        value += (Math.random() - 0.48) * 1000;
        data.push(value);
    }
    return data;
}

function updateStats() {
    const portfolioValue = watchlist.reduce((sum, symbol) => {
        return sum + (stockData[symbol]?.price || 0) * 10;
    }, 0);
    
    const todayChange = portfolioValue * (Math.random() * 0.04 - 0.01);
    const changePercent = (todayChange / portfolioValue * 100).toFixed(2);
    
    document.getElementById('portfolioValue').textContent = `$${portfolioValue.toFixed(2)}`;
    document.getElementById('todayChange').textContent = `$${todayChange.toFixed(2)}`;
    document.getElementById('todayChangePercent').textContent = `${changePercent}%`;
    document.getElementById('todayChangePercent').className = `stat-change ${todayChange >= 0 ? 'positive' : 'negative'}`;
    document.getElementById('totalStocks').textContent = watchlist.length;
    
    const now = new Date();
    const hour = now.getHours();
    const isOpen = hour >= 9 && hour < 16;
    document.getElementById('marketStatus').textContent = isOpen ? 'OPEN' : 'CLOSED';
    document.getElementById('marketStatus').style.color = isOpen ? '#28a745' : '#dc3545';
}

function renderWatchlist() {
    const container = document.getElementById('stocksList');
    container.innerHTML = '';
    
    watchlist.forEach(symbol => {
        const stock = stockData[symbol];
        if(!stock) return;
        
        const change = (Math.random() * 10 - 3).toFixed(2);
        const changePercent = (Math.random() * 5 - 1.5).toFixed(2);
        const isPositive = change >= 0;
        
        const item = document.createElement('div');
        item.className = 'stock-item';
        item.innerHTML = `
            <div class="stock-info">
                <h4>${symbol}</h4>
                <p>${stock.name}</p>
            </div>
            <div class="stock-price">
                <div class="price">$${stock.price.toFixed(2)}</div>
                <span class="change ${isPositive ? 'up' : 'down'}">
                    ${isPositive ? '▲' : '▼'} ${Math.abs(changePercent)}%
                </span>
            </div>
            <button class="remove-btn" onclick="removeStock('${symbol}')">✕</button>
        `;
        container.appendChild(item);
    });
}

function addStock() {
    const input = document.getElementById('stockSymbol');
    const symbol = input.value.toUpperCase().trim();
    
    if(!symbol) return;
    
    if(!stockData[symbol]) {
        alert('Stock symbol not found. Try: AAPL, GOOGL, MSFT, AMZN, TSLA, META, NVDA, JPM, V, WMT');
        return;
    }
    
    if(watchlist.includes(symbol)) {
        alert('Stock already in watchlist');
        return;
    }
    
    watchlist.push(symbol);
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    input.value = '';
    renderWatchlist();
    updateStats();
}

function removeStock(symbol) {
    watchlist = watchlist.filter(s => s !== symbol);
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    renderWatchlist();
    updateStats();
}

function loadNews() {
    const news = [
        { title: 'Tech Stocks Rally on Strong Earnings', content: 'Major technology companies reported better-than-expected quarterly results...', time: '2 hours ago' },
        { title: 'Federal Reserve Holds Interest Rates Steady', content: 'The Fed announced it will maintain current interest rate levels...', time: '4 hours ago' },
        { title: 'Oil Prices Surge Amid Supply Concerns', content: 'Crude oil prices jumped 3% following reports of production cuts...', time: '6 hours ago' },
        { title: 'Electric Vehicle Sales Hit Record High', content: 'EV manufacturers reported record-breaking sales figures for Q4...', time: '8 hours ago' }
    ];
    
    const container = document.getElementById('newsFeed');
    container.innerHTML = '';
    
    news.forEach(item => {
        const newsItem = document.createElement('div');
        newsItem.className = 'news-item';
        newsItem.innerHTML = `
            <h4>${item.title}</h4>
            <p>${item.content}</p>
            <div class="news-meta">${item.time}</div>
        `;
        container.appendChild(newsItem);
    });
}

function searchStocks() {
    const query = document.getElementById('searchStock').value.toLowerCase();
    const items = document.querySelectorAll('.stock-item');
    
    items.forEach(item => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(query) ? 'flex' : 'none';
    });
}

function refreshData() {
    mainChart.data.datasets[0].data = generateRandomData(currentPeriod);
    mainChart.update();
    renderWatchlist();
    updateStats();
}

document.getElementById('addStockBtn').addEventListener('click', addStock);
document.getElementById('stockSymbol').addEventListener('keypress', (e) => {
    if(e.key === 'Enter') addStock();
});
document.getElementById('searchStock').addEventListener('input', searchStocks);
document.getElementById('refreshBtn').addEventListener('click', refreshData);

document.querySelectorAll('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentPeriod = btn.dataset.period;
        mainChart.data.labels = generateTimeLabels(currentPeriod);
        mainChart.data.datasets[0].data = generateRandomData(currentPeriod);
        mainChart.update();
    });
});

if(watchlist.length === 0) {
    watchlist = ['AAPL', 'GOOGL', 'MSFT'];
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
}

initCharts();
renderWatchlist();
updateStats();
loadNews();
setInterval(refreshData, 30000);
