// Weather-based drink suggestion used by /customer and /menu.
const weatherButton = document.getElementById("weather-button");
const recommendation = document.getElementById("recommendation");

if (weatherButton && recommendation) {
    weatherButton.addEventListener("click", () => {
        if (!navigator.geolocation) {
            recommendation.textContent = "Location is not supported by this browser.";
            return;
        }

        weatherButton.disabled = true;
        recommendation.textContent = "Checking the weather...";

        navigator.geolocation.getCurrentPosition(async (position) => {
            try {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&temperature_unit=fahrenheit`;
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Weather request failed");
                }

                const data = await response.json();
                const temperature = data.current?.temperature_2m;
                
                if (typeof temperature !== "number") {
                    throw new Error("Temperature is missing");
                }

                const drink = temperature >= 75 ? "Fruit Tea" : "Milk Tea";
                recommendation.textContent = `It's ${Math.round(temperature)}°F outside! Try our ${drink}!`;
            } catch (error) {
                recommendation.textContent = "Weather unavailable. Please try again later.";
                console.error(error);
            } finally {
                weatherButton.disabled = false;
            }
        }, () => {
            recommendation.textContent = "Location unavailable or permission denied.";
            weatherButton.disabled = false;
        }, { timeout: 10000 });
    });
}