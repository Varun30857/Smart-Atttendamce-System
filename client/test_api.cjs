const axios = require('axios');

async function testRegister() {
    try {
        console.log("Attempting to connect to localhost:5000...");
        // Use a new email to avoid duplicate error
        const email = "varun" + Math.floor(Math.random() * 1000) + "@gmail.com";
        const response = await axios.post('http://localhost:5000/api/auth/register', {
            name: "Varun",
            email: email,
            password: "password123",
            role: "student",
            studentId: "1234"
        });
        console.log("Success:", response.data);
    } catch (error) {
        if (error.response) {
            console.log("Error Response Status:", error.response.status);
            console.log("Error Response Data:", error.response.data);
        } else if (error.request) {
            console.log("Error Request (No Response):", error.message);
        } else {
            console.log("Error:", error.message);
        }
    }
}

testRegister();
