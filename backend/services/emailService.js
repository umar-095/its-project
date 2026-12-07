const nodemailer = require('nodemailer');
const crypto = require('crypto');

let transporter;

function getEmailTransport() {
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
    if (!user || !pass) {
        const error = new Error('Email credentials are not configured.');
        error.code = 'EMAIL_CONFIG_MISSING';
        throw error;
    }

    if (process.env.SMTP_HOST) {
        const port = Number(process.env.SMTP_PORT || 587);
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            const error = new Error('SMTP_PORT must be a valid port number.');
            error.code = 'EMAIL_CONFIG_INVALID';
            throw error;
        }

        return {
            transporter: nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port,
                secure: process.env.SMTP_SECURE === undefined
                    ? port === 465
                    : process.env.SMTP_SECURE.toLowerCase() === 'true',
                auth: { user, pass },
            }),
            from: process.env.EMAIL_FROM || user,
        };
    }

    if (!transporter) {
        transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            auth: { user, pass },
        });
    }

    return {
        transporter,
        from: process.env.EMAIL_FROM || user,
    };
}

async function deliverEmail(mailOptions) {
    // Brevo API (online deploy ke liye)
    if (process.env.BREVO_API_KEY) {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': process.env.BREVO_API_KEY,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                sender: { email: process.env.BREVO_SENDER },
                to: [{ email: mailOptions.to }],
                subject: mailOptions.subject,
                htmlContent: mailOptions.html,
            }),
        });
        if (!response.ok) {
            const error = new Error('Email delivery failed.');
            error.code = 'EMAIL_DELIVERY_FAILED';
            throw error;
        }
        return;
    }

    // Purana Gmail tareeqa (laptop par local chalane ke liye)
    const { transporter: mailTransport, from } = getEmailTransport();
    try {
        await mailTransport.sendMail({ ...mailOptions, from });
    } catch (cause) {
        const error = new Error(
            cause.code === 'EAUTH' || Number(cause.responseCode) === 535
                ? 'Email sender authentication failed.'
                : 'Email delivery failed.'
        );
        error.code = cause.code === 'EAUTH' || Number(cause.responseCode) === 535
            ? 'EMAIL_AUTH_FAILED'
            : 'EMAIL_DELIVERY_FAILED';
        error.smtpCode = Number(cause.responseCode) || undefined;
        throw error;
    }
}

// Store OTPs temporarily (in production, use Redis or DB)
const otpStore = new Map();
const OTP_EXPIRY_MS = 10 * 60 * 1000;
const OTP_RESEND_INTERVAL_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

// Send OTP via email
async function sendOTP(email, purpose = 'registration') {
    const normalizedEmail = String(email).toLowerCase().trim();
    const key = `${purpose}:${normalizedEmail}`;
    const previous = otpStore.get(key);
    if (previous?.sentAt && Date.now() - previous.sentAt < OTP_RESEND_INTERVAL_MS) {
        const error = new Error('Please wait before requesting another code.');
        error.code = 'OTP_RESEND_COOLDOWN';
        throw error;
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const isPasswordReset = purpose === 'password_reset';

    const mailOptions = {
        to: normalizedEmail,
        subject: isPasswordReset ? 'ITS - Password Reset Code' : 'ITS - Email Verification Code',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #f8fafc; border-radius: 12px;">
                <h2 style="color: #2563eb;">${isPasswordReset ? 'ITS Password Reset' : 'ITS Email Verification'}</h2>
                <p style="font-size: 16px; color: #334155;">Your ${isPasswordReset ? 'password reset' : 'verification'} code is:</p>
                <div style="background: #2563eb; color: white; font-size: 32px; font-weight: bold; text-align: center; padding: 15px; border-radius: 8px; letter-spacing: 8px; margin: 20px 0;">
                    ${otp}
                </div>
                <p style="font-size: 14px; color: #64748b;">This code expires in 10 minutes.</p>
                <p style="font-size: 14px; color: #64748b;">If you didn't request this, please ignore this email.</p>
            </div>
        `,
    };

    await deliverEmail(mailOptions);
    otpStore.set(key, {
        otpHash: crypto.createHash('sha256').update(otp).digest('hex'),
        expiresAt: Date.now() + OTP_EXPIRY_MS,
        sentAt: Date.now(),
        attempts: 0,
    });
    return true;
}

// Verify OTP
function verifyOTP(email, otp, purpose = 'registration') {
    const normalizedEmail = String(email).toLowerCase().trim();
    const key = `${purpose}:${normalizedEmail}`;
    const stored = otpStore.get(key);
    
    if (!stored || !stored.otpHash) {
        return { success: false, message: 'No OTP found. Please request a new one.' };
    }
    
    if (Date.now() > stored.expiresAt) {
        stored.otpHash = null;
        return { success: false, message: 'OTP has expired. Please request a new one.' };
    }

    if (stored.attempts >= OTP_MAX_ATTEMPTS) {
        stored.otpHash = null;
        return { success: false, message: 'Too many incorrect attempts. Please request a new code.' };
    }

    const providedHash = crypto.createHash('sha256').update(String(otp)).digest();
    const storedHash = Buffer.from(stored.otpHash, 'hex');
    if (providedHash.length !== storedHash.length || !crypto.timingSafeEqual(providedHash, storedHash)) {
        stored.attempts += 1;
        if (stored.attempts >= OTP_MAX_ATTEMPTS) stored.otpHash = null;
        return { success: false, message: 'Invalid OTP. Please try again.' };
    }
    
    stored.otpHash = null;
    return { success: true, message: 'Email verified successfully!' };
}

module.exports = { sendOTP, verifyOTP };