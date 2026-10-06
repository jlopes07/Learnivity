import type { ComponentProps, ReactNode } from "react";
import styles from "./Field.module.css";

interface FieldShellProps {
  label: string;
  name: string;
  error?: string;
  hint?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
}

type InputFieldProps = FieldShellProps & Omit<ComponentProps<"input">, "name">;

/** Campo de formulário com rótulo, ícone opcional, dica e erro acessível. */
export function Field({ label, name, error, hint, icon, id, className, ...rest }: InputFieldProps) {
  const inputId = id ?? `field-${name}`;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={`${styles.field} ${className ?? ""}`}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={`${styles.control} ${error ? styles.invalid : ""}`}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <input
          id={inputId}
          name={name}
          className={styles.input}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      </div>
      {error ? (
        <p id={`${inputId}-error`} className={styles.error} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type TextAreaFieldProps = FieldShellProps & Omit<ComponentProps<"textarea">, "name">;

export function TextAreaField({ label, name, error, hint, id, className, ...rest }: TextAreaFieldProps) {
  const inputId = id ?? `field-${name}`;
  return (
    <div className={`${styles.field} ${className ?? ""}`}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={`${styles.control} ${error ? styles.invalid : ""}`}>
        <textarea
          id={inputId}
          name={name}
          className={`${styles.input} ${styles.textarea}`}
          aria-invalid={!!error || undefined}
          {...rest}
        />
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className={styles.hint}>{hint}</p>
      ) : null}
    </div>
  );
}

type SelectFieldProps = FieldShellProps & Omit<ComponentProps<"select">, "name">;

export function SelectField({ label, name, error, hint, id, className, children, ...rest }: SelectFieldProps) {
  const inputId = id ?? `field-${name}`;
  return (
    <div className={`${styles.field} ${className ?? ""}`}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={`${styles.control} ${error ? styles.invalid : ""}`}>
        <select id={inputId} name={name} className={`${styles.input} ${styles.select}`} {...rest}>
          {children}
        </select>
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className={styles.hint}>{hint}</p>
      ) : null}
    </div>
  );
}
