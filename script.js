const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");
const message = document.getElementById("message");

const cityName = document.getElementById("city-name");
const description = document.getElementById("description");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");

// Convert weather codes into readable descriptions
function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Heavy Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Heavy Rain Showers",
        95: "Thunderstorm"
    };

    return weatherCodes[code] || "Weather information unavailable";
}

// Find the city's location
async function getCityCoordinates(city) {
    const url = "https://geocoding-api.open-meteo.com/v1/search?name="
        + encodeURIComponent(city)
        + "&count=1&language=en&format=json";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city information.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const cityResult = data.results.find(
    result => result.feature_code.startsWith("PPL")
) || data.results[0];

return cityResult;
}

// Get current weather information
async function getWeather(latitude, longitude) {
    const url = "https://api.open-meteo.com/v1/forecast?latitude="
        + latitude
        + "&longitude="
        + longitude
        + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}

// Search and display weather
async function searchWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

     message.innerHTML = '<span class="loader"></span> Loading weather data...';
    searchBtn.disabled = true;

    try {
        const location = await getCityCoordinates(city);

        const weatherData = await getWeather(
            location.latitude,
            location.longitude
        );

        const current = weatherData.current;

        cityName.textContent = location.name + ", " + location.country;
        description.textContent =
            getWeatherDescription(current.weather_code);
            const weatherIcons = {
    0: "☀️",
    1: "🌤️",
    2: "⛅",
    3: "☁️",
    45: "🌫️",
    48: "🌫️",
    51: "🌦️",
    53: "🌦️",
    55: "🌧️",
    61: "🌧️",
    63: "🌧️",
    65: "🌧️",
    71: "❄️",
    73: "❄️",
    75: "❄️",
    80: "🌦️",
    81: "🌧️",
    82: "🌧️",
    95: "⛈️"
};

const iconElement = document.getElementById("weather-icon");

if (iconElement) {
    iconElement.textContent =
        weatherIcons[current.weather_code] || "🌡️";
}

        temperature.textContent = current.temperature_2m + " °C";
        humidity.textContent = current.relative_humidity_2m + " %";
        windSpeed.textContent = current.wind_speed_10m + " km/h";

        message.textContent = "";

    } catch (error) {
        message.textContent = "Network error.Please check your internet connection and try again.";
        console.error("Weather error:", error);

    } finally {
        searchBtn.disabled = false;
    }
}
// Get weather using the user's current location
locationBtn.addEventListener("click", function() {
    if (!navigator.geolocation) {
        message.textContent = "Geolocation is not supported by your browser.";
        return;
    }
    message.innerHTML = '<span class="loader"></span> Getting your location...';
    locationBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        async function(position) {
            try {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const weatherData = await getWeather(latitude, longitude);
                const current = weatherData.current;

                cityName.textContent = "Your Current Location";
                description.textContent =
                    getWeatherDescription(current.weather_code);

                const weatherIcons = {
                    0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
                    45: "🌫️", 48: "🌫️", 51: "🌦️",
                    53: "🌦️", 55: "🌧️", 61: "🌧️",
                    63: "🌧️", 65: "🌧️", 71: "❄️",
                    73: "❄️", 75: "❄️", 80: "🌦️",
                    81: "🌧️", 82: "🌧️", 95: "⛈️"
                };

                document.getElementById("weather-icon").textContent =
                    weatherIcons[current.weather_code] || "🌡️";

                temperature.textContent = current.temperature_2m + " °C";
                humidity.textContent = current.relative_humidity_2m + " %";
                windSpeed.textContent = current.wind_speed_10m + " km/h";

                message.textContent = "";

            } catch (error) {
                message.textContent = "Unable to fetch weather data.";
                console.error(error);
            } finally {
                locationBtn.disabled = false;
            }
        },
        function(error) {
            message.textContent =
                "Location access was denied or unavailable.";
            locationBtn.disabled = false;
        }
    );
});
// Search button click event
searchBtn.addEventListener("click", searchWeather);

// Search when Enter key is pressed
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});