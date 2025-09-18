import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter;
export const getTransporter = () => {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const t = getTransporter();
  await t.sendMail({
    from: `${env.APP_NAME} <${env.SMTP_USER}>`,
    to, subject,
    text: text || '',
    html: html || '',
  });
};
