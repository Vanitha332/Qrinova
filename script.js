
/* ==========================================
   QRINOVA - WEDDING LOCATION EXPERIENCE
   GPS Arrival Detection
   ========================================== */

// ==========================================
// NAVIGATION BUTTON
// ==========================================

const mapBtn = document.getElementById("mapBtn");

// ==========================================
// WEDDING DESTINATION
// ==========================================

const venue =
    "8MGX+4V3 VTU PG Studies MCA, MBA and MTech, Sathgalli, Rammanahalli, Karnataka 570029";

const venueLat = 12.325804;
const venueLng = 76.699837;

// ==========================================
// ARRIVAL SETTINGS
// ==========================================

const arrivalDistance = 100; // metres
const maximumAccuracy = 100; // metres

// Only one valid GPS confirmation is required
const requiredConfirmations = 1;

// ==========================================
// TRACKING VARIABLES
// ==========================================

let arrived = false;
let watchId = null;
let arrivalConfirmations = 0;

// ==========================================
// GET PAGE ELEMENTS
// ==========================================

const welcome = document.getElementById("welcomeSection");
const thankYou = document.getElementById("thankYouSection");

const welcomeVideo = document.getElementById("welcomeVideo");
const thankYouVideo = document.getElementById("thankYouVideo");

// ==========================================
// RESET EXPERIENCE
// ==========================================

function resetExperience() {

    arrived = false;
    arrivalConfirmations = 0;

    if (welcome) {
        welcome.style.display = "block";
    }

    if (thankYou) {
        thankYou.style.display = "none";
    }

    if (welcomeVideo) {
        welcomeVideo.pause();
        welcomeVideo.currentTime = 0;
    }

    if (thankYouVideo) {
        thankYouVideo.pause();
        thankYouVideo.currentTime = 0;
    }

    console.log("QRInnova experience reset.");
}

resetExperience();

// ==========================================
// STOP GPS TRACKING
// ==========================================

function stopLocationTracking() {

    if (watchId !== null && navigator.geolocation) {

        navigator.geolocation.clearWatch(watchId);

        watchId = null;

        console.log("GPS tracking stopped.");
    }
}

// ==========================================
// SHOW THANK-YOU SECTION
// ==========================================

function showThankYouSection() {

    if (arrived) return;

    if (!welcome || !thankYou) {
        console.error("Welcome or Thank You section is missing.");
        return;
    }

    arrived = true;

    // Stop GPS tracking
    stopLocationTracking();

    // Hide Welcome section and stop its video
    welcome.style.display = "none";

    if (welcomeVideo) {
        welcomeVideo.pause();
        welcomeVideo.currentTime = 0;
    }

    // Show Thank You section
    thankYou.style.display = "flex";

    // Start Thank You video
    if (thankYouVideo) {
        thankYouVideo.currentTime = 0;

        thankYouVideo.play().catch(error => {
            console.warn("Thank You video autoplay was blocked:", error);
        });
    }

    console.log("Arrival confirmed. Thank You section displayed.");
}

// ==========================================
// CALCULATE DISTANCE BETWEEN TWO LOCATIONS
// ==========================================

function calculateDistance(lat1, lon1, lat2, lon2) {

    const R = 6371000;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    return R * 2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );
}

// ==========================================
// PROCESS GPS LOCATION
// ==========================================

