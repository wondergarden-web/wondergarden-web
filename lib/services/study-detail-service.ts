import { problemRepository } from "@/lib/repositories/problem-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";

export async function getProblemDetail(studyId: string, problemId: string) {
  const [problem, records] = await Promise.all([
    problemRepository.findById(studyId, problemId),
    studyRecordRepository.findByStudyId(studyId),
  ]);
  if (!problem) return null;
  return { problem, records: records.filter((record) => record.problemId === problemId) };
}

export function getRecordDetail(studyId: string, recordId: string) {
  return studyRecordRepository.findById(studyId, recordId);
}
