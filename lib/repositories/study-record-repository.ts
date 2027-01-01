import { prisma } from "@/lib/prisma";
import type { StudyRecord } from "@/types/study";

export const studyRecordRepository = {
  async findByStudyId(studyId: string): Promise<StudyRecord[]> {
    const rows = await prisma.studyRecord.findMany({ where: { studyId }, orderBy: { recordedAt: "asc" } });
    return rows.map((row) => ({ id: row.id, memberId: row.memberId, problemId: row.problemId, studyLevel: row.studyLevel, solutionUrl: row.solutionUrl ?? undefined, codePath: row.codePath ?? undefined, recordedAt: row.recordedAt.toISOString(), isRetry: row.isRetry }));
  },
};
