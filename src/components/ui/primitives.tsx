import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Circle, CircleDashed, Info, PlayCircle } from "lucide-react";
import type { CourseStatus, LessonStatus } from "@/domain/progress";
import styles from "./primitives.module.css";

/* ------------------------------------------------------------------ Card */
export function Card({
  children,
  className,
  interactive,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  as?: "div" | "section" | "article" | "aside";
}) {
  return <Tag className={[styles.card, interactive && styles.interactive, className].filter(Boolean).join(" ")}>{children}</Tag>;
}

/* ----------------------------------------------------------- StatusBadge */
const STATUS_META: Record<LessonStatus | CourseStatus, { label: string; tone: string; icon: ReactNode }> = {
  NOT_STARTED: { label: "Não iniciado", tone: styles.toneNeutral, icon: <Circle /> },
  IN_PROGRESS: { label: "Em andamento", tone: styles.toneBrand, icon: <PlayCircle /> },
  COMPLETED: { label: "Concluído", tone: styles.toneSuccess, icon: <CheckCircle2 /> },
};

export function StatusBadge({
  status,
  labels,
}: {
  status: LessonStatus | CourseStatus;
  /** Rótulos alternativos (ex.: "Concluída" para aulas). */
  labels?: Partial<Record<LessonStatus, string>>;
}) {
  const meta = STATUS_META[status];
  return (
    <span className={`${styles.badge} ${meta.tone}`}>
      {meta.icon}
      {labels?.[status] ?? meta.label}
    </span>
  );
}

export const LESSON_LABELS: Partial<Record<LessonStatus, string>> = {
  NOT_STARTED: "Não iniciada",
  COMPLETED: "Concluída",
};

/* ---------------------------------------------------------------- Avatar */
export function Avatar({ name, src, size = 40 }: { name: string; src?: string | null; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- URL externa arbitrária definida pelo usuário
        <img src={src} alt={name} referrerPolicy="no-referrer" />
      ) : (
        <span aria-hidden>{initials || "?"}</span>
      )}
    </span>
  );
}

/* ----------------------------------------------------------------- Alert */
export function Alert({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "success" | "danger" | "warning";
  title?: string;
  children?: ReactNode;
}) {
  const Icon = tone === "success" ? CheckCircle2 : tone === "info" ? Info : AlertCircle;
  return (
    <div className={`${styles.alert} ${styles[`alert_${tone}`]}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon />
      <div>
        {title && <strong>{title}</strong>}
        {children && <div className={styles.alertBody}>{children}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ EmptyState */
export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}>{icon ?? <CircleDashed />}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

/* -------------------------------------------------------------- Skeleton */
export function Skeleton({ width, height = 16, radius }: { width?: number | string; height?: number | string; radius?: number }) {
  return <span className={styles.skeleton} style={{ width: width ?? "100%", height, borderRadius: radius }} aria-hidden />;
}
