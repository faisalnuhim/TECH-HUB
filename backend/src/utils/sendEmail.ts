import nodemailer from "nodemailer";

interface SendEmailParams {
  to: string;      // لمين نرسل
  subject: string; // عنوان الإيميل
  html: string;    // محتوى الإيميل
}

// دالة عامة نقدر نستخدمها لأي إيميل في المشروع
export const sendEmail = async ({ to, subject, html }: SendEmailParams) => {
  // نجهز "ساعي البريد" داخل الدالة عشان يقرأ قيم .env بعد ما تتحمّل
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Tech Hub" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};