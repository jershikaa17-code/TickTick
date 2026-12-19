import nodemailer from 'nodemailer';
import { env } from './env';

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

function getTransport() {
  if (!env.SMTP_HOST) return null;

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    auth: env.SMTP_USER
      ? {
          user: env.SMTP_USER,
          pass: env.SMTP_PASSWORD,
        }
      : undefined,
  });
}

export async function sendEmail(input: SendEmailInput): Promise<void> {
  const transport = getTransport();

  if (!transport) {
    // No SMTP configured (e.g. local dev) — log instead of failing so the
    // rest of the flow (token creation, etc.) can still be exercised.
    console.info(`[email:dev] To: ${input.to} | Subject: ${input.subject}\n${input.html}`);
    return;
  }

  await transport.sendMail({
    from: env.SMTP_FROM ?? 'no-reply@example.com',
    to: input.to,
    subject: input.subject,
    html: input.html,
  });
}
