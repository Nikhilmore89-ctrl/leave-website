// ==========================================
// Login JavaScript
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    if (!loginForm) return;

    loginForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();
        const role = document.getElementById("role").value;

        // Validation
        if (email === "") {
            showMessage("Please enter email.", "error");
            return;
        }

        if (password === "") {
            showMessage("Please enter password.", "error");
            return;
        }

        if (role === "") {
            showMessage("Please select role.", "error");
            return;
        }

        const loginData = {
            email: email,
            password: password,
            role: role
        };

        try {

            const user = await postAPI("/auth/login", loginData);

            if (!user) {
                showMessage("Invalid Email or Password", "error");
                return;
            }

            // Save Logged-in User
            localStorage.setItem(USER_KEY, JSON.stringify(user));

            // Debugging
            console.log("Logged In User:", user);

            showMessage("Login Successful", "success");

            setTimeout(() => {

                switch (user.role) {

                    case "EMPLOYEE":
                        window.location.href = "employee.html";
                        break;

                    case "MANAGER":
                        window.location.href = "manager.html";
                        break;

                    case "ADMIN":
                        window.location.href = "admin.html";
                        break;

                    default:
                        showMessage("Invalid Role", "error");
                }

            }, 1000);

        } catch (error) {

            console.error("Login Error:", error);

            showMessage("Invalid Email or Password", "error");

        }

    });

});