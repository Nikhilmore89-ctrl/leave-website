// ==========================================
// Manager Dashboard JavaScript
// ==========================================

const managerUser = JSON.parse(localStorage.getItem(USER_KEY));

document.addEventListener("DOMContentLoaded", () => {

    if (!managerUser) {
        window.location.href = "login.html";
        return;
    }

    loadManagerData();
    loadLeaveRequests();
    loadEmployees();
    setupManagerSearch();
    setupLogout();

});

// ==========================================
// Load Manager Name
// ==========================================

function loadManagerData() {

    const name = document.getElementById("managerName");

    if (name) {
        name.innerText = "Welcome " + managerUser.employeeName;
    }

}

// ==========================================
// Load Leave Requests
// ==========================================

async function loadLeaveRequests() {

    const table = document.getElementById("leaveRequestTable");

    if (!table) return;

    try {

        const requests = await getAPI("/leaves");

        table.innerHTML = "";

        let total = 0;
        let pending = 0;
        let approved = 0;
        let rejected = 0;

        requests.forEach(leave => {

            total++;

            if (leave.status === "PENDING") pending++;
            if (leave.status === "APPROVED") approved++;
            if (leave.status === "REJECTED") rejected++;

            table.innerHTML += `

            <tr>

                <td>${leave.leaveId}</td>

                <td>${leave.employeeName}</td>

                <td>${leave.leaveType}</td>

                <td>${leave.fromDate}</td>

                <td>${leave.toDate}</td>

                <td>${leave.reason}</td>

                <td>
                    <span class="badge badge-${leave.status.toLowerCase()}">
                        ${leave.status}
                    </span>
                </td>

                <td>${leave.managerComment ?? "-"}</td>

                <td>

                ${
                    leave.status === "PENDING"

                    ?

                    `
                    <button class="approve-btn"
                        onclick="approveLeave(${leave.leaveId})">
                        Approve
                    </button>

                    <button class="reject-btn"
                        onclick="rejectLeave(${leave.leaveId})">
                        Reject
                    </button>
                    `

                    :

                    "Completed"
                }

                </td>

            </tr>

            `;

        });

        updateManagerCards(
            total,
            pending,
            approved,
            rejected
        );

    }
    catch (error) {

        console.error(error);

        showMessage("Unable to load leave requests", "error");

    }

}




// ==========================================
// Approve Leave
// ==========================================

async function approveLeave(id) {

    const comment = prompt("Enter Approval Comment");

    if (comment === null) return;

    try {

        const result = await putAPI(
            "/leaves/approve/" + id + "?comment=" + encodeURIComponent(comment),
            {}
        );

        if (result) {

            showMessage("Leave Approved Successfully", "success");

            loadLeaveRequests();

        }

    } catch (error) {

        console.error(error);

        showMessage("Unable to approve leave", "error");

    }

}


// ==========================================
// Reject Leave
// ==========================================

async function rejectLeave(id) {

    const comment = prompt("Enter Reject Reason");

    if (comment === null) return;

    try {

        const result = await putAPI(
            "/leaves/reject/" + id + "?comment=" + encodeURIComponent(comment),
            {}
        );

        if (result) {

            showMessage("Leave Rejected Successfully", "success");

            loadLeaveRequests();

        }

    } catch (error) {

        console.error(error);

        showMessage("Unable to reject leave", "error");

    }

}



// ==========================================
// Load Employees
// ==========================================

async function loadEmployees() {

    const table = document.getElementById("employeeTable");

    if (!table) return;

    try {

        const employees = await getAPI("/employees");

        table.innerHTML = "";

        employees.forEach(emp => {

            table.innerHTML += `

            <tr>

                <td>${emp.employeeId}</td>

                <td>${emp.employeeName}</td>

                <td>${emp.email}</td>

                <td>${emp.departmentName}</td>

                <td>${emp.role}</td>

            </tr>

            `;

        });

    } catch (error) {

        console.error(error);

        showMessage("Unable to load employees", "error");

    }

}




// ==========================================
// Search Employee
// ==========================================

function setupManagerSearch(){


    let search =
    document.getElementById(
        "employeeSearch"
    );



    if(search){


        search.addEventListener(
        "keyup",
        function(){


            let value =
            this.value.toLowerCase();



            let rows =
            document.querySelectorAll(
            "#employeeTable tr"
            );



            rows.forEach(row=>{


                row.style.display =
                row.innerText
                .toLowerCase()
                .includes(value)

                ?

                ""

                :

                "none";


            });



        });


    }


}





// ==========================================
// Update Cards
// ==========================================

function updateManagerCards(
    total,
    pending,
    approved,
    rejected
){


    if(document.getElementById("totalRequest"))

    document.getElementById("totalRequest")
    .innerText=total;



    if(document.getElementById("pendingRequest"))

    document.getElementById("pendingRequest")
    .innerText=pending;



    if(document.getElementById("approvedRequest"))

    document.getElementById("approvedRequest")
    .innerText=approved;



    if(document.getElementById("rejectedRequest"))

    document.getElementById("rejectedRequest")
    .innerText=rejected;


}




// ==========================================
// Logout
// ==========================================

function setupLogout(){


    let btn =
    document.getElementById(
        "logoutBtn"
    );


    if(btn){


        btn.onclick=function(){


            localStorage.removeItem(
                USER_KEY
            );


            window.location.href=
            "login.html";


        };


    }


}