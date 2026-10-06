import { z } from "zod";
import { isValidDriveUrl } from "./google-drive";

/**
 * Esquemas de validação compartilhados (servidor valida SEMPRE; o cliente
 * pode reutilizá-los para feedback imediato).
 */

const email = z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(254);

export const passwordSchema = z
  .string()
  .min(8, "A senha deve ter pelo menos 8 caracteres.")
  .max(128, "A senha deve ter no máximo 128 caracteres.")
  .regex(/[A-Za-z]/, "A senha deve conter ao menos uma letra.")
  .regex(/[0-9]/, "A senha deve conter ao menos um número.");

const name = z.string().trim().min(2, "Informe seu nome (mínimo 2 caracteres).").max(80, "Nome muito longo.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Informe sua senha.").max(128),
});

export const registerSchema = z
  .object({
    name,
    email,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem.",
  });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20).max(200),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem.",
  });

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "Use uma URL https:// válida.")
  .transform((v) => (v === "" ? null : v));

export const profileSchema = z.object({
  name,
  email,
  profileImage: optionalHttpsUrl,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Informe a senha atual."),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem.",
  });

export const courseSchema = z.object({
  title: z.string().trim().min(3, "Título muito curto.").max(120),
  description: z
    .string()
    .trim()
    .max(1000, "Descrição muito longa.")
    .transform((v) => (v === "" ? null : v)),
  published: z.boolean(),
});

export const lessonSchema = z.object({
  courseId: z.string().min(1, "Selecione o curso."),
  title: z.string().trim().min(2, "Título muito curto.").max(160),
  videoUrl: z
    .string()
    .trim()
    .refine(isValidDriveUrl, "Informe um link válido de arquivo do Google Drive (https://drive.google.com/file/d/...)."),
  order: z.coerce.number().int("A ordem deve ser um número inteiro.").min(1, "A ordem começa em 1.").max(10000),
  /** Duração opcional informada em minutos (aceita decimais, ex.: 12.5). */
  durationMinutes: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v.replace(",", "."))))
    .refine((v) => v === null || (Number.isFinite(v) && v > 0 && v <= 24 * 60), "Duração inválida (em minutos)."),
});

export const progressUpdateSchema = z.object({
  position: z.number().finite().min(0).max(24 * 60 * 60),
  duration: z.number().finite().positive().max(24 * 60 * 60).optional(),
});

/** Converte erros do Zod em { campo: mensagem } para exibir nos formulários. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
