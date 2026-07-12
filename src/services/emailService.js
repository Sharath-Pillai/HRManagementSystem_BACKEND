import nodemailer from "nodemailer"

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();
  const info = await transporter.sendMail({
    from: `"HRMS Pro" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
  return info;
};

const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify Your Email – HRMS Pro',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:32px;">
        <h2 style="color:#6366f1;">Welcome to HRMS Pro!</h2>
        <p>Hi ${user.name},</p>
        <p>Please verify your email address by clicking the button below:</p>
        <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;text-decoration:none;border-radius:8px;margin:16px 0;">Verify Email</a>
        <p>This link expires in 24 hours.</p>
        <p>If you didn't create this account, please ignore this email.</p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (user, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: 'Password Reset – HRMS Pro',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:32px;">
        <h2 style="color:#6366f1;">Reset Your Password</h2>
        <p>Hi ${user.name},</p>
        <p>Click the button below to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;text-decoration:none;border-radius:8px;margin:16px 0;">Reset Password</a>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `,
  });
};

const sendLeaveNotificationEmail = async (toEmail, toName, action, leaveDetails) => {
  const subject = action === 'approved' ? '✅ Leave Approved – HRMS Pro' : '❌ Leave Rejected – HRMS Pro';
  const color = action === 'approved' ? '#22c55e' : '#ef4444';
  await sendEmail({
    to: toEmail,
    subject,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:32px;">
        <h2 style="color:${color};">Leave ${action === 'approved' ? 'Approved' : 'Rejected'}</h2>
        <p>Hi ${toName},</p>
        <p>Your leave request has been <strong>${action}</strong>.</p>
        <table style="border-collapse:collapse;width:100%;margin:16px 0;">
          <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>Type</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${leaveDetails.leaveType}</td></tr>
          <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>From</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${leaveDetails.startDate}</td></tr>
          <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>To</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${leaveDetails.endDate}</td></tr>
          <tr><td style="padding:8px;border:1px solid #e2e8f0;"><strong>Days</strong></td><td style="padding:8px;border:1px solid #e2e8f0;">${leaveDetails.totalDays}</td></tr>
        </table>
        <p>For any queries, contact your HR team.</p>
      </div>
    `,
  });
};

export const emailServices = { sendEmail, sendVerificationEmail, sendPasswordResetEmail, sendLeaveNotificationEmail };
