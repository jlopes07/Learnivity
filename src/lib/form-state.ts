/** Estado padrão retornado pelas Server Actions de formulário. */
export interface FormState {
  /** Mensagem de erro geral, amigável ao usuário. */
  error?: string;
  /** Erros por campo. */
  fieldErrors?: Record<string, string>;
  /** Mensagem de sucesso. */
  success?: string;
  /** Valores enviados (para repopular o formulário após erro). Nunca inclui senhas. */
  values?: Record<string, string>;
}

export const initialFormState: FormState = {};

/** Lê os campos de texto de um FormData, excluindo campos sensíveis. */
export function formValues(formData: FormData, exclude: string[] = []): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !exclude.includes(key) && !/password/i.test(key)) out[key] = value;
  }
  return out;
}
