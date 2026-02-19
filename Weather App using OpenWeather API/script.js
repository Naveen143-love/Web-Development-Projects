const API_KEY = 'YOUR_API_KEY_HERE';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

let isCelsius = true;
let currentWeatherData = null;

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const currentLocationBtn = document.getElementById('currentLocationBtn');
const themeBtn = document.getElementById('themeBtn');
const unitBtn = document.getElementById('unitBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherDisplay = document.getElementById('weatherDisplay');
const recentSearches = document.getElementById('recentSearches');
const searchList = document.getElementById('searchList');

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});

currentLocationBtn.addEventListener('click', getCurrentLocation);
themeBtn.addEventListener('click', toggleTheme);
unitBtn.addEventListener('click', toggleUnit);

function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                getWeatherByCoords(latitude, longitude);
            },
            () => {
                hideLoading();
                showError('Unable to get your location. Please enable location services.');
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
}

async function getWeatherByCoords(lat, lon) {
    hideError();
    hideWeatherDisplay();
    
    try {
        const response = await fetch(`${API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error('Unable to fetch weather data');
        }
        
        const data = await response.json();
        currentWeatherData = data;
        displayWeatherData(data);
        saveRecentSearch(data.name);
    } catch (err) {
        showError('Unable to fetch weather data. Please try again.');
    } finally {
        hideLoading();
    }
}

async function getWeatherData(city) {
    showLoading();
    hideError();
    hideWeatherDisplay();
    
    try {
        const response = await fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        currentWeatherData = data;
        displayWeatherData(data);
        saveRecentSearch(city);
        cityInput.value = '';
    } catch (err) {
        showError('City not found. Please enter a valid city name.');
    } finally {
        hideLoading();
    }
}

function displayWeatherData(data) {
    document.getElementById('cityName').textContent = data.name;
    document.getElementById('country').textContent = data.sys.country;
    document.getElementById('dateTime').textContent = new Date().toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const iconCode = data.weather[0].icon;
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    document.getElementById('weatherIcon').alt = data.weather[0].description;
    
    updateTemperature(data);
    
    document.getElementById('condition').textContent = data.weather[0].description;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${data.wind.speed} m/s`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    
    document.getElementById('sunrise').textContent = new Date(data.sys.sunrise * 1000).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('sunset').textContent = new Date(data.sys.sunset * 1000).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    updateBackground(data.weather[0].main);
    showWeatherDisplay();
    loadRecentSearches();
}

function updateTemperature(data) {
    const temp = isCelsius ? data.main.temp : (data.main.temp * 9/5) + 32;
    const feelsLike = isCelsius ? data.main.feels_like : (data.main.feels_like * 9/5) + 32;
    const unit = isCelsius ? '°C' : '°F';
    
    document.getElementById('temp').textContent = `${Math.round(temp)}${unit}`;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(feelsLike)}${unit}`;
}

function toggleUnit() {
    isCelsius = !isCelsius;
    unitBtn.textContent = isCelsius ? '°C' : '°F';
    unitBtn.classList.toggle('active');
    
    if (currentWeatherData) {
        updateTemperature(currentWeatherData);
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    themeBtn.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

function updateBackground(weather) {
    const body = document.body;
    body.className = body.className.replace(/weather-\w+/g, '');
    
    const weatherClass = weather.toLowerCase();
    body.classList.add(`weather-${weatherClass}`);
}

function saveRecentSearch(city) {
    let searches = JSON.parse(localStorage.getItem('recentSearches')) || [];
    searches = searches.filter(s => s.toLowerCase() !== city.toLowerCase());
    searches.unshift(city);
    searches = searches.slice(0, 5);
    localStorage.setItem('recentSearches', JSON.stringify(searches));
}

function loadRecentSearches() {
    const searches = JSON.parse(localStorage.getItem('recentSearches')) || [];
    
    if (searches.length > 0) {
        searchList.innerHTML = searches.map(city => 
            `<button class="recent-item" onclick="getWeatherData('${city}')">${city}</button>`
        ).join('');
        recentSearches.classList.remove('hidden');
    }
}

function showLoading() {
    loading.classList.remove('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
    setTimeout(() => hideError(), 5000);
}

function hideError() {
    error.classList.add('hidden');
}

function showWeatherDisplay() {
    weatherDisplay.classList.remove('hidden');
}

function hideWeatherDisplay() {
    weatherDisplay.classList.add('hidden');
}

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeBtn.textContent = '☀️';
}

loadRecentSearches();
