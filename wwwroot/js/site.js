/* ==========================================
   khangdz - Weather Dashboard Logic
   ========================================== */

const API_KEY = "d6bd7e887cd449f0b7614414262905";
const BASE_URL = "https://api.weatherapi.com/v1/forecast.json";

// --- State Management ---
let searchHistory = [];
let lastQuery = "Hanoi";

// --- WMO/WeatherAPI Condition to CSS Theme Mapping ---
function getThemeClass(code, isDay) {
    if (isDay === 0) {
        // Night clear or minor clouds
        if (code === 1000 || code === 1003) {
            return "theme-night";
        }
    }
    
    // Sunny/Clear
    if (code === 1000) {
        return "theme-sunny";
    }
    
    // Cloudy/Overcast/Fog/Mist
    if ([1003, 1006, 1009, 1030, 1135, 1147].includes(code)) {
        return "theme-cloudy";
    }
    
    // Rainy/Drizzle
    if ([1063, 1072, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(code)) {
        return "theme-rainy";
    }
    
    // Stormy/Thunderstorms
    if ([1087, 1273, 1276, 1279, 1282].includes(code)) {
        return "theme-stormy";
    }
    
    // Snowy/Sleet/Freezing
    if ([1066, 1069, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264, 1273, 1276].includes(code)) {
        return "theme-snowy";
    }
    
    return "theme-default";
}

// --- Vietnamese Day Names Translator ---
function translateDayName(dateString) {
    const date = new Date(dateString);
    const dayIndex = date.getDay();
    const days = [
        "Chủ Nhật",
        "Thứ Hai",
        "Thứ Ba",
        "Thứ Tư",
        "Thứ Năm",
        "Thứ Sáu",
        "Thứ Bảy"
    ];
    return days[dayIndex];
}

// --- DOM elements ---
let elCitySearchInput, elBtnSearch, elBtnToggleCoord, elBtnGeo, elCoordBox;
let elLatInput, elLonInput, elBtnSearchCoords, elWeatherAlert, elAlertMessage;
let elWeatherLoading, elWeatherDetails, elLocName, elLocCoords, elCurrentTemp;
let elWeatherDesc, elFeelsLikeTemp, elUvIndexLabel, elWeatherIcon;
let elHumidityVal, elWindVal, elCloudVal, elVisibilityVal, elForecastGrid;
let elHistoryList, elEmptyHistoryMsg, elBtnClearHistory, elWeatherTimeLabel;

document.addEventListener("DOMContentLoaded", () => {
    // Cache DOM Elements
    elCitySearchInput = document.getElementById("citySearchInput");
    elBtnSearch = document.getElementById("btnSearch");
    elBtnToggleCoord = document.getElementById("btnToggleCoord");
    elBtnGeo = document.getElementById("btnGeo");
    elCoordBox = document.getElementById("coordBox");
    elLatInput = document.getElementById("latInput");
    elLonInput = document.getElementById("lonInput");
    elBtnSearchCoords = document.getElementById("btnSearchCoords");
    elWeatherAlert = document.getElementById("weatherAlert");
    elAlertMessage = document.getElementById("alertMessage");
    elWeatherLoading = document.getElementById("weatherLoading");
    elWeatherDetails = document.getElementById("weatherDetails");
    elLocName = document.getElementById("locName");
    elLocCoords = document.getElementById("locCoords");
    elCurrentTemp = document.getElementById("currentTemp");
    elWeatherDesc = document.getElementById("weatherDesc");
    elFeelsLikeTemp = document.getElementById("feelsLikeTemp");
    elUvIndexLabel = document.getElementById("uvIndexLabel");
    elWeatherIcon = document.getElementById("weatherIcon");
    elHumidityVal = document.getElementById("humidityVal");
    elWindVal = document.getElementById("windVal");
    elCloudVal = document.getElementById("cloudVal");
    elVisibilityVal = document.getElementById("visibilityVal");
    elForecastGrid = document.getElementById("forecastGrid");
    elHistoryList = document.getElementById("historyList");
    elEmptyHistoryMsg = document.getElementById("emptyHistoryMsg");
    elBtnClearHistory = document.getElementById("btnClearHistory");
    elWeatherTimeLabel = document.getElementById("weatherTimeLabel");

    // Load history and last query from Local Storage
    loadStateFromStorage();
    
    // Setup Event Listeners
    elBtnSearch.addEventListener("click", performTextSearch);
    elCitySearchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            performTextSearch();
        }
    });

    elBtnToggleCoord.addEventListener("click", () => {
        elCoordBox.classList.toggle("show");
    });

    elBtnSearchCoords.addEventListener("click", performCoordinateSearch);

    elBtnGeo.addEventListener("click", getUserLocation);

    elBtnClearHistory.addEventListener("click", clearAllHistory);

    // Dynamic Binding for Quick Search City Tags
    document.querySelectorAll(".city-tag").forEach(tag => {
        tag.addEventListener("click", (e) => {
            const city = tag.getAttribute("data-city");
            if (city) {
                fetchWeather(city);
            }
        });
    });

    // Initial weather fetch on startup
    fetchWeather(lastQuery);
});

