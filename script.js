
// CLEAN CITY - SMART WASTE MANAGEMENT SYSTEM

const STORAGE_KEY = "cleancity_requests";

// Demo credentials only. Not secure authentication.
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

// Get saved requests
function getRequests() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

// Save requests
function saveRequests(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

// Generate unique request ID
function generateRequestId() {
    return "CC" + Date.now().toString().slice(-8);
}

// Get HTML element
function element(id) {
    return document.getElementById(id);
}

// Safely display user-entered text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Submit waste request
const wasteForm = element("wasteForm");

wasteForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = element("citizenName").value.trim();
    const phone = element("phone").value.trim();
    const location = element("location").value.trim();
    const wasteType = element("wasteType").value;
    const description = element("description").value.trim();

    if (!name || !phone || !location || !wasteType || !description) {
        element("formMessage").textContent =
            "Please fill in all fields.";
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        element("formMessage").textContent =
            "Enter a valid 10-digit phone number.";
        return;
    }

    const requests = getRequests();

    const newRequest = {
        id: generateRequestId(),
        name: name,
        phone: phone,
        location: location,
        wasteType: wasteType,
        description: description,
        status: "Pending",
        date: new Date().toLocaleString()
    };

    requests.push(newRequest);
    saveRequests(requests);

    element("formMessage").textContent =
        "Request submitted successfully! Your Request ID is " +
        newRequest.id;

    wasteForm.reset();

    updateDashboard();
});

// Track request
element("trackBtn").addEventListener("click", function () {
    const id = element("trackingId").value.trim().toUpperCase();
    const result = element("trackingResult");

    if (!id) {
        result.textContent = "Please enter your Request ID.";
        return;
    }

    const request = getRequests().find(function (item) {
        return item.id.toUpperCase() === id;
    });

    if (!request) {
        result.textContent = "Request not found. Check your ID.";
        return;
    }

    result.innerHTML = `
        <div class="feature-card">
            <h3>Request Details</h3>
            <p><strong>ID:</strong> ${escapeHTML(request.id)}</p>
            <p><strong>Name:</strong> ${escapeHTML(request.name)}</p>
            <p><strong>Location:</strong> ${escapeHTML(request.location)}</p>
            <p><strong>Waste:</strong> ${escapeHTML(request.wasteType)}</p>
            <p><strong>Status:</strong> ${escapeHTML(request.status)}</p>
            <p><strong>Date:</strong> ${escapeHTML(request.date)}</p>
        </div>
    `;
});

// Admin login
element("loginBtn").addEventListener("click", function () {
    const username = element("adminUsername").value.trim();
    const password = element("adminPassword").value;

    if (
        username === ADMIN_USERNAME &&
        password === ADMIN_PASSWORD
    ) {
        sessionStorage.setItem("cleancity_admin", "true");

        element("adminLogin").classList.add("hidden");
        element("dashboard").classList.remove("hidden");
        element("loginMessage").textContent = "";

        updateDashboard();
    } else {
        element("loginMessage").textContent =
            "Invalid username or password.";
    }
});

// Logout
element("logoutBtn").addEventListener("click", function () {
    sessionStorage.removeItem("cleancity_admin");

    element("dashboard").classList.add("hidden");
    element("adminLogin").classList.remove("hidden");

    element("adminUsername").value = "";
    element("adminPassword").value = "";
});

// Update dashboard statistics and table
function updateDashboard() {
    const requests = getRequests();

    const pending = requests.filter(r => r.status === "Pending").length;
    const progress = requests.filter(r => r.status === "In Progress").length;
    const completed = requests.filter(r => r.status === "Completed").length;

    element("totalRequests").textContent = requests.length;
    element("pendingRequests").textContent = pending;
    element("progressRequests").textContent = progress;
    element("completedRequests").textContent = completed;

    displayRequests();
}

// Display and filter requests
function displayRequests() {
    const requests = getRequests();

    const search = element("searchRequest").value.toLowerCase();
    const filter = element("statusFilter").value;

    const filtered = requests.filter(function (request) {
        const matchesSearch =
            request.id.toLowerCase().includes(search) ||
            request.name.toLowerCase().includes(search) ||
            request.location.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || request.status === filter;

        return matchesSearch && matchesStatus;
    });

    const table = element("requestTable");
    const emptyMessage = element("emptyMessage");

    table.innerHTML = "";

    if (filtered.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    filtered.forEach(function (request) {
        const row = document.createElement("tr");

        const values = [
            request.id,
            request.name,
            request.location,
            request.wasteType
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        ["Pending", "In Progress", "Completed"].forEach(function (status) {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            option.selected = request.status === status;
            statusSelect.appendChild(option);
        });

        statusSelect.addEventListener("change", function () {
            changeStatus(request.id, statusSelect.value);
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.style.background = "#e74c3c";
        deleteButton.style.color = "white";
        deleteButton.style.border = "none";

        deleteButton.addEventListener("click", function () {
            deleteRequest(request.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// Change request status
function changeStatus(id, newStatus) {
    const requests = getRequests();

    const updated = requests.map(function (request) {
        if (request.id === id) {
            request.status = newStatus;
        }
        return request;
    });

    saveRequests(updated);
    updateDashboard();
}

// Delete request
function deleteRequest(id) {
    if (!confirm("Are you sure you want to delete this request?")) {
        return;
    }

    const updated = getRequests().filter(function (request) {
        return request.id !== id;
    });

    saveRequests(updated);
    updateDashboard();
}

// Search requests
element("searchRequest").addEventListener("input", displayRequests);

// Filter requests
element("statusFilter").addEventListener("change", displayRequests);

// Restore admin session for this browser tab
if (sessionStorage.getItem("cleancity_admin") === "true") {
    element("adminLogin").classList.add("hidden");
    element("dashboard").classList.remove("hidden");
    updateDashboard();
}

                                     
