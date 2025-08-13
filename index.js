class WeatherApp {
    constructor() {
        this.apiKey = '0c42f8d4650d2a43c0ef6e2690baab7a'; // OpenWeatherMap API key
        this.init();
    }

    init() {
        this.searchBtn = document.getElementById('searchBtn');
        this.locationBtn = document.getElementById('locationBtn');
        this.cityInput = document.getElementById('cityInput');
        this.weatherContent = document.getElementById('weatherContent');
        this.bgAnimation = document.getElementById('bgAnimation');

        this.bindEvents();
        this.loadDefaultWeather();
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.searchWeather());
        this.locationBtn.addEventListener('click', () => this.getCurrentLocation());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchWeather();
        });
    }

    async loadDefaultWeather() {
        // Load weather for a default city (Lusaka) on page load
        await this.getWeatherData('Lusaka');
    }

    async searchWeather() {
        const city = this.cityInput.value.trim();
        if (!city) return;

        await this.getWeatherData(city);
    }

    getCurrentLocation() {
        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by this browser.');
            return;
        }

        this.showLoading();
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                await this.getWeatherByCoords(latitude, longitude);
            },
            (error) => {
                this.showError('Unable to retrieve your location.');
            }
        );
    }

    async getWeatherData(city) {
        this.showLoading();
        
        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${this.apiKey}&units=metric`
            );
            
            if (!response.ok) {
                throw new Error('City not found');
            }
            
            const data = await response.json();
            this.displayWeather(data);
        } catch (error) {
            this.showError(error.message === 'City not found' ? 'City not found. Please check the spelling.' : 'Weather data not available. Please try again.');
        }
    }

    async getWeatherByCoords(lat, lon) {
        this.showLoading();
        
        try {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`
            );
            
            if (!response.ok) {
                throw new Error('Location not found');
            }
            
            const data = await response.json();
            this.displayWeather(data);
        } catch (error) {
            this.showError('Weather data not available for your location. Please try again.');
        }
    }

    getWeatherIcon(condition) {
        const icons = {
            'clear': '☀️',
            'sunny': '☀️',
            'clouds': '☁️',
            'cloudy': '☁️',
            'rain': '🌧️',
            'rainy': '🌧️',
            'drizzle': '🌦️',
            'thunderstorm': '⛈️',
            'snow': '❄️',
            'snowy': '❄️',
            'mist': '🌫️',
            'fog': '🌫️'
        };
        
        return icons[condition] || '🌤️';
    }

    getIconClass(condition) {
        if (condition.includes('clear') || condition.includes('sunny')) {
            return 'sun-icon';
        } else if (condition.includes('cloud')) {
            return 'cloud-icon';
        } else if (condition.includes('rain') || condition.includes('drizzle')) {
            return 'rain-icon';
        }
        return '';
    }

    displayWeather(data) {
        const { name, main, weather, wind } = data;
        const condition = weather[0].main.toLowerCase();
        
        this.updateBackground(condition);
        this.createBackgroundAnimation(condition);
        
        const iconClass = this.getIconClass(condition);
        
        this.weatherContent.innerHTML = `
            <div class="weather-info">
                <div class="city-name">${name}</div>
                <div class="weather-icon ${iconClass}">${this.getWeatherIcon(condition)}</div>
                <div class="temperature">${Math.round(main.temp)}°C</div>
                <div class="weather-description">${weather[0].description}</div>
                
                <div class="weather-details">
                    <div class="detail-item">
                        <div class="detail-label">Humidity</div>
                        <div class="detail-value">${main.humidity}%</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Wind Speed</div>
                        <div class="detail-value">${wind.speed} m/s</div>
                    </div>
                </div>
            </div>
        `;
    }

    updateBackground(condition) {
        document.body.className = '';
        
        const hour = new Date().getHours();
        const isNight = hour < 6 || hour > 20;
        
        if (condition.includes('clear') && isNight) {
            document.body.classList.add('clear-night');
        } else if (condition.includes('thunder')) {
            document.body.classList.add('thunderstorm');
        } else if (condition.includes('rain') || condition.includes('drizzle')) {
            document.body.classList.add('rainy');
        } else if (condition.includes('snow')) {
            document.body.classList.add('snowy');
        } else if (condition.includes('cloud')) {
            document.body.classList.add('cloudy');
        } else if (condition.includes('clear') || condition.includes('sunny')) {
            document.body.classList.add('sunny');
        }
    }

    createBackgroundAnimation(condition) {
        this.bgAnimation.innerHTML = '';
        
        if (condition.includes('rain') || condition.includes('drizzle')) {
            this.createRainAnimation();
        } else if (condition.includes('snow')) {
            this.createSnowAnimation();
        }
    }

    createRainAnimation() {
        for (let i = 0; i < 50; i++) {
            const drop = document.createElement('div');
            drop.classList.add('rain-drop');
            drop.style.left = Math.random() * 100 + '%';
            drop.style.animationDelay = Math.random() * 2 + 's';
            drop.style.animationDuration = (Math.random() * 0.5 + 0.5) + 's';
            this.bgAnimation.appendChild(drop);
        }
    }

    createSnowAnimation() {
        for (let i = 0; i < 30; i++) {
            const flake = document.createElement('div');
            flake.classList.add('snow-flake');
            flake.innerHTML = '❄';
            flake.style.left = Math.random() * 100 + '%';
            flake.style.animationDelay = Math.random() * 3 + 's';
            flake.style.animationDuration = (Math.random() * 2 + 2) + 's';
            this.bgAnimation.appendChild(flake);
        }
    }

    showLoading() {
        this.weatherContent.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <div>Loading weather data...</div>
            </div>
        `;
    }

    showError(message) {
        this.weatherContent.innerHTML = `
            <div class="error">
                <div>❌ ${message}</div>
            </div>
        `;
    }
}

// Initialize the weather app
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});