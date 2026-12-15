// ==========================================
// COMMON GROUND
// Community Asset & Youth Mapping
// ==========================================

let resources = [];
let selectedCentre = "";
let centreCoordinates = null;
let selectedRadius = 5;

// MAP SETUP
const liveMap = L.map("liveMap").setView([12.9716, 77.5946], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(liveMap);

let resourceMarkers = L.layerGroup().addTo(liveMap);
let centreMarker = null;


// DISTANCE CALCULATION
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;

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


// RESOURCE CATEGORY
function getCategory(tags) {
    if (tags.amenity === "library") return "Library";

    if (["school", "college", "university"].includes(tags.amenity)) {
        return "Education";
    }

    if (["hospital", "clinic", "doctors", "pharmacy"].includes(tags.amenity)) {
        return "Health";
    }

    if (["park", "sports_centre", "pitch"].includes(tags.leisure)) {
        return "Recreation";
    }

    if (
        tags.amenity === "community_centre" ||
        tags.social_facility === "youth_centre"
    ) {
        return "Youth Centre";
    }

    return "Other";
}


// SAFE HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// FIND LOCATION
async function setCentre() {
    const place = document.getElementById("centre").value.trim();

    if (!place) {
        alert("Please enter a location.");
        return;
    }

    selectedRadius = Number(document.getElementById("radius").value);

    const status = document.getElementById("mapStatus");
    const button = document.getElementById("setCentreBtn");

    status.textContent = "Finding your location...";
    button.disabled = true;

    try {
        const url =
            "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
            encodeURIComponent(place);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location service error: " + response.status);
        }

        const data = await response.json();

        if (!data.length) {
            throw new Error("Location not found.");
        }

        const lat = Number(data[0].lat);
        const lon = Number(data[0].lon);

        selectedCentre = place;
        centreCoordinates = { lat, lon };

        document.getElementById("centreResult").textContent =
            "Selected Centre: " + place +
            " | Radius: " + selectedRadius + " km";

        await findNearby(lat, lon);

    } catch (error) {
        console.error("Location error:", error);
        status.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}


// FIND NEARBY RESOURCES
async function findNearby(lat, lon) {
    const status = document.getElementById("mapStatus");

    status.textContent = "Searching for nearby resources...";

    resourceMarkers.clearLayers();

    if (centreMarker) {
        liveMap.removeLayer(centreMarker);
    }

    resources = [];
    showResources();

    liveMap.setView([lat, lon], 13);

    centreMarker = L.marker([lat, lon])
        .addTo(liveMap)
        .bindPopup("Your Selected Centre")
        .openPopup();

    const radius = selectedRadius * 1000;

    const query = `
    [out:json][timeout:40];
    (
        nwr(around:${radius},${lat},${lon})
        [amenity~"school|college|university|hospital|clinic|doctors|pharmacy|library|community_centre"];

        nwr(around:${radius},${lat},${lon})
        [leisure~"park|sports_centre|pitch"];

        nwr(around:${radius},${lat},${lon})
        [social_facility=youth_centre];
    );
    out center tags;
    `;

    // Try two public Overpass endpoints.
    const servers = [
        "https://ovp.dresel.systems/api-as/interpreter",
        "https://overpass-api.de/api/interpreter"
    ];

    let data = null;
    let lastError = null;

    for (const server of servers) {
        try {
            const response = await fetch(server, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: "data=" + encodeURIComponent(query)
            });

            if (!response.ok) {
                throw new Error("Server returned " + response.status);
            }

            data = await response.json();
            break;

        } catch (error) {
            console.error("Overpass server failed:", server, error);
            lastError = error;
        }
    }

    if (!data) {
        status.textContent =
            "Resource service unavailable. Please try again later.";
        console.error("All resource servers failed:", lastError);
        return;
    }

    try {
        data.elements.forEach(place => {
            const tags = place.tags || {};

            const placeLat = place.lat ?? place.center?.lat;
            const placeLon = place.lon ?? place.center?.lon;

            if (placeLat == null || placeLon == null) return;

            const distance = calculateDistance(
                lat, lon, placeLat, placeLon
            );

            resources.push({
                name: tags.name || "Unnamed Resource",
                category: getCategory(tags),
                location:
                    tags["addr:suburb"] ||
                    tags["addr:city"] ||
                    tags["addr:street"] ||
                    "Address not available",
                description:
                    tags.description ||
                    "Community facility listed on OpenStreetMap.",
                distance,
                lat: placeLat,
                lon: placeLon,
                type: tags.amenity || tags.leisure || "Community resource"
            });
        });

        resources.forEach((resource, index) => {
            const marker = L.marker([resource.lat, resource.lon]);

            marker.bindPopup(`
                <strong>${escapeHTML(resource.name)}</strong><br>
                ${escapeHTML(resource.category)}<br>
                ${resource.distance.toFixed(2)} km away
            `);

            marker.on("click", () => viewDetails(index));

            resourceMarkers.addLayer(marker);
        });

        showResources();

        status.textContent =
            resources.length +
            " mapped resources found within " +
            selectedRadius +
            " km. Map data may be incomplete.";

    } catch (error) {
        console.error("Resource processing error:", error);
        status.textContent = "Unable to process resource data.";
    }
}