// --- Search Handlers ---
function performTextSearch() {
    const query = elCitySearchInput.value.trim();
    if (!query) {
        showError("Vui lòng nhập tên thành phố!");
        return;
    }
    fetchWeather(query);
}

function performCoordinateSearch() {
    const lat = elLatInput.value.trim();
    const lon = elLonInput.value.trim();
    
    if (!lat || !lon) {
        showError("Vui lòng nhập đầy đủ vĩ độ và kinh độ!");
        return;
    }
    
    const latVal = parseFloat(lat);
    const lonVal = parseFloat(lon);
    
    if (isNaN(latVal) || latVal < -90 || latVal > 90) {
        showError("Vĩ độ không hợp lệ! (Phải nằm trong khoảng từ -90 đến 90)");
        return;
    }
    
    if (isNaN(lonVal) || lonVal < -180 || lonVal > 180) {
        showError("Kinh độ không hợp lệ! (Phải nằm trong khoảng từ -180 đến 180)");
        return;
    }

    const query = `${latVal},${lonVal}`;
    fetchWeather(query);
}

// --- Browser Geolocation API ---
function getUserLocation() {
    if (!navigator.geolocation) {
        showError("Trình duyệt của bạn không hỗ trợ định vị vị trí!");
        return;
    }

    // Show dynamic checking state
    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const query = `${position.coords.latitude},${position.coords.longitude}`;
            fetchWeather(query);
            // Pre-fill coordinate inputs just as visual help
            elLatInput.value = position.coords.latitude.toFixed(4);
            elLonInput.value = position.coords.longitude.toFixed(4);
            if (!elCoordBox.classList.contains("show")) {
                elCoordBox.classList.add("show");
            }
        },
        (error) => {
            hideLoading();
            let msg = "Lỗi định vị vị trí của bạn!";
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    msg = "Vui lòng cấp quyền truy cập vị trí cho trình duyệt để sử dụng tính năng này.";
                    break;
                case error.POSITION_UNAVAILABLE:
                    msg = "Không xác định được vị trí của thiết bị.";
                    break;
                case error.TIMEOUT:
                    msg = "Yêu cầu lấy vị trí hết thời gian chờ.";
                    break;
            }
            showError(msg);
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

// --- Core API Calling Logic ---
function fetchWeather(query) {
    showLoading();
    hideAlert();
    
    const url = `${BASE_URL}?key=${API_KEY}&q=${encodeURIComponent(query)}&days=5&aqi=no&alerts=no&lang=vi`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Không thể kết nối đến dịch vụ thời tiết hoặc địa điểm không tồn tại.");
            }
            return response.json();
        })
        .then(data => {
            updateUI(data);
            saveLastQuery(query);
            addToHistory(data, query);
            hideLoading();
        })
        .catch(err => {
            console.error(err);
            hideLoading();
            showError("Không tìm thấy địa điểm yêu cầu hoặc sự cố mạng. Vui lòng thử lại!");
        });
}

