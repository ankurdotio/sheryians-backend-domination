import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: env["MAIL_USER"],
    clientId: env["GOOGLE_CLIENT_ID"],
    clientSecret: env["GOOGLE_CLIENT_SECRET"],
    refreshToken: env["GOOGLE_REFRESH_TOKEN"],
  },
});

// Checks SMTP authentication; call once when testing the mailer.
export async function verifyMailer(): Promise<void> {
  await transporter.verify();
  console.log("Mail server ready");
}

type MailOptions = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
};

export async function sendMail({ to, subject, html, text }: MailOptions) {
  return transporter.sendMail({
    from: `"Auth Demo" <${env["MAIL_USER"]}>`,
    to,
    subject,
    text,
    html,
  });
}