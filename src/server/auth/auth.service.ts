import "server-only";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { sendMail } from "@/server/mail/mailer";
import { burnPasswordCheck, generateResetToken, hashPassword, sha256, verifyPassword } from "./password";

/**
 * Regras de autenticação (independentes de HTTP/React).
 * As Server Actions apenas validam a entrada e delegam para cá.
 */

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

export class AuthError extends Error {}

export async function registerUser(input: { name: string; email: string; password: string }) {
  const exists = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (exists) throw new AuthError("Já existe uma conta com este e-mail.");

  return db.user.create({
    data: { name: input.name, email: input.email, passwordHash: await hashPassword(input.password) },
    select: { id: true, sessionVersion: true },
  });
}

export async function authenticate(email: string, password: string) {
  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, sessionVersion: true },
  });

  if (!user) {
    await burnPasswordCheck(password); // tempo constante: não revela se o e-mail existe
    throw new AuthError("E-mail ou senha incorretos.");
  }
  if (!(await verifyPassword(password, user.passwordHash))) throw new AuthError("E-mail ou senha incorretos.");

  return { id: user.id, sessionVersion: user.sessionVersion };
}

/**
 * Inicia a recuperação de senha. Sempre "tem sucesso" do ponto de vista do
 * chamador, para não revelar quais e-mails estão cadastrados.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await db.user.findUnique({ where: { email }, select: { id: true, name: true, email: true } });
  if (!user) return;

  const { token, tokenHash } = generateResetToken();
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    db.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS) },
    }),
  ]);

  const link = `${env().APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  await sendMail({
    to: user.email,
    subject: "Learnivity · Redefinição de senha",
    text: `Olá, ${user.name}!\n\nRecebemos um pedido para redefinir sua senha.\nAcesse o link abaixo (válido por 1 hora):\n\n${link}\n\nSe não foi você, ignore este e-mail.`,
    html: `<p>Olá, <strong>${escapeHtml(user.name)}</strong>!</p><p>Recebemos um pedido para redefinir sua senha. O link é válido por 1 hora:</p><p><a href="${link}">Redefinir minha senha</a></p><p>Se não foi você, ignore este e-mail.</p>`,
  });
}

export async function isResetTokenValid(token: string): Promise<boolean> {
  const record = await db.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
  return !!record && !record.usedAt && record.expiresAt > new Date();
}

export async function resetPassword(token: string, newPassword: string) {
  const record = await db.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!record || record.usedAt || record.expiresAt <= new Date()) {
    throw new AuthError("Este link de redefinição é inválido ou expirou. Solicite um novo.");
  }

  const passwordHash = await hashPassword(newPassword);
  await db.$transaction([
    db.user.update({
      where: { id: record.userId },
      data: { passwordHash, sessionVersion: { increment: 1 } }, // encerra sessões antigas
    }),
    db.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
