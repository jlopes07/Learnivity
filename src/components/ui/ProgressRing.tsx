import { useId } from "react";
import styles from "./ProgressRing.module.css";

interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  caption?: string;
}

/** Anel de progresso circular (usado no resumo geral). */
export function ProgressRing({ value, size = 132, stroke = 11, caption }: ProgressRingProps) {
  const id = useId().replace(/:/g, "");
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);

  return (
    <div className={styles.ring} style={{ width: size, height: size }} role="img" aria-label={`${pct}% concluído`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={`ring-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B7BFF" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} fill="none" />
        <circle
          className={styles.value}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#ring-${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className={styles.center}>
        <strong>{pct}%</strong>
        {caption && <span>{caption}</span>}
      </div>
    </div>
  );
}
