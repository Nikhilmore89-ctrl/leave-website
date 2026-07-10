// ======================================================
// Employee Dashboard JavaScript
// Part 1 : Variables, DOMContentLoaded,
// Dashboard & Profile
// ======================================================

// ------------------------------
// Logged-in User
// ------------------------------

const employeeUser = JSON.parse(localStorage.getItem(USER_KEY));


// ------------------------------
// Page Load
// ------------------------------

document.addEventListener("DOMContentLoaded", () => {

    if (!employeeUser) {

        alert("Please Login First");

        window.location.href = "login.html";

        return;

    }

    loadDashboard();

    loadProfile();

    loadLeaveHistory();

    setupApplyLeave();

    setupLogout();

});



// ======================================================
// Dashboard
// ======================================================

async function loadDashboard() {

    try {

        showLoader();

        const employee = await getAPI(
            "/employees/" + employeeUser.employeeId
        );

        // Welcome Name

        document.getElementById("employeeName").innerText =
            employee.employeeName;

        document.getElementById("profileTopName").innerText =
            employee.employeeName;

        document.getElementById("profileTopRole").innerText =
            employee.role;

        // Dashboard Cards

        document.getElementById("totalLeaves").innerText =
            employee.totalLeaves;

        document.getElementById("usedLeaves").innerText =
            employee.usedLeaves;

        document.getElementById("remainingLeaves").innerText =
            employee.remainingLeaves;

        document.getElementById("employeeDepartment").innerText =
            employee.departmentName;

        hideLoader();

    }

    catch (error) {

        hideLoader();

        console.error(error);

        showToast(
            "Unable to load Dashboard",
            "error"
        );

    }

}



// ======================================================
// Employee Profile
// ======================================================

async function loadProfile() {

    try {

        const employee = await getAPI(
            "/employees/" + employeeUser.employeeId
        );

        document.getElementById("profileName").innerText =
            employee.employeeName;

        document.getElementById("profileEmail").innerText =
            employee.email;

        document.getElementById("profileRole").innerText =
            employee.role;

        document.getElementById("profileDepartment").innerText =
            employee.departmentName;

        document.getElementById("profileJoiningDate").innerText =
            employee.joiningDate;

    }

    catch (error) {

        console.error(error);

        showToast(
            "Unable to Load Profile",
            "error"
        );

    }

}



// ======================================================
// Dashboard Statistics
// ======================================================

async function updateDashboardCards() {

    try {

        const leaves = await getAPI(
            "/leaves/employee/" + employeeUser.employeeId
        );

        let approved = 0;

        let pending = 0;

        let rejected = 0;

        leaves.forEach(leave => {

            if (leave.status === "APPROVED") {

                approved++;

            }

            else if (leave.status === "PENDING") {

                pending++;

            }

            else if (leave.status === "REJECTED") {

                rejected++;

            }

        });

        document.getElementById("approvedLeaves").innerText =
            approved;

        document.getElementById("pendingLeaves").innerText =
            pending;

        document.getElementById("rejectedLeaves").innerText =
            rejected;

    }

    catch (error) {

        console.error(error);

    }

}

// ======================================================
// Part 2 : Apply Leave & Leave History
// ======================================================


// ========================================
// Apply Leave
// ========================================

function setupApplyLeave() {

    const form = document.getElementById("leaveForm");

    if (!form) return;

    form.addEventListener("submit", applyLeave);

}



async function applyLeave(e) {

    e.preventDefault();

    const leaveType = document.getElementById("leaveType").value;

    const fromDate = document.getElementById("startDate").value;

    const toDate = document.getElementById("endDate").value;

    const reason = document.getElementById("reason").value.trim();


    if (
        leaveType === "" ||
        fromDate === "" ||
        toDate === "" ||
        reason === ""
    ) {

        showToast("Please fill all fields", "error");

        return;

    }


    if (fromDate > toDate) {

        showToast("End Date cannot be before Start Date", "error");

        return;

    }


    const leave = {

        employeeId: employeeUser.employeeId,

        leaveType: leaveType,

        fromDate: fromDate,

        toDate: toDate,

        reason: reason

    };


    try {

        showLoader();

        await postAPI("/leaves", leave);

        hideLoader();

        showToast(
            "Leave Applied Successfully",
            "success"
        );

        document.getElementById("leaveForm").reset();

        loadLeaveHistory();

        loadDashboard();

        updateDashboardCards();

    }

    catch (error) {

        hideLoader();

        console.error(error);

        showToast(
            "Unable to Apply Leave",
            "error"
        );

    }

}




// ========================================
// Load Leave History
// ========================================

