import { prisma } from "@/lib/prisma";
import type { Problem } from "@/types/study";

function toProblem(row: Awaited<ReturnType<typeof prisma.problem.findFirst>>): Problem | null {
  if (!row) return null;
  return { id: row.id, title: row.title, url: row.url, normalizedUrl: row.normalizedUrl, platform: row.platform ?? undefined, algorithmTypes: row.algorithmTypes as Problem["algorithmTypes"], difficulty: row.difficulty ?? undefined, difficultyScore: row.difficultyScore ?? undefined, isCommon: row.isCommon, createdBy: row.createdBy, date: row.date, dueDate: row.isCommon ? (row.dueDate ?? undefined) : undefined };
}

export const problemRepository = {
  async findByStudyId(studyId: string) {
    const rows = await prisma.problem.findMany({ where: { studyId }, orderBy: [{ date: "asc" }, { id: "asc" }] });
    return rows.map((row) => toProblem(row)).filter((row): row is Problem => row !== null);
  },
  async findByNormalizedUrl(studyId: string, normalizedUrl: string) {
    return toProblem(await prisma.problem.findFirst({ where: { studyId, normalizedUrl } }));
  },
  async findById(studyId: string, id: string) {
    return toProblem(await prisma.problem.findFirst({ where: { studyId, id } }));
  },
  async countCommonByDate(studyId: string, date: string) {
    return prisma.problem.count({ where: { studyId, date, isCommon: true } });
  },
  async create(studyId: string, problem: Problem) {
    await prisma.problem.create({ data: { id: problem.id, studyId, title: problem.title, url: problem.url, normalizedUrl: problem.normalizedUrl, platform: problem.platform, algorithmTypes: problem.algorithmTypes, difficulty: problem.difficulty, difficultyScore: problem.difficultyScore, isCommon: problem.isCommon, createdBy: problem.createdBy, date: problem.date, dueDate: problem.dueDate } });
    return problem;
  },
};