// --- UI Updating logic ---
function updateUI(data) {
    const loc = data.location;
    const current = data.current;
    
    // Update body theme class based on active weather state
    const themeClass = getThemeClass(current.condition.code, current.is_day);
    document.body.className = `weather-app-body ${themeClass}`;

    // Main Info fields
    elLocName.innerText = `${loc.name}, ${loc.country}`;
    elLocCoords.innerHTML = `<i class="bi bi-geo-alt-fill text-danger"></i> Tọa độ: ${loc.lat.toFixed(2)}, ${loc.lon.toFixed(2)} &bull; Múi giờ: ${loc.tz_id}`;
    
    // Format last updated time
    if (current.last_updated) {
        const timePart = current.last_updated.split(" ")[1] || "";
        elWeatherTimeLabel.innerHTML = `<i class="bi bi-clock-fill"></i> Cập nhật lúc ${timePart}`;
    }

    elCurrentTemp.innerHTML = `${Math.round(current.temp_c)}<span class="temp-unit">&deg;C</span>`;
    elWeatherDesc.innerText = current.condition.text;
    elFeelsLikeTemp.innerHTML = `Cảm giác thực tế: <strong>${Math.round(current.feelslike_c)}&deg;C</strong>`;
    
    // UV index text translation helper
    let uvText = "Thấp";
    if (current.uv >= 3 && current.uv < 6) uvText = "Trung bình";
    else if (current.uv >= 6 && current.uv < 8) uvText = "Cao";
    else if (current.uv >= 8 && current.uv < 11) uvText = "Rất cao";
    else if (current.uv >= 11) uvText = "Cực kỳ nguy hiểm";
    
    elUvIndexLabel.innerHTML = `<i class="bi bi-brightness-high-fill text-warning"></i> Chỉ số UV: <strong>${current.uv} (${uvText})</strong>`;
    
    // Weather condition icon check
    let iconUrl = current.condition.icon;
    if (iconUrl.startsWith("//")) {
        iconUrl = "https:" + iconUrl;
    }
    elWeatherIcon.src = iconUrl;
    elWeatherIcon.alt = current.condition.text;

    // Detail parameters
    elHumidityVal.innerText = `${current.humidity}%`;
    elWindVal.innerText = `${Math.round(current.wind_kph)} km/h`;
    elCloudVal.innerText = `${current.cloud}%`;
    
    const visibilityText = current.vis_km >= 10 ? "Tốt (>10 km)" : `${current.vis_km} km`;
    elVisibilityVal.innerText = visibilityText;

    // Forecast Days injection
    elForecastGrid.innerHTML = "";
    const forecastDays = data.forecast.forecastday;

    forecastDays.forEach(dayData => {
        const dateStr = dayData.date;
        const dayName = translateDayName(dateStr);
        
        // Formulate readable date
        const parts = dateStr.split("-");
        const formattedDate = `${parts[2]}/${parts[1]}`;

        let fIcon = dayData.day.condition.icon;
        if (fIcon.startsWith("//")) {
            fIcon = "https:" + fIcon;
        }

        const maxTemp = Math.round(dayData.day.maxtemp_c);
        const minTemp = Math.round(dayData.day.mintemp_c);
        const condText = dayData.day.condition.text;

        const colDiv = document.createElement("div");
        colDiv.className = "col-md-2.4 col-sm-6 col-12"; // custom dynamic column styling spacing
        colDiv.style.flex = "1 0 18%";
        colDiv.style.minWidth = "125px";

        colDiv.innerHTML = `
            <div class="glass-card forecast-card">
                <span class="forecast-day">${dayName}</span>
                <span class="forecast-date">${formattedDate}</span>
                <img src="${fIcon}" alt="${condText}" class="forecast-icon" />
                <div class="forecast-temp">
                    <span class="text-white">${maxTemp}&deg;</span>
                    <span class="forecast-temp-min">${minTemp}&deg;</span>
                </div>
                <span class="forecast-desc" title="${condText}">${condText}</span>
            </div>
        `;
        
        elForecastGrid.appendChild(colDiv);
    });
}

// --- Loading skeleton toggling ---
function showLoading() {
    elWeatherLoading.classList.remove("d-none");
    elWeatherDetails.classList.add("d-none");
}

function hideLoading() {
    elWeatherLoading.classList.add("d-none");
    elWeatherDetails.classList.remove("d-none");
}