async function loadLeaveHistory() {

    try {

        showLoader();

        const tbody =
            document.getElementById("leaveTableBody");

        tbody.innerHTML = "";

        const leaves =
            await getAPI(
                "/leaves/employee/" +
                employeeUser.employeeId
            );

        if (leaves.length === 0) {

            tbody.innerHTML = `

            <tr>

                <td colspan="9"
                    style="text-align:center">

                    No Leave Records Found

                </td>

            </tr>

            `;

            hideLoader();

            updateDashboardCards();

            return;

        }


        leaves.forEach(leave => {

            tbody.innerHTML += `

            <tr>

                <td>${leave.leaveId}</td>

                <td>${leave.leaveType}</td>

                <td>${leave.fromDate}</td>

                <td>${leave.toDate}</td>

                <td>${leave.reason}</td>

                <td>${leave.appliedDate}</td>

                <td>

                    <span class="status ${leave.status.toLowerCase()}">

                        ${leave.status}

                    </span>

                </td>

                <td>

                    ${leave.managerComment ?? "-"}

                </td>

                <td>

                    ${
                        leave.status === "PENDING"

                        ?

                        `<button
                            class="btn btn-danger"
                            onclick="cancelLeave(${leave.leaveId})">

                            Cancel

                        </button>`

                        :

                        "-"

                    }

                </td>

            </tr>

            `;

        });

        hideLoader();

        updateDashboardCards();

    }

    catch (error) {

        hideLoader();

        console.error(error);

        showToast(
            "Unable to Load Leave History",
            "error"
        );

    }

}

// ======================================================
// Part 3A : Cancel Leave + Search + Logout
// ======================================================


// ============================================
// Cancel Leave
// ============================================

async function cancelLeave(leaveId) {

    const confirmCancel = confirm(
        "Are you sure you want to cancel this leave?"
    );

    if (!confirmCancel) {

        return;

    }

    try {

        showLoader();

        await putAPI(
            "/leaves/cancel/" + leaveId,
            {}
        );

        hideLoader();

        showToast(
            "Leave Cancelled Successfully",
            "success"
        );

        loadLeaveHistory();

        loadDashboard();

        updateDashboardCards();

    }

    catch (error) {

        hideLoader();

        console.error(error);

        showToast(
            "Unable to Cancel Leave",
            "error"
        );

    }

}



// ============================================
// Search Leave History
// ============================================

const searchBox =
    document.getElementById("searchInput");

if (searchBox) {

    searchBox.addEventListener("keyup", function () {

        const value =
            this.value.toLowerCase();

        const rows =
            document.querySelectorAll(
                "#leaveTableBody tr"
            );

        rows.forEach(row => {

            const text =
                row.innerText.toLowerCase();

            row.style.display =
                text.includes(value)
                    ? ""
                    : "none";

        });

    });

}



// ============================================
// Logout
// ============================================

function setupLogout() {

    const logoutBtn =
        document.getElementById("logoutBtn");

    if (!logoutBtn) return;

    logoutBtn.addEventListener(
        "click",
        function (e) {

            e.preventDefault();

            const ok = confirm(
                "Do you want to Logout?"
            );

            if (!ok) {

                return;

            }

            localStorage.removeItem(USER_KEY);

            window.location.href =
                "login.html";

        }

    );

}

// ======================================================
// Part 3B : Loader, Toast & Utilities
// ======================================================


// ============================================
// Show Loader
// ============================================

function showLoader() {

    const loader = document.getElementById("loader");

    if (loader) {

        loader.style.display = "flex";

    }

}



// ============================================
// Hide Loader
// ============================================

function hideLoader() {

    const loader = document.getElementById("loader");

    if (loader) {

        loader.style.display = "none";

    }

}



// ============================================
// Toast Message
// ============================================

function showToast(message, type = "success") {

    const toast = document.getElementById("toast");

    if (!toast) {

        alert(message);

        return;

    }

    toast.innerHTML = message;

    toast.className = "toast show " + type;

    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}



// ============================================
// Refresh Dashboard
// ============================================

function refreshDashboard() {

    loadDashboard();

    loadLeaveHistory();

    updateDashboardCards();

}



// ============================================
// Date Validation
// ============================================

const startDate = document.getElementById("startDate");

const endDate = document.getElementById("endDate");

if (startDate && endDate) {

    startDate.addEventListener("change", () => {

        endDate.min = startDate.value;

    });

}



// ============================================
// Prevent Double Submit
// ============================================

const leaveForm = document.getElementById("leaveForm");

if (leaveForm) {

    leaveForm.addEventListener("submit", () => {

        const btn =
            leaveForm.querySelector("button[type='submit']");

        if (btn) {

            btn.disabled = true;

            btn.innerHTML =
                '<i class="fa-solid fa-spinner fa-spin"></i> Applying...';

            setTimeout(() => {

                btn.disabled = false;

                btn.innerHTML =
                    '<i class="fa-solid fa-paper-plane"></i> Apply Leave';

            }, 2000);

        }

    });

}



// ============================================
// Global Error Handler
// ============================================

window.addEventListener("error", function (e) {

    console.error(e.error);

});



// ============================================
// API Error Handler
// ============================================

window.addEventListener(
    "unhandledrejection",
    function (e) {

        console.error(e.reason);

    }
);



// ============================================
// Console Message
// ============================================

console.log(
    "Employee Dashboard Loaded Successfully"
);