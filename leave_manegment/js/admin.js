// =====================================================
// Admin Dashboard JavaScript
// Part 1 : Variables, DOMContentLoaded,
// Dashboard & Employee List
// =====================================================


// ==========================================
// Logged-in Admin
// ==========================================

const adminUser = JSON.parse(localStorage.getItem(USER_KEY));

let editingEmployeeId = null;


// ==========================================
// Page Load
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (!adminUser) {

        window.location.href = "login.html";
        return;

    }

    loadAdminInfo();

    loadDashboard();

    loadEmployees();

    setupEmployeeForm();

    setupSearch();

    setupLogout();

});


// ==========================================
// Load Admin Information
// ==========================================

function loadAdminInfo() {

    const adminName =
        document.getElementById("adminName");

    if (adminName) {

        adminName.innerText =
            "Welcome " +
            (adminUser.employeeName || "Admin");

    }

}


// ==========================================
// Dashboard Cards
// ==========================================

async function loadDashboard() {

    try {

        const employees =
            await getAPI("/employees");

        let totalEmployees = employees.length;

        let adminCount = 0;
        let managerCount = 0;
        let employeeCount = 0;

        employees.forEach(emp => {

            switch (emp.role) {

                case "ADMIN":
                    adminCount++;
                    break;

                case "MANAGER":
                    managerCount++;
                    break;

                case "EMPLOYEE":
                    employeeCount++;
                    break;

            }

        });

        if (document.getElementById("totalEmployees"))
            document.getElementById("totalEmployees").innerText =
                totalEmployees;

        if (document.getElementById("adminCount"))
            document.getElementById("adminCount").innerText =
                adminCount;

        if (document.getElementById("managerCount"))
            document.getElementById("managerCount").innerText =
                managerCount;

        if (document.getElementById("employeeCount"))
            document.getElementById("employeeCount").innerText =
                employeeCount;

    }

    catch (error) {

        console.error(error);

        showMessage(
            "Unable to Load Dashboard",
            "error"
        );

    }

}


// ==========================================
// Load Employees
// ==========================================

async function loadEmployees() {

    const table =
        document.getElementById("employeeTableBody");

    if (!table) return;

    try {

        const employees =
            await getAPI("/employees");

        table.innerHTML = "";

        employees.forEach(emp => {

            table.innerHTML += `

            <tr>

                <td>${emp.employeeId}</td>

                <td>${emp.employeeName}</td>

                <td>${emp.email}</td>

                <td>${emp.departmentName || "-"}</td>

                <td>

                    <span class="role-badge">

                        ${emp.role}

                    </span>

                </td>

                <td>

                    <button
                        class="edit-btn"
                        onclick="editEmployee(${emp.employeeId})">

                        <i class="fa-solid fa-pen"></i>

                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteEmployee(${emp.employeeId})">

                        <i class="fa-solid fa-trash"></i>

                    </button>

                </td>

            </tr>

            `;

        });

    }

    catch (error) {

        console.error(error);

        showMessage(
            "Unable to Load Employees",
            "error"
        );

    }

}

// =====================================================
// Part 2 : Add Employee / Update Employee / Edit
// =====================================================


// ==========================================
// Employee Form
// ==========================================

