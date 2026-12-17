import nodemailer from "nodemailer";

export interface OutboundMailOptions {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export function getSmtpTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendDomainEmail(opts: OutboundMailOptions) {
  const transporter = getSmtpTransporter();
  const from = process.env.SMTP_FROM || "B Automations Group <hello@bautomationsgroup.com>";

  if (!transporter) {
    throw new Error("SMTP credentials are not configured in .env.local");
  }

  return transporter.sendMail({
    from,
    to: opts.to,
    cc: opts.cc || undefined,
    bcc: opts.bcc || undefined,
    replyTo: opts.replyTo || from,
    subject: opts.subject,
    text: opts.text,
    html: opts.html || opts.text.replace(/\n/g, "<br/>"),
  });
}
