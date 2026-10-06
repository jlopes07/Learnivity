import styles from "./ProgressBar.module.css";

interface ProgressBarProps {
  /** 0–100 */
  value: number;
  size?: "sm" | "md" | "lg";
  /** Exibe o rótulo com a porcentagem ao lado da barra. */
  showLabel?: boolean;
  /** Posição (0–100) de um marcador opcional — ex.: limiar de 80%. */
  marker?: number;
  tone?: "brand" | "success";
  label?: string;
  className?: string;
}

/** Barra de progresso acessível. Fica verde automaticamente em 100%. */
export function ProgressBar({ value, size = "md", showLabel, marker, tone, label, className }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const resolvedTone = tone ?? (pct >= 100 ? "success" : "brand");
  return (
    <div className={`${styles.wrapper} ${className ?? ""}`}>
      <div
        className={`${styles.track} ${styles[size]}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={label ?? "Progresso"}
      >
        <div className={`${styles.fill} ${styles[resolvedTone]}`} style={{ width: `${pct}%` }} />
        {marker !== undefined && (
          <span className={styles.marker} style={{ left: `${marker}%` }} title={`${marker}%`} aria-hidden />
        )}
      </div>
      {showLabel && <span className={styles.label}>{pct}%</span>}
    </div>
  );
}