function processLocation(position) {

    if (arrived) return;

    if (!position || !position.coords) {

        console.error("Invalid GPS position received.");
        return;
    }

    const guestLat = position.coords.latitude;
    const guestLng = position.coords.longitude;
    const accuracy = position.coords.accuracy;

    // ======================================
    // VALIDATE GPS COORDINATES
    // ======================================

    if (
        !Number.isFinite(guestLat) ||
        !Number.isFinite(guestLng) ||
        guestLat < -90 ||
        guestLat > 90 ||
        guestLng < -180 ||
        guestLng > 180
    ) {

        console.warn("Invalid GPS coordinates rejected.");
        return;
    }

    // ======================================
    // CHECK GPS ACCURACY
    // ======================================

    console.log(
        "GPS accuracy:",
        Math.round(accuracy),
        "metres"
    );

    if (
        !Number.isFinite(accuracy) ||
        accuracy <= 0 ||
        accuracy > maximumAccuracy
    ) {

        arrivalConfirmations = 0;

        console.warn(
            "GPS rejected. Waiting for a more accurate location."
        );

        return;
    }

    // ======================================
    // CALCULATE DISTANCE FROM VENUE
    // ======================================

    const distance = calculateDistance(
        guestLat,
        guestLng,
        venueLat,
        venueLng
    );

    console.log(
        "Distance from venue:",
        Math.round(distance),
        "metres"
    );

    // ======================================
    // CONSERVATIVE ARRIVAL CHECK
    // ======================================

    const estimatedDistanceWithAccuracy =
        distance + accuracy;

    console.log(
        "Distance including GPS uncertainty:",
        Math.round(estimatedDistanceWithAccuracy),
        "metres"
    );

    // ======================================
    // CHECK ARRIVAL
    // ======================================

    if (estimatedDistanceWithAccuracy <= arrivalDistance) {

        arrivalConfirmations++;

        console.log(
            "Arrival confirmation:",
            arrivalConfirmations,
            "/",
            requiredConfirmations
        );

        if (
            arrivalConfirmations >= requiredConfirmations
        ) {

            showThankYouSection();
        }

    } else {

        arrivalConfirmations = 0;

        console.log(
            "Arrival not confirmed. Guest is outside the verified 100-metre zone."
        );
    }
}

// ==========================================
// HANDLE GPS ERRORS
// ==========================================

function handleLocationError(error) {

    console.error(
        "GPS error:",
        error.code,
        error.message
    );

    arrivalConfirmations = 0;

    // Permission denied
    if (error.code === 1) {

        console.error(
            "Location permission denied. Enable location permission for your browser."
        );

        if (watchId !== null) {

            navigator.geolocation.clearWatch(watchId);

            watchId = null;
        }
    }

    // Location unavailable
    else if (error.code === 2) {

        console.error(
            "Location unavailable. Waiting for GPS."
        );
    }

    // Timeout
    else if (error.code === 3) {

        console.error(
            "GPS timeout. Waiting for another location reading."
        );
    }

    else {

        console.error(
            "Unknown location error."
        );
    }
}

// ==========================================
// START GPS TRACKING
// ==========================================

function startLocationTracking() {

    if (arrived) return;

    // Prevent duplicate GPS watchers
    if (watchId !== null) return;

    if (!navigator.geolocation) {

        console.error(
            "Geolocation is not supported by this browser."
        );

        return;
    }

    console.log(
        "Starting QRInnova GPS tracking..."
    );

    watchId = navigator.geolocation.watchPosition(

        function(position) {

            processLocation(position);
        },

        function(error) {

            handleLocationError(error);
        },

        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 30000
        }
    );

    console.log(
        "QRInnova GPS watcher active."
    );
}

// ==========================================
// RESTART GPS TRACKING
// ==========================================

function refreshLocation() {

    if (arrived) return;

    arrivalConfirmations = 0;

    stopLocationTracking();

    startLocationTracking();
}

// ==========================================
// OPEN GOOGLE MAPS
// ==========================================

if (mapBtn) {

    mapBtn.addEventListener("click", function() {

        const mapUrl =
            "https://www.google.com/maps/dir/?api=1&destination=" +
            encodeURIComponent(venue);

        console.log("Opening Google Maps navigation.");

        window.location.href = mapUrl;
    });
}

// ==========================================
// INITIAL GPS START
// ==========================================

startLocationTracking();

// ==========================================
// WHEN GUEST LEAVES / RETURNS
// ==========================================

document.addEventListener(
    "visibilitychange",
    function() {

        if (document.visibilityState === "hidden") {

            stopLocationTracking();

        } else {

            refreshLocation();
        }
    }
);

// ==========================================
// WHEN BROWSER RESTORES PAGE
// ==========================================

window.addEventListener(
    "pageshow",
    function() {

        refreshLocation();
    }
);

// ==========================================
// WHEN GUEST LEAVES THE PAGE
// ==========================================

window.addEventListener(
    "pagehide",
    function() {

        stopLocationTracking();
    }
);
