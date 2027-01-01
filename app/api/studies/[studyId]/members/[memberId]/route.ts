import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { calculateTerritoryArea } from "@/lib/scoring/calculate-territory-area";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";
import { studyRecordRepository } from "@/lib/repositories/study-record-repository";
import { problemRepository } from "@/lib/repositories/problem-repository";
import type { Member } from "@/types/study";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string; memberId: string }> }) {
  const { studyId, memberId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const [memberRow, records, problems] = await Promise.all([
    studyMemberRepository.findActiveMember(studyId, memberId),
    studyRecordRepository.findByStudyId(studyId),
    problemRepository.findByStudyId(studyId),
  ]);
  if (!memberRow) return failure(API_ERRORS.NOT_FOUND, "멤버를 찾을 수 없습니다.");

  const member = {
    githubId: memberRow.githubId,
    githubLogin: memberRow.user.githubLogin,
    studyId: memberRow.studyId,
    displayName: memberRow.displayName,
    role: memberRow.role,
    status: "ACTIVE",
    color: memberRow.color ?? undefined,
    joinedAt: memberRow.joinedAt.toISOString(),
  } satisfies Member;
  const memberRecords = records.filter((record) => record.memberId === memberId);
  return success({ member, area: calculateTerritoryArea(member, records, problems), records: memberRecords });
}
