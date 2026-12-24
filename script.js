// ==========================================
// COMMON GROUND
// Community Asset & Youth Mapping
// (Prototype version: uses SIMULATED resource records)
// ==========================================

let resources = [];
let selectedCentre = "";
let centreCoordinates = null;
let selectedRadius = 5;

// MAP SETUP (OpenStreetMap is used only as the background map tiles)
const liveMap = L.map("liveMap").setView([12.9716, 77.5946], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(liveMap);

let resourceMarkers = L.layerGroup().addTo(liveMap);
let centreMarker = null;


// ==========================================
// SIMULATED RESOURCE RECORDS
// Positions are offsets (km) from the selected centre,
// so the simulated records appear around ANY centre.
// dN = km north (+) / south (-), dE = km east (+) / west (-)
// ==========================================
const SIMULATED_RESOURCES = [
    { id: "SIM-001", name: "Simulated City Health Clinic",        category: "Health",       type: "clinic",           dN: 0.6,  dE: 0.8,  location: "Simulated Ward 1" },
    { id: "SIM-002", name: "Simulated Community Hospital",        category: "Health",       type: "hospital",         dN: -1.8, dE: 1.2,  location: "Simulated Ward 2" },
    { id: "SIM-003", name: "Simulated Family Pharmacy",           category: "Health",       type: "pharmacy",         dN: 2.4,  dE: -1.1, location: "Simulated Ward 3" },
    { id: "SIM-004", name: "Simulated Wellness Doctors Centre",   category: "Health",       type: "doctors",          dN: -3.5, dE: -2.2, location: "Simulated Ward 4" },
    { id: "SIM-005", name: "Simulated Public Library",            category: "Library",      type: "library",          dN: 1.1,  dE: -0.9, location: "Simulated Ward 1" },
    { id: "SIM-006", name: "Simulated Reading Room",              category: "Library",      type: "library",          dN: -2.7, dE: 3.1,  location: "Simulated Ward 5" },
    { id: "SIM-007", name: "Simulated Government School",         category: "Education",    type: "school",           dN: 0.3,  dE: -1.6, location: "Simulated Ward 2" },
    { id: "SIM-008", name: "Simulated Junior College",            category: "Education",    type: "college",          dN: 3.2,  dE: 2.0,  location: "Simulated Ward 6" },
    { id: "SIM-009", name: "Simulated Skills University",         category: "Education",    type: "university",       dN: -4.1, dE: 1.9,  location: "Simulated Ward 7" },
    { id: "SIM-010", name: "Simulated Primary School",            category: "Education",    type: "school",           dN: 1.9,  dE: 3.4,  location: "Simulated Ward 3" },
    { id: "SIM-011", name: "Simulated Central Park",              category: "Recreation",   type: "park",             dN: -0.9, dE: -0.7, location: "Simulated Ward 1" },
    { id: "SIM-012", name: "Simulated Sports Centre",             category: "Recreation",   type: "sports_centre",    dN: 2.8,  dE: -3.0, location: "Simulated Ward 4" },
    { id: "SIM-013", name: "Simulated Football Pitch",            category: "Recreation",   type: "pitch",            dN: -3.0, dE: 4.0,  location: "Simulated Ward 8" },
    { id: "SIM-014", name: "Simulated Lakeside Park",             category: "Recreation",   type: "park",             dN: 4.3,  dE: 0.5,  location: "Simulated Ward 6" },
    { id: "SIM-015", name: "Simulated Youth Centre",              category: "Youth Centre", type: "youth_centre",     dN: 0.2,  dE: 2.1,  location: "Simulated Ward 2" },
    { id: "SIM-016", name: "Simulated Community Centre",          category: "Youth Centre", type: "community_centre", dN: -1.4, dE: -2.5, location: "Simulated Ward 3" },
    { id: "SIM-017", name: "Simulated Youth Skills Hub",          category: "Youth Centre", type: "youth_centre",     dN: 3.9,  dE: -3.6, location: "Simulated Ward 7" },
    { id: "SIM-018", name: "Simulated Neighbourhood Hall",        category: "Youth Centre", type: "community_centre", dN: -4.4, dE: -0.8, location: "Simulated Ward 8" },
    { id: "SIM-019", name: "Simulated Eye & Dental Clinic",       category: "Health",       type: "clinic",           dN: 5.6,  dE: 2.7,  location: "Simulated Ward 9" },
    { id: "SIM-020", name: "Simulated Open Library Corner",       category: "Library",      type: "library",          dN: -6.2, dE: -3.3, location: "Simulated Ward 9" },
    { id: "SIM-021", name: "Simulated District Hospital",         category: "Health",       type: "hospital",         dN: 7.0,  dE: -4.5, location: "Simulated Ward 10" },
    { id: "SIM-022", name: "Simulated Regional Sports Complex",   category: "Recreation",   type: "sports_centre",    dN: -7.5, dE: 5.0,  location: "Simulated Ward 10" },
    // Opportunity records (life skills, vocational training, employment)
    { id: "SIM-023", name: "Simulated Life Skills Workshop",      category: "Life Skills",         type: "workshop",   dN: 1.3,  dE: -0.4, location: "Simulated Ward 1" },
    { id: "SIM-024", name: "Simulated Youth Life Skills Circle",  category: "Life Skills",         type: "workshop",   dN: -2.0, dE: 2.6,  location: "Simulated Ward 5" },
    { id: "SIM-025", name: "Simulated Skills Training Institute", category: "Vocational Training", type: "training",   dN: 2.2,  dE: 1.5,  location: "Simulated Ward 6" },
    { id: "SIM-026", name: "Simulated Trades Training Centre",    category: "Vocational Training", type: "training",   dN: -1.1, dE: -3.2, location: "Simulated Ward 3" },
    { id: "SIM-027", name: "Simulated Job Placement Office",      category: "Employment",          type: "employment", dN: 0.9,  dE: 3.0,  location: "Simulated Ward 2" },
    { id: "SIM-028", name: "Simulated Community Jobs Hub",        category: "Employment",          type: "employment", dN: -3.8, dE: 2.5,  location: "Simulated Ward 7" },
    { id: "SIM-029", name: "Simulated Vocational Academy",        category: "Vocational Training", type: "training",   dN: 6.0,  dE: -1.0, location: "Simulated Ward 9" }
];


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
        let lat;
        let lon;

        try {
            // Geocoding is only used to place the centre on the map.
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

            lat = Number(data[0].lat);
            lon = Number(data[0].lon);

        } catch (geoError) {
            console.error("Location error:", geoError);

            // Prototype fallback so testing still works if the service fails.
            if (place.toLowerCase().includes("bengaluru") ||
                place.toLowerCase().includes("bangalore")) {
                lat = 12.9716;
                lon = 77.5946;
            } else {
                throw geoError;
            }
        }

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


// FIND NEARBY RESOURCES (simulated records)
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

    const kmPerDegLat = 111.32;
    const kmPerDegLon = 111.32 * Math.cos(lat * Math.PI / 180);

    SIMULATED_RESOURCES.forEach(record => {
        const placeLat = lat + record.dN / kmPerDegLat;
        const placeLon = lon + record.dE / kmPerDegLon;

        const distance = calculateDistance(lat, lon, placeLat, placeLon);

        if (distance > selectedRadius) return;

        resources.push({
            id: record.id,
            name: record.name,
            category: record.category,
            location: record.location,
            description:
                "Simulated record created for prototype testing. " +
                "Not a real facility.",
            distance,
            lat: placeLat,
            lon: placeLon,
            type: record.type,
            label: "Simulated"
        });
    });

    resources.sort((a, b) => a.distance - b.distance);

    resources.forEach((resource, index) => {
        const marker = L.marker([resource.lat, resource.lon]);

        marker.bindPopup(`
            <strong>${escapeHTML(resource.name)}</strong><br>
            ${escapeHTML(resource.category)} (${escapeHTML(resource.label)})<br>
            ${resource.distance.toFixed(2)} km away
        `);

        marker.on("click", () => viewDetails(index));

        resourceMarkers.addLayer(marker);
    });

    showResources();

    status.textContent =
        resources.length +
        " simulated resources found within " +
        selectedRadius +
        " km. These are simulated records for prototype testing.";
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
        if (resources.length > 0 && category !== "All") {
            output.innerHTML =
                "<p><strong>No record found</strong> for " + escapeHTML(category) +
                " in this search area.</p>" +
                "<p class=\"small-text\">This only means the sample records have none here. " +
                "It does not mean none exists.</p>";
        } else {
            output.innerHTML = "<p>No matching resources found.</p>";
        }
        return;
    }

    output.innerHTML = results.map(resource => {
        const index = resources.indexOf(resource);

        return `
            <div class="resource">
                <h3>${escapeHTML(resource.name)}</h3>
                <p><strong>${escapeHTML(resource.label)}</strong> record (${escapeHTML(resource.id)})</p>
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
        <p><strong>Label:</strong> ${escapeHTML(resource.label)} (${escapeHTML(resource.id)})</p>
        <p><strong>Category:</strong> ${escapeHTML(resource.category)}</p>
        <p><strong>Location:</strong> ${escapeHTML(resource.location)}</p>
        <p><strong>Description:</strong> ${escapeHTML(resource.description)}</p>
        <p><strong>Distance:</strong> ${resource.distance.toFixed(2)} km</p>
        <p><strong>Data Source:</strong> Simulated team prototype records</p>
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



// ==========================================
// REACH GAPS VIEW
// Uses the simulated records only. "No record found" means the
// sample data has nothing there, NOT that no programme exists.
// ==========================================
const OPPORTUNITY_TYPES = [
    "Education",
    "Life Skills",
    "Vocational Training",
    "Internship",
    "Employment"
];

function getSampleWards() {
    const names = [...new Set(SIMULATED_RESOURCES.map(r => r.location))];
    return names.sort((a, b) => parseInt(a.replace(/\D/g, "")) - parseInt(b.replace(/\D/g, "")));
}

function showGaps() {
    const type = document.getElementById("gapType").value;
    const output = document.getElementById("gapResults");

    const wards = getSampleWards();
    const records = SIMULATED_RESOURCES.filter(r => r.category === type);

    const recordedWards = wards.filter(w => records.some(r => r.location === w));
    const gapWards = wards.filter(w => !recordedWards.includes(w));

    const chips = list => list.map(w => {
        const count = records.filter(r => r.location === w).length;
        let label = count ? w.replace("Simulated ", "") + " (" + count + ")" : w.replace("Simulated ", "");
        if (youthCounts[w] !== undefined) label += " · " + youthCounts[w] + " youth";
        return '<span class="chip ' + (count ? "chip-yes" : "chip-gap") + '">' + escapeHTML(label) + "</span>";
    }).join("");

    let summary;
    if (records.length === 0) {
        summary =
            "<p><strong>No record found</strong> for " + escapeHTML(type) +
            " in any of the " + wards.length + " sample wards.</p>";
    } else {
        summary =
            "<p>" + escapeHTML(type) + ": recorded in <strong>" + recordedWards.length +
            "</strong> of " + wards.length + " sample wards; <strong>" + gapWards.length +
            "</strong> have no recorded reach.</p>";
    }

    // Opportunities recorded for this type
    const opportunities = records.length
        ? '<p class="gap-label">Recorded opportunities</p><ul class="list">' +
          records.map(r => "<li>" + escapeHTML(r.name) + " (" + escapeHTML(r.location) + ")</li>").join("") +
          "</ul>"
        : "";

    // Gap wards, largest youth count first
    const followButtons = [...gapWards]
        .sort((a, b) => (youthCounts[b] || 0) - (youthCounts[a] || 0))
        .map(w =>
            '<button type="button" onclick="startFollowUp(\'' + w + "', '" + type + '\')">Follow up: ' +
            escapeHTML(w.replace("Simulated ", "")) +
            (youthCounts[w] !== undefined ? " (" + youthCounts[w] + " youth)" : "") +
            "</button>")
        .join("");

    output.innerHTML =
        summary +
        (recordedWards.length ? '<p class="gap-label">Recorded reach</p><div class="chips">' + chips(recordedWards) + "</div>" : "") +
        (gapWards.length ? '<p class="gap-label">No record found</p><div class="chips">' + chips(gapWards) + "</div>" : "") +
        opportunities +
        (followButtons ? '<p class="gap-label">Plan a partnership</p><div class="chips">' + followButtons + "</div>" : "") +
        '<p class="small-text">Based on simulated sample records only. ' +
        '"No record found" does not mean that no programme exists.</p>';
}

function showGapsForType(type) {
    document.getElementById("gapType").value = type;
    showGaps();
}

// ==========================================
// MAIN JOURNEY: sample centre, add/update,
// youth counts and partnership follow-up
// ==========================================
const STORE_KEY = "commonGroundPrototype";
const ORIGINAL_RESOURCES = SIMULATED_RESOURCES.map(r => ({ ...r }));
let youthCounts = {};
let followUps = [];

// Saved in this browser only
function loadData() {
    try {
        const data = JSON.parse(localStorage.getItem(STORE_KEY));
        if (!data) return;
        SIMULATED_RESOURCES.splice(0, SIMULATED_RESOURCES.length, ...data.records);
        youthCounts = data.youthCounts || {};
        followUps = data.followUps || [];
    } catch (error) {
        console.warn("Saved data could not be read:", error);
    }
}

function storeData() {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify({
            records: SIMULATED_RESOURCES, youthCounts, followUps
        }));
    } catch (error) {
        console.warn("Data could not be saved:", error);
    }
}

function simulatedName(text) {
    return /^simulated\b/i.test(text) ? text : "Simulated " + text;
}

function setOptions(id, values) {
    document.getElementById(id).in
