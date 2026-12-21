import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member, Problem, StudyRecord } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const members = await readJson<Member[]>("members.json", []);
  return success(await readJson<StudyRecord[]>(`records/${studyId}.json`, []));
}

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const members = await readJson<Member[]>("members.json", []);
  const body = await request.json() as Partial<StudyRecord>;
  if (!body.problemId || !body.studyLevel) return failure(API_ERRORS.INVALID_INPUT, "문제와 학습 단계는 필수입니다.");
  const problems = await readJson<Problem[]>(`problems/${studyId}.json`, []);
  if (!problems.some((problem) => problem.id === body.problemId)) return failure(API_ERRORS.NOT_FOUND, "문제가 없습니다.");
  const records = await readJson<StudyRecord[]>(`records/${studyId}.json`, []);
  const record: StudyRecord = { id: crypto.randomUUID(), memberId: result.user.id, problemId: body.problemId, studyLevel: body.studyLevel, solutionUrl: body.solutionUrl, codePath: body.codePath, recordedAt: new Date().toISOString(), isRetry: body.isRetry ?? false };
  await writeJson(`records/${studyId}.json`, [...records, record], `feat: add study record ${record.id}`);
  return success(record, { status: 201 });
}
