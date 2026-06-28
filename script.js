const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const weatherContent = document.getElementById('weather-content');
const errorMessage = document.getElementById('error-message');
const loader = document.getElementById('loader');
const initMessage = document.getElementById('init-message');

// Data Elements
const tempElement = document.getElementById('temp');
const descElement = document.getElementById('desc');
const locationElement = document.getElementById('location');
const dateElement = document.getElementById('date');
const weatherIconElement = document.getElementById('weather-icon');
const humidityElement = document.getElementById('humidity');
const windElement = document.getElementById('wind');
const feelsLikeElement = document.getElementById('feels-like');
const pressureElement = document.getElementById('pressure');
const tempHighElement = document.getElementById('temp-high');
const tempLowElement = document.getElementById('temp-low');
const mainCard = document.getElementById('main-card');

// Dynamic Themes (Soft Pastel polite color mapping)
const weatherThemes = {
    0: { desc: 'CLEAR SKY', icon: 'ph-sun', bg: '#fef3c7', textLight: false }, // Soft warm yellow
    1: { desc: 'MAINLY CLEAR', icon: 'ph-cloud-sun', bg: '#fef3c7', textLight: false },
    2: { desc: 'PARTLY CLOUDY', icon: 'ph-cloud', bg: '#ecfccb', textLight: false }, // Soft moss green
    3: { desc: 'OVERCAST', icon: 'ph-clouds', bg: '#f3f4f6', textLight: false }, // Soft cool gray
    45: { desc: 'FOG', icon: 'ph-cloud-fog', bg: '#f3f4f6', textLight: false },
    48: { desc: 'RIME FOG', icon: 'ph-cloud-fog', bg: '#f3f4f6', textLight: false },
    51: { desc: 'LIGHT DRIZZLE', icon: 'ph-cloud-rain', bg: '#e0f2fe', textLight: false }, // Soft sky blue
    53: { desc: 'MODERATE DRIZZLE', icon: 'ph-cloud-rain', bg: '#dbeafe', textLight: false },
    55: { desc: 'DENSE DRIZZLE', icon: 'ph-cloud-rain', bg: '#bfdbfe', textLight: false },
    61: { desc: 'SLIGHT RAIN', icon: 'ph-cloud-rain', bg: '#bfdbfe', textLight: false },
    63: { desc: 'MODERATE RAIN', icon: 'ph-drop', bg: '#bacee5', textLight: false },
    65: { desc: 'HEAVY RAIN', icon: 'ph-drop', bg: '#a9c2db', textLight: false },
    71: { desc: 'SLIGHT SNOW', icon: 'ph-snowflake', bg: '#f1f5f9', textLight: false }, // Crisp cool white
    73: { desc: 'MODERATE SNOW', icon: 'ph-snowflake', bg: '#e2e8f0', textLight: false },
    75: { desc: 'HEAVY SNOW', icon: 'ph-snowflake', bg: '#cbd5e1', textLight: false },
    95: { desc: 'THUNDERSTORM', icon: 'ph-cloud-lightning', bg: '#e9d5ff', textLight: false }, // Soft lavender
    96: { desc: 'THUNDERSTORM HAIL', icon: 'ph-cloud-lightning', bg: '#d8b4fe', textLight: false },
    99: { desc: 'HEAVY THUNDERSTORM', icon: 'ph-cloud-lightning', bg: '#c084fc', textLight: false },
};

function getTheme(code) {
    return weatherThemes[code] || { 
        desc: 'UNKNOWN', 
        icon: 'ph-moon', 
        bg: '#f8fafc',
        textLight: false
    };
}

function formatDate() {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
}

async function fetchWeather(city) {
    if (!city.trim()) return;

    try {
        // UI states
        weatherContent.classList.add('hidden');
        errorMessage.classList.add('hidden');
        initMessage.classList.add('hidden');
        loader.classList.remove('hidden');

        // Geocoding request
        const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoRes = await fetch(geocodeUrl);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('CITY NOT FOUND');
        }

        const location = geoData.results[0];
        
        // Weather request
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json();
        
        // Artificial delay for feel
        await new Promise(resolve => setTimeout(resolve, 800));
        
        updateUI(weatherData, location);

    } catch (error) {
        showError(error.message);
    } finally {
        loader.classList.add('hidden');
    }
}

function updateUI(weatherData, locationInfo) {
    const current = weatherData.current;
    const daily = weatherData.daily;
    const theme = getTheme(current.weather_code);
    
    // Core data
    tempElement.textContent = Math.round(current.temperature_2m);
    descElement.textContent = theme.desc;
    locationElement.textContent = `${locationInfo.name}`.toUpperCase();
    dateElement.textContent = formatDate();
    
    // Extended data (thick)
    humidityElement.textContent = `${current.relative_humidity_2m}%`;
    windElement.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    feelsLikeElement.textContent = `${Math.round(current.apparent_temperature)}°`;
    pressureElement.textContent = `${Math.round(current.surface_pressure)} hPa`;
    
    tempHighElement.textContent = `${Math.round(daily.temperature_2m_max[0])}°`;
    tempLowElement.textContent = `${Math.round(daily.temperature_2m_min[0])}°`;

    // Visuals
    weatherIconElement.className = `ph ${theme.icon} weather-icon`;
    mainCard.style.backgroundColor = theme.bg;
    
    // Switch dark/light text on main card based on bg
    if (theme.textLight) {
         mainCard.style.color = '#fff';
         mainCard.classList.add('dark-theme');
    } else {
         mainCard.style.color = 'var(--text)';
         mainCard.classList.remove('dark-theme');
    }
    
    // Show content
    weatherContent.classList.remove('hidden');
    searchInput.value = '';
}

function showError(msg) {
    errorMessage.classList.remove('hidden');
}

// Event Listeners
searchBtn.addEventListener('click', () => fetchWeather(searchInput.value));

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchWeather(searchInput.value);
});
