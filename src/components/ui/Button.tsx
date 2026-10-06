import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
}

export function buttonClass({
  variant = "primary",
  size = "md",
  fullWidth,
  className,
}: Pick<BaseProps, "variant" | "size" | "fullWidth"> & { className?: string }) {
  return [styles.button, styles[variant], styles[size], fullWidth && styles.full, className].filter(Boolean).join(" ");
}

type ButtonProps = BaseProps & ComponentProps<"button">;

export function Button({
  variant,
  size,
  loading,
  icon,
  iconRight,
  fullWidth,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={buttonClass({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className={styles.spinner} aria-hidden /> : icon}
      {children && <span>{children}</span>}
      {!loading && iconRight}
    </button>
  );
}

type ButtonLinkProps = BaseProps & ComponentProps<typeof Link>;

export function ButtonLink({ variant, size, icon, iconRight, fullWidth, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass({ variant, size, fullWidth, className })} {...rest}>
      {icon}
      {children && <span>{children}</span>}
      {iconRight}
    </Link>
  );
}
