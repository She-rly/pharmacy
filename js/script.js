/* =========================
   LOGIN
========================= */
function login() {
    const role = document.getElementById("role").value;
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    const error = document.getElementById("error");

    if (role === "admin" && user === "admin" && pass === "admin123") {
        window.location.href = "admin-dashboard.html";
    } 
    else if (role === "branch" && user === "branch" && pass === "branch123") {
        window.location.href = "branch-dashboard.html";
    } 
    else {
        error.innerText = "Invalid login details!";
    }
}

function logout() {
    window.location.href = "index.html";
}

/* =========================
   INITIAL DATA
========================= */
const branchesData = [
    { name: "Embu", stock: 500 },
    { name: "Chuka", stock: 400 },
    { name: "Mombasa", stock: 600 },
    { name: "Kirinyaga", stock: 450 }
];

if (!localStorage.getItem("branches")) {
    localStorage.setItem("branches", JSON.stringify(branchesData));
}

if (!localStorage.getItem("stockRequests")) {
    localStorage.setItem("stockRequests", JSON.stringify([]));
}

/* =========================
   HELPERS
========================= */
function getBranches() {
    return JSON.parse(localStorage.getItem("branches"));
}

function saveBranches(b) {
    localStorage.setItem("branches", JSON.stringify(b));
}

function getRequests() {
    return JSON.parse(localStorage.getItem("stockRequests"));
}

function saveRequests(r) {
    localStorage.setItem("stockRequests", JSON.stringify(r));
}

/* =========================
   BRANCH DASHBOARD
========================= */
function sendRequest() {
    const branch = document.getElementById("branch").value;
    const medicine = document.getElementById("medicine").value;
    const quantity = parseInt(document.getElementById("quantity").value);
    const msg = document.getElementById("requestMsg");

    if (!branch || !medicine || !quantity) {
        msg.innerText = "Please fill all fields.";
        return;
    }

    const requests = getRequests();

    requests.push({
        id: Date.now(),
        branch,
        medicine,
        quantity,
        status: "Pending"
    });

    saveRequests(requests);

    msg.style.color = "green";
    msg.innerText = "Request sent successfully!";
    document.getElementById("medicine").value = "";
    document.getElementById("quantity").value = "";

    loadBranchRequests();
}

function loadBranchRequests() {
    const tbody = document.querySelector("#branch-requests-table tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    getRequests().forEach(r => {
        let cls = r.status === "Approved" ? "status-approved"
                 : r.status === "Rejected" ? "status-rejected"
                 : "status-pending";

        tbody.innerHTML += `
        <tr>
            <td>${r.id}</td>
            <td>${r.medicine}</td>
            <td>${r.quantity}</td>
            <td><span class="${cls}">${r.status}</span></td>
        </tr>`;
    });
}

/* =========================
   ADMIN DASHBOARD
========================= */
function loadAdminDashboard() {
    loadAdminRequests();
    loadAdminBranches();
    loadStats();
}

function loadAdminBranches() {
    const tbody = document.querySelector("#branches-table tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    getBranches().forEach((b, i) => {
        tbody.innerHTML += `
        <tr>
            <td>${i + 1}</td>
            <td>${b.name}</td>
            <td>${b.stock}</td>
            <td>Active</td>
        </tr>`;
    });
}

function loadAdminRequests() {
    const tbody = document.querySelector("#requests-table tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    getRequests().forEach(r => {
        let cls = r.status === "Approved" ? "status-approved"
                 : r.status === "Rejected" ? "status-rejected"
                 : "status-pending";

        tbody.innerHTML += `
        <tr>
            <td>${r.id}</td>
            <td>${r.branch}</td>
            <td>${r.medicine}</td>
            <td>${r.quantity}</td>
            <td>
                <span class="${cls}">${r.status}</span><br><br>
                ${r.status === "Pending" ? `
                    <button onclick="approve(${r.id})">Approve</button>
                    <button onclick="reject(${r.id})">Reject</button>
                ` : ""}
            </td>
        </tr>`;
    });
}

function approve(id) {
    let requests = getRequests();
    let branches = getBranches();

    const req = requests.find(r => r.id === id);
    const branch = branches.find(b => b.name === req.branch);

    if (branch.stock >= req.quantity) {
        branch.stock -= req.quantity;
        req.status = "Approved";
    } else {
        req.status = "Rejected";
    }

    saveRequests(requests);
    saveBranches(branches);
    loadAdminDashboard();
}

function reject(id) {
    let requests = getRequests();
    const req = requests.find(r => r.id === id);
    req.status = "Rejected";
    saveRequests(requests);
    loadAdminDashboard();
}

/* =========================
   STATISTICS
========================= */
function loadStats() {
    const branches = getBranches();
    const requests = getRequests();

    document.getElementById("totalBranches").innerText = branches.length;
    document.getElementById("totalStock").innerText =
        branches.reduce((sum, b) => sum + b.stock, 0);
    document.getElementById("pendingRequests").innerText =
        requests.filter(r => r.status === "Pending").length;
}

/* =========================
   AUTO LOAD
========================= */
document.addEventListener("DOMContentLoaded", () => {
    loadBranchRequests();
    loadAdminDashboard();
});
