import { useId } from "react";
import styles from "./Logo.module.css";

interface LogoProps {
  /** Exibe o nome "Learnivity" ao lado do símbolo. */
  withWordmark?: boolean;
  size?: number;
  className?: string;
}

/**
 * Logo Learnivity.
 * Símbolo: um "L" cuja base é uma barra de progresso, com um botão de play
 * encaixado — aprender (L) + vídeo (play) + progresso (barra).
 */
export function LogoMark({ size = 36 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`lg-bg-${id}`} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8B7BFF" />
          <stop offset="0.5" stopColor="#6A58FF" />
          <stop offset="1" stopColor="#2DD4BF" />
        </linearGradient>
        <linearGradient id={`lg-bar-${id}`} x1="11" y1="0" x2="31" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#lg-bg-${id})`} />
      <rect x="0.5" y="0.5" width="39" height="39" rx="10.5" stroke="white" strokeOpacity="0.18" />
      {/* haste do L */}
      <rect x="10" y="9" width="5" height="22" rx="2.5" fill="white" />
      {/* base do L = barra de progresso */}
      <rect x="10" y="26" width="21" height="5" rx="2.5" fill={`url(#lg-bar-${id})`} />
      {/* play */}
      <path
        d="M19.5 10.9c0-1.15 1.25-1.87 2.25-1.3l7.1 4.1c1 .58 1 2.02 0 2.6l-7.1 4.1c-1 .57-2.25-.15-2.25-1.3v-8.2Z"
        fill="white"
      />
    </svg>
  );
}

export function Logo({ withWordmark = true, size = 36, className }: LogoProps) {
  return (
    <span className={`${styles.logo} ${className ?? ""}`}>
      <LogoMark size={size} />
      {withWordmark && (
        <span className={styles.wordmark} style={{ fontSize: size * 0.56 }}>
          Learn<span className={styles.accent}>ivity</span>
        </span>
      )}
    </span>
  );
}
