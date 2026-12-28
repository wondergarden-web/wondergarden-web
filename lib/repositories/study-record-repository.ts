import { prisma } from "@/lib/prisma";
import type { StudyRecord } from "@/types/study";

export const studyRecordRepository = {
  async create(studyId: string, data: StudyRecord) {
    await prisma.studyRecord.create({ data: { id: data.id, studyId, memberId: data.memberId, problemId: data.problemId, studyLevel: data.studyLevel, solutionUrl: data.solutionUrl, proofMemo: data.proofMemo, codePath: data.codePath, recordedAt: new Date(data.recordedAt), solvedDate: data.solvedDate ?? data.recordedAt.slice(0, 10), isRetry: data.isRetry } });
    return data;
  },
  async findByStudyId(studyId: string): Promise<StudyRecord[]> {
    const rows = await prisma.studyRecord.findMany({ where: { studyId }, orderBy: { recordedAt: "asc" } });
    return rows.map((row) => ({ id: row.id, memberId: row.memberId, problemId: row.problemId, studyLevel: row.studyLevel, solutionUrl: row.solutionUrl ?? undefined, proofMemo: row.proofMemo ?? undefined, codePath: row.codePath ?? undefined, recordedAt: row.recordedAt.toISOString(), solvedDate: row.solvedDate ?? row.recordedAt.toISOString().slice(0, 10), isRetry: row.isRetry }));
  },
  async findById(studyId: string, id: string): Promise<StudyRecord | null> {
    const row = await prisma.studyRecord.findFirst({ where: { studyId, id } });
    return row ? { id: row.id, memberId: row.memberId, problemId: row.problemId, studyLevel: row.studyLevel, solutionUrl: row.solutionUrl ?? undefined, proofMemo: row.proofMemo ?? undefined, codePath: row.codePath ?? undefined, recordedAt: row.recordedAt.toISOString(), solvedDate: row.solvedDate ?? row.recordedAt.toISOString().slice(0, 10), isRetry: row.isRetry } : null;
  },
  async update(studyId: string, id: string, data: Partial<Pick<StudyRecord, "studyLevel" | "solutionUrl" | "proofMemo" | "codePath" | "isRetry">>) {
    const result = await prisma.studyRecord.updateMany({ where: { id, studyId }, data: { studyLevel: data.studyLevel, solutionUrl: data.solutionUrl, proofMemo: data.proofMemo, codePath: data.codePath, isRetry: data.isRetry } });
    if (result.count === 0) return null;
    return this.findById(studyId, id);
  },
};
