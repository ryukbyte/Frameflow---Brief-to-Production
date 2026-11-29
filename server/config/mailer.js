const nodemailer = require("nodemailer");

const sendPasswordResetEmail = async (email, token) => {
    const {
        SMTP_HOST = "smtp.gmail.com",
        SMTP_PORT = "465",
        SMTP_USER,
        SMTP_PASS,
        MAIL_FROM,
        CLIENT_URL = "http://localhost:5173",
    } = process.env;

    if (!SMTP_USER || !SMTP_PASS) {
        throw new Error("SMTP_USER and SMTP_PASS must be configured in server/.env");
    }

    const port = Number(SMTP_PORT);

    const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    });

    const resetUrl =
        `${CLIENT_URL.replace(/\/$/, "")}/reset-password?token=${encodeURIComponent(token)}`;

    await transporter.sendMail({
        from: MAIL_FROM || SMTP_USER,
        to: email,
        subject: "Frameflow Admin Password Reset",
        text: `A password reset was requested for your Frameflow Admin account.

Use this link within 15 minutes:
${resetUrl}

If you did not request this, you can ignore this email.`,
        html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222">
                <h2>Frameflow password reset</h2>
                <p>A password reset was requested for your Admin account.</p>
                <p><a href="${resetUrl}">Reset your password</a></p>
                <p>This link expires in 15 minutes and can only be used once.</p>
                <p>If you did not request this, you can ignore this email.</p>
            </div>
        `,
    });
};

module.exports = { sendPasswordResetEmail };