// SEARCH AND FILTER
function showResources() {
    const search = document.getElementById("search").value.toLowerCase();
    const category = document.getElementById("category").value;

    const results = resources.filter(resource => {
        const matchesSearch =
            resource.name.toLowerCase().includes(search) ||
            resource.location.toLowerCase().includes(search) ||
            resource.category.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || resource.category === category;

        return matchesSearch && matchesCategory;
    });

    const output = document.getElementById("results");

    document.getElementById("resultCount").textContent =
        results.length + " resources found";

    if (results.length === 0) {
        output.innerHTML = "<p>No matching resources found.</p>";
        return;
    }

    output.innerHTML = results.map(resource => {
        const index = resources.indexOf(resource);

        return `
            <div class="resource">
                <h3>${escapeHTML(resource.name)}</h3>
                <p>Category: ${escapeHTML(resource.category)}</p>
                <p>Location: ${escapeHTML(resource.location)}</p>
                <p>Distance: ${resource.distance.toFixed(2)} km</p>
                <button onclick="viewDetails(${index})">
                    View Details
                </button>
            </div>
        `;
    }).join("");
}


// VIEW RESOURCE DETAILS
function viewDetails(index) {
    const resource = resources[index];

    if (!resource) return;

    const details = document.getElementById("details");

    details.innerHTML = `
        <h2>📋 Resource Details</h2>
        <h3>${escapeHTML(resource.name)}</h3>
        <p><strong>Category:</strong> ${escapeHTML(resource.category)}</p>
        <p><strong>Location:</strong> ${escapeHTML(resource.location)}</p>
        <p><strong>Description:</strong> ${escapeHTML(resource.description)}</p>
        <p><strong>Distance:</strong> ${resource.distance.toFixed(2)} km</p>
        <p><strong>Data Source:</strong> OpenStreetMap</p>
    `;

    details.scrollIntoView({ behavior: "smooth" });
}


// USE CURRENT LOCATION
function useMyLocation() {
    if (!navigator.geolocation) {
        alert("Location is not supported by this browser.");
        return;
    }

    const status = document.getElementById("mapStatus");
    status.textContent = "Getting your current location...";

    navigator.geolocation.getCurrentPosition(
        async position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            selectedCentre = "My Current Location";
            centreCoordinates = { lat, lon };

            selectedRadius = Number(
                document.getElementById("radius").value
            );

            document.getElementById("centre").value =
                "My Current Location";

            document.getElementById("centreResult").textContent =
                "Current Location | Radius: " + selectedRadius + " km";

            await findNearby(lat, lon);
        },

        error => {
            console.error("Geolocation error:", error);
            status.textContent =
                "Location permission denied or unavailable.";
        },

        {
            enableHighAccuracy: false,
            timeout: 15000
        }
    );
}


// CLEAR SEARCH FILTERS
function clearFilters() {
    document.getElementById("search").value = "";
    document.getElementById("category").value = "All";
    showResources();
}


// CHANGE SEARCH RADIUS
document.getElementById("radius").addEventListener("change", async function () {
    selectedRadius = Number(this.value);

    if (centreCoordinates) {
        document.getElementById("centreResult").textContent =
            "Centre: " + selectedCentre +
            " | Radius: " + selectedRadius + " km";

        await findNearby(
            centreCoordinates.lat,
            centreCoordinates.lon
        );
    }
});


// INITIAL DISPLAY
showResources();