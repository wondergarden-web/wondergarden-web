import { readData, writeData } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { StudyRecord } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";

async function findRecord(studyId: string, recordId: string) {
  const records = await readData<StudyRecord[]>(`records/${studyId}.json`, []);
  return { records, record: records.find((item) => item.id === recordId) };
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
  const { records, record } = await findRecord(studyId, recordId);
  if (!record) return failure(API_ERRORS.NOT_FOUND, "풀이 기록이 없습니다.");
  if (record.memberId !== result.user.id) return failure(API_ERRORS.FORBIDDEN, "본인의 기록만 수정할 수 있습니다.");

  const body = await request.json() as Partial<StudyRecord>;
  const updated: StudyRecord = {
    ...record,
    studyLevel: body.studyLevel ?? record.studyLevel,
    solutionUrl: body.solutionUrl ?? record.solutionUrl,
    codePath: body.codePath ?? record.codePath,
    isRetry: body.isRetry ?? record.isRetry,
  };
  await writeData(
    `records/${studyId}.json`,
    records.map((item) => (item.id === recordId ? updated : item)),
    `feat: update study record ${recordId}`,
  );
  return success(updated);
}
