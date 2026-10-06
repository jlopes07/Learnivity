"use server";

import { redirect } from "next/navigation";
import {
  fieldErrors,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/domain/validation";
import { type FormState, formValues } from "@/lib/form-state";
import { AuthError, authenticate, registerUser, requestPasswordReset, resetPassword } from "./auth.service";
import { createSession, destroySession } from "./session";

/** Aceita apenas caminhos internos para evitar open-redirect. */
function safeNext(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw : "";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

const GENERIC_ERROR = "Não foi possível concluir agora. Tente novamente em instantes.";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  try {
    const user = await authenticate(parsed.data.email, parsed.data.password);
    await createSession(user.id, user.sessionVersion);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : GENERIC_ERROR, values };
  }
  redirect(safeNext(formData.get("next")));
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  try {
    const user = await registerUser(parsed.data);
    await createSession(user.id, user.sessionVersion);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : GENERIC_ERROR, values };
  }
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function forgotPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  try {
    await requestPasswordReset(parsed.data.email);
  } catch (e) {
    console.error("[auth] falha ao solicitar redefinição", e);
    return { error: GENERIC_ERROR, values };
  }
  return {
    success: "Se houver uma conta com este e-mail, você receberá um link para redefinir a senha em instantes.",
  };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  try {
    await resetPassword(parsed.data.token, parsed.data.password);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : GENERIC_ERROR };
  }
  redirect("/login?reset=1");
}
