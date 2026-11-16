
const weatherButton = document.getElementById("weather-button");
const recommendation = document.getElementById("recommendation");

if (weatherButton && recommendation) {
    weatherButton.addEventListener("click", function () {
        if (!navigator.geolocation) {
            recommendation.textContent = "Location is not supported by this browser.";
            return;
        }

        weatherButton.disabled = true;
        recommendation.textContent = "Checking the weather...";

        navigator.geolocation.getCurrentPosition(async function (position) {
            try {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit`;

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Weather request failed");
                }

                const data = await response.json();
                const temperature = data.current.temperature_2m;
                const code = data.current.weather_code;
                const isDay = data.current.is_day === 1;

                if (typeof temperature !== "number" || typeof code !== "number") {
                    throw new Error("Weather information is missing");
                }

                let drink = "";
                let condition = "clear";

                // Determine weather conditions
                if (code >= 2 && code <= 3) {
                    condition = "cloudy";
                } else if (code >= 45 && code <= 48) {
                    condition = "foggy";
                } else if (
                    (code >= 51 && code <= 67) ||
                    (code >= 80 && code <= 82) ||
                    (code >= 95 && code <= 99)
                ) {
                    condition = "rainy";
                } else if (
                    (code >= 71 && code <= 77) ||
                    (code >= 85 && code <= 86)
                ) {
                    condition = "snowy";
                }

                // Recommend based on temperature and day/night
                if (temperature >= 90) {
                    if (isDay) {
                        drink = "Mango Ice Blended";
                    } else {
                        drink = "Strawberry Ice Blended";
                    }
                } else if (temperature >= 75) {
                    if (isDay) {
                        drink = "Peach Green Tea";
                    } else {
                        drink = "Lychee Green Tea";
                    }
                } else if (temperature >= 60) {
                    if (isDay) {
                        drink = "Classic Green Tea";
                    } else {
                        drink = "Oolong Milk Tea";
                    }
                } else if (temperature >= 45) {
                    if (isDay) {
                        drink = "Coffee Milk Tea";
                    } else {
                        drink = "Taro Pearl Milk Tea";
                    }
                } else {
                    if (isDay) {
                        drink = "Hokkaido Pearl Milk Tea";
                    } else {
                        drink = "Brown Sugar Milk Tea";
                    }
                }

                // Adjust recommendation for weather conditions
                if (condition === "rainy") {
                    if (temperature >= 75) {
                        drink = "Passion Fruit Green Tea";
                    } else {
                        drink = "Honey Pearl Milk Tea";
                    }
                } else if (condition === "snowy") {
                    drink = "Brown Sugar Milk Tea";
                } else if (condition === "cloudy" && temperature >= 75) {
                    drink = "Mango Green Tea";
                }

                // Determine season (Northern Hemisphere)
                const month = new Date().getMonth() + 1;
                let season = "winter";

                if (month >= 3 && month <= 5) {
                    season = "spring";
                } else if (month >= 6 && month <= 8) {
                    season = "summer";
                } else if (month >= 9 && month <= 11) {
                    season = "fall";
                }

                let time = "daytime";

                if (!isDay) {
                    time = "nighttime";
                }

                recommendation.textContent =
                    `It's ${Math.round(temperature)}°F and ${condition} outside during the ${time}! We recommend our ${drink}!`;

            } catch (error) {
                recommendation.textContent = "Weather unavailable. Please try again later.";
                console.error(error);
            } finally {
                weatherButton.disabled = false;
            }
        }, function () {
            recommendation.textContent = "Location unavailable or permission denied.";
            weatherButton.disabled = false;
        }, { timeout: 10000 });
    });
}