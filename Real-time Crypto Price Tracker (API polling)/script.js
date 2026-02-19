const API_URL = 'https://api.coingecko.com/api/v3';
let currentCurrency = 'usd';
let allCryptos = [];
let watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

const elements = {
    cryptoContainer: document.getElementById('cryptoContainer'),
    watchlistContainer: document.getElementById('watchlistContainer'),
    searchInput: document.getElementById('searchInput'),
    currencySelect: document.getElementById('currency'),
    refreshBtn: document.getElementById('refreshBtn'),
    loading: document.getElementById('loading'),
    totalMarketCap: document.getElementById('totalMarketCap'),
    totalVolume: document.getElementById('totalVolume'),
    btcDominance: document.getElementById('btcDominance')
};

async function fetchCryptoData() {
    showLoading(true);
    try {
        const [cryptoResponse, globalResponse] = await Promise.all([
            fetch(`${API_URL}/coins/markets?vs_currency=${currentCurrency}&order=market_cap_desc&per_page=50&sparkline=false&price_change_percentage=24h`),
            fetch(`${API_URL}/global`)
        ]);

        allCryptos = await cryptoResponse.json();
        const globalData = await globalResponse.json();

        updateGlobalStats(globalData.data);
        displayCryptos(allCryptos);
        updateWatchlist();
    } catch (error) {
        console.error('Error fetching data:', error);
        elements.cryptoContainer.innerHTML = '<p style="color: white;">Failed to load data. Please try again.</p>';
    } finally {
        showLoading(false);
    }
}

function updateGlobalStats(data) {
    const marketCap = data.total_market_cap[currentCurrency];
    const volume = data.total_volume[currentCurrency];
    const btcDom = data.market_cap_percentage.btc;

    elements.totalMarketCap.textContent = formatCurrency(marketCap);
    elements.totalVolume.textContent = formatCurrency(volume);
    elements.btcDominance.textContent = `${btcDom.toFixed(2)}%`;
}

function displayCryptos(cryptos) {
    elements.cryptoContainer.innerHTML = cryptos.map(crypto => createCryptoCard(crypto)).join('');
}

function createCryptoCard(crypto) {
    const priceChange = crypto.price_change_percentage_24h || 0;
    const isPositive = priceChange >= 0;
    const isInWatchlist = watchlist.includes(crypto.id);

    return `
        <div class="crypto-card">
            <button class="watchlist-btn" onclick="toggleWatchlist('${crypto.id}')" title="${isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}">
                ${isInWatchlist ? '⭐' : '☆'}
            </button>
            <div class="crypto-header">
                <img src="${crypto.image}" alt="${crypto.name}" class="crypto-icon">
                <div class="crypto-info">
                    <h3>${crypto.name}</h3>
                    <span class="crypto-symbol">${crypto.symbol}</span>
                </div>
            </div>
            <div class="crypto-price">${formatCurrency(crypto.current_price)}</div>
            <div class="crypto-change ${isPositive ? 'positive' : 'negative'}">
                ${isPositive ? '▲' : '▼'} ${Math.abs(priceChange).toFixed(2)}%
            </div>
            <div class="crypto-details">
                <div>Market Cap: ${formatCurrency(crypto.market_cap)}</div>
                <div>Volume: ${formatCurrency(crypto.total_volume)}</div>
                <div>High: ${formatCurrency(crypto.high_24h)}</div>
                <div>Low: ${formatCurrency(crypto.low_24h)}</div>
            </div>
        </div>
    `;
}

function updateWatchlist() {
    const watchlistCryptos = allCryptos.filter(crypto => watchlist.includes(crypto.id));
    
    if (watchlistCryptos.length === 0) {
        elements.watchlistContainer.innerHTML = '<div class="empty-watchlist">No cryptocurrencies in watchlist. Click ☆ to add.</div>';
    } else {
        elements.watchlistContainer.innerHTML = watchlistCryptos.map(crypto => createCryptoCard(crypto)).join('');
    }
}

function toggleWatchlist(cryptoId) {
    const index = watchlist.indexOf(cryptoId);
    if (index > -1) {
        watchlist.splice(index, 1);
    } else {
        watchlist.push(cryptoId);
    }
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    displayCryptos(allCryptos);
    updateWatchlist();
}

function formatCurrency(value) {
    const symbols = { usd: '$', eur: '€', gbp: '£' };
    const symbol = symbols[currentCurrency] || '$';
    
    if (value >= 1e12) return `${symbol}${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `${symbol}${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `${symbol}${(value / 1e6).toFixed(2)}M`;
    if (value >= 1000) return `${symbol}${(value / 1000).toFixed(2)}K`;
    return `${symbol}${value.toFixed(2)}`;
}

function showLoading(show) {
    elements.loading.classList.toggle('active', show);
}

elements.searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = allCryptos.filter(crypto => 
        crypto.name.toLowerCase().includes(query) || 
        crypto.symbol.toLowerCase().includes(query)
    );
    displayCryptos(filtered);
});

elements.currencySelect.addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    fetchCryptoData();
});

elements.refreshBtn.addEventListener('click', fetchCryptoData);

fetchCryptoData();
setInterval(fetchCryptoData, 60000);
