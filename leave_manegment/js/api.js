// ==========================================
// Common API Functions
// ==========================================

// GET Request
async function getAPI(endpoint) {

    try {

        const response = await fetch(BASE_URL + endpoint);

        if (!response.ok) {

            const errorText = await response.text();
            throw new Error(errorText || "Failed to fetch data");

        }

        return await response.json();

    } catch (error) {

        console.error(error);
        showMessage(error.message, "error");
        throw error;

    }

}


async function postAPI(endpoint, data) {

    const response = await fetch(BASE_URL + endpoint, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)

    });

    const text = await response.text();

    if (!response.ok) {

        throw new Error(text);

    }

    try {

        return JSON.parse(text);

    }

    catch {

        return text;

    }

}

async function putAPI(endpoint, data) {

    const response = await fetch(BASE_URL + endpoint, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)

    });

    const text = await response.text();

    if (!response.ok) {

        throw new Error(text);

    }

    try {

        return JSON.parse(text);

    }

    catch {

        return text;

    }

}


// DELETE Request
async function deleteAPI(endpoint) {

    try {

        const response = await fetch(BASE_URL + endpoint, {

            method: "DELETE"

        });

        if (!response.ok) {

            const errorText = await response.text();
            throw new Error(errorText || "Delete Failed");

        }

        return true;

    } catch (error) {

        console.error(error);
        showMessage(error.message, "error");
        throw error;

    }

}


// ==========================================
// Message Function
// ==========================================

function showMessage(message, type) {

    const box = document.getElementById("message");

    if (box) {

        box.innerHTML = message;

        if (type === "error") {

            box.className = "alert alert-error";

        } else {

            box.className = "alert alert-success";

        }

        setTimeout(() => {

            box.innerHTML = "";
            box.className = "";

        }, 3000);

    } else {

        alert(message);

    }

}