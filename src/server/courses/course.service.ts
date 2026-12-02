import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import {
  compareCourses,
  lessonStatus,
  overallPercent,
  summarizeCourse,
  type CourseProgressSummary,
  type LessonStatus,
} from "@/domain/progress";

/**
 * Consultas de cursos sempre RECORTADAS pelo usuário: o progresso carregado
 * vem exclusivamente de `progress where userId = <usuário da sessão>`.
 */

const progressSelect = (userId: string) => ({
  where: { userId },
  select: { videoProgress: true, completed: true, lastAccessedAt: true },
  take: 1,
});

export interface CourseListItem {
  id: string;
  title: string;
  description: string | null;
  summary: CourseProgressSummary;
}

export async function listCoursesForUser(userId: string): Promise<CourseListItem[]> {
  const courses = await db.course.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      description: true,
      lessons: { select: { id: true, progress: progressSelect(userId) } },
    },
  });

  return courses
    .map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      summary: summarizeCourse(c.lessons.map((l) => ({ progress: l.progress[0] ?? null }))),
    }))
    .sort(compareCourses);
}

export interface CourseLessonItem {
  id: string;
  title: string;
  order: number;
  duration: number | null;
  status: LessonStatus;
  videoProgress: number;
}

export interface CourseDetail {
  id: string;
  title: string;
  description: string | null;
  lessons: CourseLessonItem[];
  summary: CourseProgressSummary;
  /** Próxima aula sugerida: primeira não concluída (ou a primeira). */
  nextLessonId: string | null;
}

export async function getCourseForUser(userId: string, courseId: string): Promise<CourseDetail | null> {
  const course = await db.course.findFirst({
    where: { id: courseId, published: true },
    select: {
      id: true,
      title: true,
      description: true,
      lessons: {
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        select: { id: true, title: true, order: true, duration: true, progress: progressSelect(userId) },
      },
    },
  });
  if (!course) return null;

  const lessons = course.lessons.map((l) => {
    const progress = l.progress[0] ?? null;
    return {
      id: l.id,
      title: l.title,
      order: l.order,
      duration: l.duration,
      status: lessonStatus(progress),
      videoProgress: progress?.videoProgress ?? 0,
    };
  });

  const summary = summarizeCourse(course.lessons.map((l) => ({ progress: l.progress[0] ?? null })));
  const nextLessonId = (lessons.find((l) => l.status !== "COMPLETED") ?? lessons[0])?.id ?? null;

  return { id: course.id, title: course.title, description: course.description, lessons, summary, nextLessonId };
}

/** Recalcula o resumo de um único curso (usado após atualizar progresso). */
export async function getCourseSummary(
  userId: string,
  courseId: string,
  client: Prisma.TransactionClient = db,
): Promise<CourseProgressSummary> {
  const lessons = await client.lesson.findMany({
    where: { courseId },
    select: { progress: progressSelect(userId) },
  });
  return summarizeCourse(lessons.map((l) => ({ progress: l.progress[0] ?? null })));
}

export interface StudyStats {
  totalCourses: number;
  inProgressCourses: number;
  completedCourses: number;
  notStartedCourses: number;
  completedLessons: number;
  totalLessons: number;
  overallPercent: number;
}

export function computeStats(courses: CourseListItem[]): StudyStats {
  const summaries = courses.map((c) => c.summary);
  return {
    totalCourses: courses.length,
    inProgressCourses: summaries.filter((s) => s.status === "IN_PROGRESS").length,
    completedCourses: summaries.filter((s) => s.status === "COMPLETED").length,
    notStartedCourses: summaries.filter((s) => s.status === "NOT_STARTED").length,
    completedLessons: summaries.reduce((a, s) => a + s.completedLessons, 0),
    totalLessons: summaries.reduce((a, s) => a + s.totalLessons, 0),
    overallPercent: overallPercent(summaries),
  };
}
