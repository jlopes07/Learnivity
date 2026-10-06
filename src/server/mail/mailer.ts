import "server-only";
import nodemailer from "nodemailer";
import { env } from "@/server/env";

interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Envia e-mails via SMTP. Sem SMTP configurado (desenvolvimento), o conteúdo
 * é impresso no console do servidor para que o fluxo possa ser testado.
 */
export async function sendMail(message: MailMessage): Promise<void> {
  const config = env();

  if (!config.SMTP_HOST) {
    console.info(
      `\n📧 [Learnivity · e-mail simulado — configure SMTP_HOST para envio real]\n` +
        `Para: ${message.to}\nAssunto: ${message.subject}\n\n${message.text}\n`,
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_PORT === 465,
    auth: config.SMTP_USER ? { user: config.SMTP_USER, pass: config.SMTP_PASSWORD } : undefined,
  });

  await transporter.sendMail({ from: config.SMTP_FROM, ...message });
}
