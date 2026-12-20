require("dotenv").config();
const { generateOTP, storeOTP } = require("../otp/otpservice");

async function sendmail(receiverEmail) {
    try {
        // Generate & Store OTP
        const otp = generateOTP();
        await storeOTP(receiverEmail, otp);

        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "api-key": process.env.BREVO_API_KEY,
                "Content-Type": "application/json",
                accept: "application/json"
            },
            body: JSON.stringify({
                sender: {
                    name: "Transportation & Logistics",
                    email: process.env.SENDER_EMAIL || process.env.SMTP_USER
                },
                to: [{ email: receiverEmail }],
                subject: "OTP Verification",
                htmlContent: `
                    <h2>Welcome to Transportation & Logistics</h2>
                    <p>Your OTP Code:</p>
                    <h1><b>${otp}</b></h1>
                    <p>⚠ Valid for <b>2 minutes</b>.</p>
                `
            })
        });

        if (!res.ok) {
            throw new Error(`Brevo error ${res.status}: ${await res.text()}`);
        }

        console.log(`Email OTP sent to ${receiverEmail}`);
    } catch (err) {
        console.error("Error sending email:", err);
    }
}

module.exports = { sendmail };