function setupEmployeeForm() {

    const form = document.getElementById("employeeForm");

    if (!form) return;

    form.addEventListener("submit", async function (e) {

        e.preventDefault();

        const employee = {

            employeeName:
                document.getElementById("employeeName").value.trim(),

            email:
                document.getElementById("email").value.trim(),

            password:
                document.getElementById("password").value.trim(),

            role:
                document.getElementById("role").value,

            joiningDate:
                document.getElementById("joiningDate").value,

            departmentId:
                Number(document.getElementById("departmentId").value)

        };


        // Validation

        if (employee.employeeName === "") {

            showMessage("Enter Employee Name", "error");
            return;

        }

        if (employee.email === "") {

            showMessage("Enter Email", "error");
            return;

        }

        if (employee.password === "" && editingEmployeeId == null) {

            showMessage("Enter Password", "error");
            return;

        }

        if (employee.role === "") {

            showMessage("Select Role", "error");
            return;

        }

        if (employee.joiningDate === "") {

            showMessage("Select Joining Date", "error");
            return;

        }

        if (!employee.departmentId) {

            showMessage("Enter Department ID", "error");
            return;

        }

        try {

            if (editingEmployeeId == null) {

                await postAPI(
                    "/employees",
                    employee
                );

                showMessage(
                    "Employee Added Successfully",
                    "success"
                );

            }

            else {

                if (employee.password === "") {

                    const oldEmployee =
                        await getAPI(
                            "/employees/" + editingEmployeeId
                        );

                    employee.password =
                        oldEmployee.password;

                }

                await putAPI(
                    "/employees/" + editingEmployeeId,
                    employee
                );

                showMessage(
                    "Employee Updated Successfully",
                    "success"
                );

                editingEmployeeId = null;

            }

            form.reset();

            loadEmployees();

            loadDashboard();

        }

        catch (error) {

            console.error(error);

            showMessage(
                error.message,
                "error"
            );

        }

    });

}



// ==========================================
// Edit Employee
// ==========================================

async function editEmployee(employeeId) {

    try {

        const emp =
            await getAPI(
                "/employees/" + employeeId
            );

        editingEmployeeId = employeeId;

        document.getElementById("employeeName").value =
            emp.employeeName;

        document.getElementById("email").value =
            emp.email;

        document.getElementById("password").value =
            "";

        document.getElementById("role").value =
            emp.role;

        document.getElementById("joiningDate").value =
            emp.joiningDate;

        document.getElementById("departmentId").value =
            emp.departmentId;

        const submitBtn =
            document.querySelector(
                "#employeeForm button[type='submit']"
            );

        if (submitBtn) {

            submitBtn.innerHTML =
                '<i class="fa-solid fa-pen"></i> Update Employee';

        }

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    }

    catch (error) {

        console.error(error);

        showMessage(
            "Unable to Load Employee",
            "error"
        );

    }

}


// =====================================================
// Admin Dashboard JavaScript
// Part 3 : Delete, Search, Logout & Utilities
// =====================================================


// ==========================================
// Delete Employee
// ==========================================

async function deleteEmployee(employeeId) {

    const ok = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!ok) return;

    try {

        await deleteAPI(
            "/employees/" + employeeId
        );

        showMessage(
            "Employee Deleted Successfully",
            "success"
        );

        loadEmployees();

        loadDashboard();

    }

    catch (error) {

        console.error(error);

        showMessage(
            error.message,
            "error"
        );

    }

}



// ==========================================
// Search Employee
// ==========================================

function setupSearch() {

    const search =
        document.getElementById("searchEmployee");

    if (!search) return;

    search.addEventListener("keyup", function () {

        const value =
            this.value.toLowerCase();

        const rows =
            document.querySelectorAll(
                "#employeeTableBody tr"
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



// ==========================================
// Logout
// ==========================================

function setupLogout() {

    const logoutBtn =
        document.getElementById("logoutBtn");

    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", function (e) {

        e.preventDefault();

        const ok = confirm(
            "Do you want to logout?"
        );

        if (!ok) return;

        localStorage.removeItem(USER_KEY);

        window.location.href = "login.html";

    });

}



// ==========================================
// Refresh Dashboard
// ==========================================

async function refreshDashboard() {

    await loadDashboard();

    await loadEmployees();

}



// ==========================================
// Clear Employee Form
// ==========================================

function clearEmployeeForm() {

    const form =
        document.getElementById("employeeForm");

    if (!form) return;

    form.reset();

    editingEmployeeId = null;

    const submitBtn =
        form.querySelector("button[type='submit']");

    if (submitBtn) {

        submitBtn.innerHTML =
            '<i class="fa-solid fa-user-plus"></i> Add Employee';

    }

}



// ==========================================
// Auto Refresh
// ==========================================

setInterval(() => {

    loadDashboard();

}, 30000);



// ==========================================
// Console
// ==========================================

console.log(
    "Admin Dashboard Loaded Successfully"
);