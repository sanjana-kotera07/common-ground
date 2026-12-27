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
    document.getElementById(id).innerHTML = values.map(v =>
        '<option value="' + escapeHTML(v) + '">' + escapeHTML(v) + "</option>").join("");
}

async function openSampleCentre() {
    selectedCentre = "Sample Centre (Bengaluru)";
    centreCoordinates = { lat: 12.9716, lon: 77.5946 };
    selectedRadius = Number(document.getElementById("radius").value);
    document.getElementById("centre").value = "Bengaluru";
    document.getElementById("centreResult").textContent =
        "Selected Centre: " + selectedCentre + " | Radius: " + selectedRadius + " km";
    await findNearby(centreCoordinates.lat, centreCoordinates.lon);
    document.getElementById("find").scrollIntoView({ behavior: "smooth" });
}

// ADD / UPDATE
function refreshRecordList() {
    document.getElementById("editId").innerHTML =
        '<option value="">+ Add new resource</option>' +
        SIMULATED_RESOURCES.map(r =>
            '<option value="' + escapeHTML(r.id) + '">' + escapeHTML(r.id + " - " + r.name) + "</option>").join("");
}

function fillResourceForm() {
    const id = document.getElementById("editId").value;
    const record = SIMULATED_RESOURCES.find(r => r.id === id);
    document.getElementById("resName").value = record ? record.name : "";
    if (record) {
        document.getElementById("resCategory").value = record.category;
        document.getElementById("resWard").value = record.location;
    }
}

async function saveResource(event) {
    event.preventDefault();
    const id = document.getElementById("editId").value;
    const typed = document.getElementById("resName").value.trim();
    if (!typed) return;

    const name = simulatedName(typed);
    const category = document.getElementById("resCategory").value;
    const ward = document.getElementById("resWard").value;
    const anchor = ORIGINAL_RESOURCES.find(r => r.location === ward);
    let record = SIMULATED_RESOURCES.find(r => r.id === id);
    const isNew = !record;

    if (isNew) {
        const next = Math.max(...SIMULATED_RESOURCES.map(r => Number(r.id.slice(4)))) + 1;
        record = { id: "SIM-" + String(next).padStart(3, "0"), type: "added" };
        SIMULATED_RESOURCES.push(record);
    }
    if (record.location !== ward) {
        record.dN = anchor.dN + 0.2;
        record.dE = anchor.dE + 0.2;
    }
    Object.assign(record, { name, category, location: ward });

    storeData();
    refreshRecordList();
    document.getElementById("resName").value = "";
    showGaps();

    let message = (isNew ? "Added " : "Updated ") + record.id + ": " + name + ".";
    if (centreCoordinates) {
        await findNearby(centreCoordinates.lat, centreCoordinates.lon);
        if (!resources.some(r => r.id === record.id)) {
            message += " It is outside the " + selectedRadius + " km radius; choose a larger radius to see it.";
        }
    }
    document.getElementById("resMessage").textContent = message;
}

// YOUTH COUNTS
function showYouthInputs() {
    document.getElementById("youthInputs").innerHTML = getSampleWards().map(w =>
        "<label>" + escapeHTML(w.replace("Simulated ", "")) +
        '<input type="number" min="0" step="1" inputmode="numeric" data-ward="' + escapeHTML(w) + '" value="' +
        (youthCounts[w] === undefined ? "" : youthCounts[w]) + '"></label>').join("");
}

function saveYouthCounts(event) {
    event.preventDefault();
    youthCounts = {};
    document.querySelectorAll("#youthInputs input").forEach(input => {
        if (input.value !== "") youthCounts[input.dataset.ward] = Number(input.value);
    });
    storeData();
    showGaps();
    document.getElementById("youthMessage").textContent = "Youth counts saved.";
    document.getElementById("gaps").scrollIntoView({ behavior: "smooth" });
}

// PARTNERSHIP FOLLOW-UP
function startFollowUp(ward, type) {
    document.getElementById("fuWard").value = ward;
    document.getElementById("fuType").value = type;
    document.getElementById("followup").scrollIntoView({ behavior: "smooth" });
}

function saveFollowUp(event) {
    event.preventDefault();
    const partner = document.getElementById("fuPartner").value.trim();
    const action = document.getElementById("fuAction").value.trim();
    if (!partner || !action) return;

    followUps.push({
        ward: document.getElementById("fuWard").value,
        type: document.getElementById("fuType").value,
        partner: simulatedName(partner),
        action,
        date: document.getElementById("fuDate").value
    });
    storeData();
    showFollowUps();
    event.target.reset();
    document.getElementById("fuMessage").textContent = "Follow-up recorded.";
}

function showFollowUps() {
    document.getElementById("followUpList").innerHTML = followUps.length
        ? followUps.map(f =>
            '<div class="resource"><h3>' + escapeHTML(f.partner) + "</h3>" +
            "<p>" + escapeHTML(f.ward) + " | " + escapeHTML(f.type) + "</p>" +
            "<p>Next step: " + escapeHTML(f.action) + "</p>" +
            "<p>Date: " + escapeHTML(f.date) + "</p></div>").join("")
        : '<p class="small-text">No follow-ups recorded yet.</p>';
}

function resetSampleData() {
    if (!confirm("Remove all your test entries?")) return;
    try { localStorage.removeItem(STORE_KEY); } catch (error) { console.warn(error); }
    location.reload();
}

// INITIAL DISPLAY
loadData();
setOptions("resCategory", [...document.getElementById("category").options].map(o => o.value).slice(1));
setOptions("resWard", getSampleWards());
setOptions("fuWard", getSampleWards());
setOptions("fuType", OPPORTUNITY_TYPES);
refreshRecordList();
showYouthInputs();
showFollowUps();
showResources();
showGaps();
