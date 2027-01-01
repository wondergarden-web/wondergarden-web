import { auth } from "@/auth";
import { readData } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member, Study } from "@/types/study";
import { requireStudyAdmin } from "@/lib/auth/require-study-admin";
import { studyRepository } from "@/lib/repositories/study-repository";

// 현재 로그인 사용자가 속한 스터디만 조회하기
export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const { studyId } = await params;
  const members = await readData<Member[]>("members.json", []);
  const member = members.find((item) => item.githubId === session.user.id && item.studyId === studyId && item.status === "ACTIVE");
  if (!member) return failure(API_ERRORS.FORBIDDEN, "가입된 스터디만 조회할 수 있습니다.");
  const study = await readData<Study | null>(`studies/${studyId}.json`, null);
  if (!study) return failure(API_ERRORS.NOT_FOUND);
  return success({ study, member });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyAdmin(studyId);
  if ("error" in result) return result.error;
  const study = await studyRepository.findById(studyId);
  if (!study) return failure(API_ERRORS.NOT_FOUND);
  await studyRepository.delete(studyId);
  return success({ deleted: true, studyId });
}
