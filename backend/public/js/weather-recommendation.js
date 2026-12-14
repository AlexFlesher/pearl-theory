const weatherButton = document.getElementById("weather-button");
const localWeatherButton = document.getElementById("local-weather-button");
const recommendation = document.getElementById("recommendation");

function getWeatherCondition(code) {
    if (code >= 2 && code <= 3) {
        return "cloudy";
    }

    if (code >= 45 && code <= 48) {
        return "foggy";
    }

    if ((code >= 51 && code <= 67) ||
        (code >= 80 && code <= 82) ||
        (code >= 95 && code <= 99)) {
        return "rainy";
    }

    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
        return "snowy";
    }

    return "clear";
}

function getRecommendedDrink(temperature, condition, isDay) {
    if (condition === "rainy") {
        if (temperature >= 75) {
            return "Passion Fruit Green Tea";
        }
        return "Honey Pearl Milk Tea";
    }

    if (condition === "snowy") {
        return "Brown Sugar Milk Tea";
    }

    if (condition === "cloudy" && temperature >= 75) {
        return "Mango Green Tea";
    }

    if (temperature >= 90) {
        if (isDay) {
            return "Mango Ice Blended";
        }
        return "Strawberry Ice Blended";
    }

    if (temperature >= 75) {
        if (isDay) {
            return "Peach Green Tea";
        }
        return "Lychee Green Tea";
    }

    if (temperature >= 60) {
        if (isDay) {
            return "Classic Green Tea";
        }
        return "Oolong Milk Tea";
    }

    if (temperature >= 45) {
        if (isDay) {
            return "Coffee Milk Tea";
        }
        return "Taro Pearl Milk Tea";
    }

    if (isDay) {
        return "Hokkaido Pearl Milk Tea";
    }

    return "Brown Sugar Milk Tea";
}

async function showWeather(lat, lon) {
    weatherButton.disabled = true;
    localWeatherButton.disabled = true;
    recommendation.textContent = "Checking the weather...";

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}` +
            `&longitude=${lon}&current=temperature_2m,weather_code,is_day` +
            "&temperature_unit=fahrenheit";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather request failed.");
        }

        const data = await response.json();
        const current = data.current;

        if (!current || !Number.isFinite(current.temperature_2m) ||
            !Number.isFinite(current.weather_code)) {
            throw new Error("Weather information is missing.");
        }

        const temperature = current.temperature_2m;
        const isDay = current.is_day === 1;
        const condition = getWeatherCondition(current.weather_code);
        const drink = getRecommendedDrink(temperature, condition, isDay);

        let time = "nighttime";
        if (isDay) {
            time = "daytime";
        }

        const weatherText =
            `It's ${Math.round(temperature)}°F and ${condition} outside during the ${time}!`;

        const drinkButtons = document.querySelectorAll(".drink-card");

        for (const button of drinkButtons) {
            if (button.dataset.name === drink) {
                recommendation.textContent = `${weatherText} We recommend:`;

                const drinkName = document.createElement("strong");
                drinkName.className = "recommended-drink";
                drinkName.textContent = drink;

                recommendation.appendChild(drinkName);
                playWeatherSound();
                return;
            }
        }

        recommendation.textContent =
            `${weatherText} The usual recommendation is unavailable today.`;
    } catch (error) {
        recommendation.textContent = "Weather unavailable. Please try again.";
        console.error(error);
    } finally {
        weatherButton.disabled = false;
        localWeatherButton.disabled = false;
    }
}

function offerLocalWeather() {
    weatherButton.disabled = false;
    localWeatherButton.disabled = false;
    localWeatherButton.hidden = false;
    recommendation.textContent =
        "Your location is unavailable. You can use College Station weather.";
}

weatherButton.addEventListener("click", function () {
    if (!navigator.geolocation) {
        offerLocalWeather();
        return;
    }

    weatherButton.disabled = true;
    localWeatherButton.disabled = true;
    recommendation.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(function (position) {
        showWeather(position.coords.latitude, position.coords.longitude);
    }, offerLocalWeather, { timeout: 10000 });
});

localWeatherButton.addEventListener("click", function () {
    showWeather(30.6280, -96.3344);
});