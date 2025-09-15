import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export async function sendResetPasswordEmail(to, token) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: "Reset Password",
    text: `Use this link to reset your password: http://localhost:5173/reset-password?accessToken=${token}`,
  };

  await transporter.sendMail(mailOptions);
}