// --- Alert management ---
function showError(message) {
    elAlertMessage.innerText = message;
    elWeatherAlert.classList.remove("d-none");
    window.scrollTo({ top: elWeatherAlert.offsetTop - 100, behavior: "smooth" });
}

function hideAlert() {
    elWeatherAlert.classList.add("d-none");
}

// --- Local Storage & Search History ---
function saveLastQuery(query) {
    lastQuery = query;
    localStorage.setItem("skycast_last_query", query);
}

function loadStateFromStorage() {
    // Load last searched query
    const savedQuery = localStorage.getItem("skycast_last_query");
    if (savedQuery) {
        lastQuery = savedQuery;
    }

    // Load History Array
    const savedHistory = localStorage.getItem("skycast_history");
    if (savedHistory) {
        try {
            searchHistory = JSON.parse(savedHistory);
        } catch (e) {
            searchHistory = [];
        }
    }
    
    renderHistory();
}

function addToHistory(data, query) {
    const loc = data.location;
    const current = data.current;
    
    // Standardize query text to prevent duplicates
    let historyQuery = query;
    
    // If query is coordinates, simplify
    if (query.includes(",")) {
        historyQuery = `${loc.lat.toFixed(2)},${loc.lon.toFixed(2)}`;
    } else {
        // Standardize name
        historyQuery = loc.name;
    }

    // Filter out existing duplicates from history array
    searchHistory = searchHistory.filter(item => {
        return item.query.toLowerCase() !== historyQuery.toLowerCase() && 
               item.name.toLowerCase() !== loc.name.toLowerCase();
    });

    let iconUrl = current.condition.icon;
    if (iconUrl.startsWith("//")) {
        iconUrl = "https:" + iconUrl;
    }

    // Add new search record to front of array
    searchHistory.unshift({
        name: `${loc.name}, ${loc.country}`,
        query: historyQuery,
        temp: Math.round(current.temp_c),
        icon: iconUrl,
        desc: current.condition.text
    });

    // Restrict size of search history
    if (searchHistory.length > 5) {
        searchHistory.pop();
    }

    // Write to Local Storage and render
    localStorage.setItem("skycast_history", JSON.stringify(searchHistory));
    renderHistory();
}

function renderHistory() {
    elHistoryList.innerHTML = "";
    
    if (searchHistory.length === 0) {
        elEmptyHistoryMsg.classList.remove("d-none");
        elBtnClearHistory.classList.add("d-none");
        return;
    }
    
    elEmptyHistoryMsg.classList.add("d-none");
    elBtnClearHistory.classList.remove("d-none");

    searchHistory.forEach((item, index) => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "history-item";
        
        // Item detail block click goes to re-search
        itemDiv.innerHTML = `
            <div class="history-city-details" style="flex: 1;">
                <span class="history-city-name text-white">${item.name}</span>
                <span class="history-city-coords text-white-50">${item.desc}</span>
            </div>
            <div class="d-flex align-items-center gap-3">
                <img src="${item.icon}" alt="${item.desc}" style="width: 38px; height: 38px;" />
                <span class="history-city-temp text-white">${item.temp}&deg;C</span>
                <button class="btn-remove-history" data-index="${index}" title="Xóa lịch sử này">
                    <i class="bi bi-trash3"></i>
                </button>
            </div>
        `;

        // Click on the details block triggers search
        itemDiv.addEventListener("click", (e) => {
            // Avoid triggering search if clicking trash icon
            if (e.target.closest(".btn-remove-history")) {
                return;
            }
            fetchWeather(item.query);
        });

        // Click on trash icon removes it from storage
        const trashBtn = itemDiv.querySelector(".btn-remove-history");
        trashBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            removeHistoryItem(index);
        });

        elHistoryList.appendChild(itemDiv);
    });
}

function removeHistoryItem(index) {
    searchHistory.splice(index, 1);
    localStorage.setItem("skycast_history", JSON.stringify(searchHistory));
    renderHistory();
}

function clearAllHistory() {
    searchHistory = [];
    localStorage.removeItem("skycast_history");
    renderHistory();
}

// Global alert closer
window.hideAlert = hideAlert;
