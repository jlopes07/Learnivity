/**
 * =============================================================================
 * Regras de negócio de PROGRESSO — fonte única da verdade.
 * -----------------------------------------------------------------------------
 * Módulo puro (sem banco, sem React). Pode ser importado pelo servidor (que
 * é quem DECIDE) e pelo cliente (apenas para exibir indicadores visuais).
 * =============================================================================
 */

/** Fração do vídeo que, ao ser atingida, conclui a aula automaticamente. */
export const COMPLETION_THRESHOLD = 0.8;

export type LessonStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
export type CourseStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

/** Recorte mínimo do progresso de uma aula necessário às regras. */
export interface LessonProgressSnapshot {
  videoProgress: number;
  completed: boolean;
  lastAccessedAt?: Date | null;
}

/** Posição (em segundos) que corresponde ao limiar de conclusão. */
export function completionPoint(durationSeconds: number): number {
  return durationSeconds * COMPLETION_THRESHOLD;
}

/** Fração assistida (0–1) com base na posição real do vídeo. */
export function watchedRatio(positionSeconds: number, durationSeconds: number | null | undefined): number {
  if (!durationSeconds || durationSeconds <= 0) return 0;
  return Math.min(1, Math.max(0, positionSeconds / durationSeconds));
}

/** Indica se uma posição atinge o limiar de conclusão. */
export function reachesThreshold(positionSeconds: number, durationSeconds: number | null | undefined): boolean {
  if (!durationSeconds || durationSeconds <= 0) return false;
  return positionSeconds >= completionPoint(durationSeconds);
}

/**
 * Decide se uma atualização de posição deve concluir a aula AUTOMATICAMENTE.
 *
 * A conclusão acontece quando a posição *cruza* o limiar de 80%
 * (posição anterior < 80% e nova posição ≥ 80%). Isso garante que:
 *  - abrir a página não conclui nada (não há posição nova);
 *  - o tempo com a página aberta é irrelevante (só a posição do vídeo conta);
 *  - ao "Desmarcar aula assistida", a aula NÃO é reconcluída sozinha só
 *    porque a posição salva já estava acima de 80% — o usuário precisa
 *    voltar no vídeo e atingir o limiar de novo (ou usar o botão manual).
 */
export function shouldAutoComplete(params: {
  alreadyCompleted: boolean;
  previousPosition: number;
  newPosition: number;
  duration: number | null | undefined;
}): boolean {
  const { alreadyCompleted, previousPosition, newPosition, duration } = params;
  if (alreadyCompleted) return false;
  return !reachesThreshold(previousPosition, duration) && reachesThreshold(newPosition, duration);
}

/** Status visual de uma aula. */
export function lessonStatus(progress: LessonProgressSnapshot | null | undefined): LessonStatus {
  if (!progress) return "NOT_STARTED";
  if (progress.completed) return "COMPLETED";
  if (progress.videoProgress > 0) return "IN_PROGRESS";
  return "NOT_STARTED";
}

/** Uma aula conta como "iniciada" quando há posição salva ou conclusão. */
export function isLessonStarted(progress: LessonProgressSnapshot | null | undefined): boolean {
  return lessonStatus(progress) !== "NOT_STARTED";
}

export interface CourseProgressSummary {
  totalLessons: number;
  completedLessons: number;
  startedLessons: number;
  /** Porcentagem inteira 0–100, baseada exclusivamente em aulas concluídas. */
  percent: number;
  status: CourseStatus;
  lastAccessedAt: Date | null;
}

/**
 * Calcula o progresso de um curso a partir do progresso de cada aula.
 * `lessons` deve conter TODAS as aulas do curso (com ou sem progresso).
 */
export function summarizeCourse(lessons: Array<{ progress: LessonProgressSnapshot | null }>): CourseProgressSummary {
  const totalLessons = lessons.length;
  let completedLessons = 0;
  let startedLessons = 0;
  let lastAccessedAt: Date | null = null;

  for (const { progress } of lessons) {
    if (progress?.completed) completedLessons++;
    if (isLessonStarted(progress)) {
      startedLessons++;
      const accessed = progress?.lastAccessedAt ?? null;
      if (accessed && (!lastAccessedAt || accessed > lastAccessedAt)) lastAccessedAt = accessed;
    }
  }

  const percent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

  let status: CourseStatus = "NOT_STARTED";
  if (totalLessons > 0 && completedLessons === totalLessons) status = "COMPLETED";
  else if (startedLessons > 0) status = "IN_PROGRESS";

  return { totalLessons, completedLessons, startedLessons, percent, status, lastAccessedAt };
}

const STATUS_RANK: Record<CourseStatus, number> = {
  IN_PROGRESS: 0,
  NOT_STARTED: 1,
  COMPLETED: 2,
};

/**
 * Ordenação da listagem de cursos:
 *  1. Em andamento (mais recentemente acessados primeiro)
 *  2. Não iniciados
 *  3. Concluídos (mais recentemente acessados primeiro)
 */
export function compareCourses<T extends { title: string; summary: CourseProgressSummary }>(a: T, b: T): number {
  const rank = STATUS_RANK[a.summary.status] - STATUS_RANK[b.summary.status];
  if (rank !== 0) return rank;

  const aTime = a.summary.lastAccessedAt?.getTime() ?? 0;
  const bTime = b.summary.lastAccessedAt?.getTime() ?? 0;
  if (aTime !== bTime) return bTime - aTime;

  return a.title.localeCompare(b.title, "pt-BR");
}

/** Progresso geral do usuário: aulas concluídas / total de aulas disponíveis. */
export function overallPercent(summaries: CourseProgressSummary[]): number {
  const total = summaries.reduce((acc, s) => acc + s.totalLessons, 0);
  const done = summaries.reduce((acc, s) => acc + s.completedLessons, 0);
  return total === 0 ? 0 : Math.round((done / total) * 100);
}
