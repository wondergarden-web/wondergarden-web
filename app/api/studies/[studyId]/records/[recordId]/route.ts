import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { isDateString, kstToday } from "@/lib/date";
import type { StudyRecord } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { getRecordDetail } from "@/lib/services/study-detail-service";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";

async function findRecord(studyId: string, recordId: string) {
  return { record: await getRecordDetail(studyId, recordId) };
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ studyId: string; recordId: string }> },
) {
  const { studyId, recordId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const { record } = await findRecord(studyId, recordId);
  if (!record) return failure(API_ERRORS.NOT_FOUND, "풀이 기록이 없습니다.");
  return success(record);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ studyId: string; recordId: string }> },
) {
  const { studyId, recordId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const { record } = await findRecord(studyId, recordId);
  if (!record) return failure(API_ERRORS.NOT_FOUND, "풀이 기록이 없습니다.");
  if (record.memberId !== result.user.id) return failure(API_ERRORS.FORBIDDEN, "본인의 기록만 수정할 수 있습니다.");

  const body = await request.json() as Partial<StudyRecord>;
  if (body.solvedDate !== undefined && (!isDateString(body.solvedDate) || body.solvedDate > kstToday())) return failure(API_ERRORS.INVALID_INPUT, "푼 날은 오늘까지만 선택할 수 있습니다.");
  const updated: StudyRecord = {
    ...record,
    studyLevel: body.studyLevel ?? record.studyLevel,
    solutionUrl: body.solutionUrl ?? record.solutionUrl,
    codePath: body.codePath ?? record.codePath,
    proofMemo: body.proofMemo ?? record.proofMemo,
    solvedDate: body.solvedDate ?? record.solvedDate,
    isRetry: body.isRetry ?? record.isRetry,
  };
  const saved = await studyRecordRepository.update(studyId, recordId, updated);
  return success(saved ?? updated);
}
