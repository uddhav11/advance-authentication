const nodemailer= require('nodemailer');
const { from } = require('../db/supabase');

const transport= nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});

const sendVerificationEmail= async (email, token) => {
    const verificationUrl= `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    const mailOptions= {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Verify Your Email',
        html: `
            <h2>Email Verification</h2>
            <p>Please click the link below to verify your email address.</p>
            <a href="${verificationUrl}">Verify-Email</a>
            <p>this link will expire in 24hrs</p>
        `
    };

    await transport.sendMail(mailOptions)
}

const sendPasswordResetEmail= async (email, token) => {
    const resetUrl= `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    const mailOptions= {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Verify Your Email',
        html: `
            <h2>Email Verification</h2>
            <p>Please click the link below to Reset your Password.</p>
            <a href="${resetUrl}">Reset-Password</a>
            <p>This link will expire in 1 hour</p>
            <p>if you didn't request this, please ignore this</p>
        `
    };

    await transport.sendMail(mailOptions)
}


module.exports= {sendPasswordResetEmail, sendVerificationEmail}