import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { isDateString, kstToday } from "@/lib/date";
import type { StudyRecord } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { problemRepository } from "@/lib/repositories/problem-repository";
import { recommendationRepository } from "@/lib/repositories/recommendation-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  return success(await studyRecordRepository.findByStudyId(studyId));
}

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const body = await request.json() as Partial<StudyRecord>;
  if (!body.problemId || !body.studyLevel) return failure(API_ERRORS.INVALID_INPUT, "문제와 학습 단계는 필수입니다.");
  if (!await problemRepository.findById(studyId, body.problemId)) return failure(API_ERRORS.NOT_FOUND, "문제가 없습니다.");
  const today = kstToday();
  if (body.solvedDate !== undefined && (!isDateString(body.solvedDate) || body.solvedDate > today)) return failure(API_ERRORS.INVALID_INPUT, "푼 날은 오늘까지만 선택할 수 있습니다.");
  const record: StudyRecord = { id: crypto.randomUUID(), memberId: result.user.id, problemId: body.problemId, studyLevel: body.studyLevel, solutionUrl: body.solutionUrl, proofMemo: body.proofMemo, codePath: body.codePath, recordedAt: new Date().toISOString(), solvedDate: body.solvedDate ?? today, isRetry: body.isRetry ?? false };
  const saved = await studyRecordRepository.create(studyId, record);
  await recommendationRepository.pullForward(studyId, result.user.id, body.problemId, record.solvedDate ?? today);
  return success(saved, { status: 201 });
}
