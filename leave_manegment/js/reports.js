// ==========================================
// Reports Dashboard JavaScript
// ==========================================


let reportUser = JSON.parse(
    localStorage.getItem(USER_KEY)
);



document.addEventListener("DOMContentLoaded",()=>{


    if(!reportUser){

        window.location.href="login.html";
        return;

    }


    loadReports();

    setupLogout();


});





// ==========================================
// Load All Reports
// ==========================================


async function loadReports(){


    loadLeaveSummary();

    loadDepartmentReport();

    loadEmployeeReport();


}






// ==========================================
// Leave Summary
// ==========================================


async function loadLeaveSummary(){


    try{


        let leaves =
        await getAPI(
            "/leaves"
        );



        let total=0;

        let approved=0;

        let pending=0;

        let rejected=0;



        leaves.forEach(leave=>{


            total++;



            if(leave.status==="APPROVED")
                approved++;


            if(leave.status==="PENDING")
                pending++;


            if(leave.status==="REJECTED")
                rejected++;


        });




        if(document.getElementById("totalLeaves"))

        document.getElementById(
            "totalLeaves"
        ).innerText=total;



        if(document.getElementById("approvedLeaves"))

        document.getElementById(
            "approvedLeaves"
        ).innerText=approved;



        if(document.getElementById("pendingLeaves"))

        document.getElementById(
            "pendingLeaves"
        ).innerText=pending;



        if(document.getElementById("rejectedLeaves"))

        document.getElementById(
            "rejectedLeaves"
        ).innerText=rejected;



    }
    catch(error){


        console.log(error);


    }


}







// ==========================================
// Department Report
// ==========================================


async function loadDepartmentReport(){



    let table =
    document.getElementById(
        "departmentReport"
    );



    if(!table)
        return;




    try{


        let departments =
        await getAPI(
            "/reports/departments"
        );



        table.innerHTML="";



        departments.forEach(dep=>{


            table.innerHTML += `


            <tr>


            <td>${dep.departmentName}</td>


            <td>${dep.employeeCount}</td>


            <td>${dep.leaveCount}</td>


            </tr>


            `;



        });



    }
    catch(error){


        console.log(error);


    }


}







// ==========================================
// Employee Report
// ==========================================


async function loadEmployeeReport(){



    let table =
    document.getElementById(
        "employeeReport"
    );



    if(!table)
        return;



    try{


        let report =
        await getAPI(
            "/reports/employees"
        );



        table.innerHTML="";



        report.forEach(emp=>{


            table.innerHTML += `


            <tr>


            <td>
            ${emp.employeeName}
            </td>


            <td>
            ${emp.department}
            </td>


            <td>
            ${emp.approved}
            </td>


            <td>
            ${emp.pending}
            </td>


            <td>
            ${emp.rejected}
            </td>


            </tr>


            `;



        });



    }
    catch(error){


        console.log(error);


    }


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


            window.location.href =
            "login.html";


        };


    }


}