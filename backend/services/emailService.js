const nodemailer = require('nodemailer');

// Configure transporter (using Gmail as example)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // your email
        pass: process.env.EMAIL_PASS, // your app password
    },
});

// Store OTPs temporarily (in production, use Redis or DB)
const otpStore = new Map();

// Generate 6-digit OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP via email
async function sendOTP(email) {
    const otp = generateOTP();
    
    // Store OTP with expiry (10 minutes)
    otpStore.set(email, {
        otp,
        expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'ITS - Email Verification Code',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #f8fafc; border-radius: 12px;">
                <h2 style="color: #2563eb;">ITS Email Verification</h2>
                <p style="font-size: 16px; color: #334155;">Your verification code is:</p>
                <div style="background: #2563eb; color: white; font-size: 32px; font-weight: bold; text-align: center; padding: 15px; border-radius: 8px; letter-spacing: 8px; margin: 20px 0;">
                    ${otp}
                </div>
                <p style="font-size: 14px; color: #64748b;">This code expires in 10 minutes.</p>
                <p style="font-size: 14px; color: #64748b;">If you didn't request this, please ignore this email.</p>
            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
    return true;
}

// Verify OTP
function verifyOTP(email, otp) {
    const stored = otpStore.get(email);
    
    if (!stored) {
        return { success: false, message: 'No OTP found. Please request a new one.' };
    }
    
    if (Date.now() > stored.expiresAt) {
        otpStore.delete(email);
        return { success: false, message: 'OTP has expired. Please request a new one.' };
    }
    
    if (stored.otp !== otp) {
        return { success: false, message: 'Invalid OTP. Please try again.' };
    }
    
    // OTP verified - remove from store
    otpStore.delete(email);
    return { success: true, message: 'Email verified successfully!' };
}

module.exports = { sendOTP, verifyOTP };