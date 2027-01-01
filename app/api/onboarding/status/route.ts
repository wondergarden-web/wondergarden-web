import { failure, success } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/require-user";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

// 온보딩
export async function GET() {
  const result = await requireUser();
  if ("error" in result) return result.error;
  const member = await studyMemberRepository.findActiveByGithubId(result.user.id);
  return success({ isRegistered: Boolean(member), studyId: member?.studyId ?? null, needsOnboarding: !member });
}
