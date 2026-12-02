import "server-only";
import { db } from "@/server/db";
import { extractDriveFileId } from "@/domain/google-drive";
import { lessonStatus, type LessonStatus } from "@/domain/progress";

export interface LessonNeighbor {
  id: string;
  title: string;
  order: number;
}

export interface LessonView {
  id: string;
  title: string;
  description: string | null;
  order: number;
  duration: number | null;
  driveFileId: string | null;
  course: { id: string; title: string; totalLessons: number };
  /** Posição da aula na lista (1-based), independente do campo `order`. */
  position: number;
  previous: LessonNeighbor | null;
  next: LessonNeighbor | null;
  progress: { videoProgress: number; completed: boolean; completedAt: Date | null; status: LessonStatus };
}

/** Carrega uma aula para reprodução, com o progresso do PRÓPRIO usuário. */
export async function getLessonForUser(userId: string, courseId: string, lessonId: string): Promise<LessonView | null> {
  const course = await db.course.findFirst({
    where: { id: courseId, published: true },
    select: {
      id: true,
      title: true,
      lessons: {
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: { id: true, title: true, order: true },
      },
    },
  });
  if (!course) return null;

  const index = course.lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) return null;

  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    select: {
      id: true,
      title: true,
      description: true,
      order: true,
      duration: true,
      videoUrl: true,
      progress: { where: { userId }, select: { videoProgress: true, completed: true, completedAt: true }, take: 1 },
    },
  });
  if (!lesson) return null;

  const progress = lesson.progress[0] ?? null;

  return {
    id: lesson.id,
    title: lesson.title,
    description: lesson.description,
    order: lesson.order,
    duration: lesson.duration,
    driveFileId: extractDriveFileId(lesson.videoUrl),
    course: { id: course.id, title: course.title, totalLessons: course.lessons.length },
    position: index + 1,
    previous: course.lessons[index - 1] ?? null,
    next: course.lessons[index + 1] ?? null,
    progress: {
      videoProgress: progress?.videoProgress ?? 0,
      completed: progress?.completed ?? false,
      completedAt: progress?.completedAt ?? null,
      status: lessonStatus(progress),
    },
  };
}

/** Informações mínimas para o proxy de vídeo (sem dados de usuário). */
export async function getLessonVideoSource(lessonId: string): Promise<string | null> {
  const lesson = await db.lesson.findFirst({
    where: { id: lessonId, course: { published: true } },
    select: { videoUrl: true },
  });
  return lesson ? extractDriveFileId(lesson.videoUrl) : null;
}
