import { invitationRepository } from "@/lib/repositories/invitation-repository";
import { studyMemberRepository } from "@/lib/repositories/study-member-repository";

export function hasActiveStudy(githubId: string) {
  return studyMemberRepository.findActiveByGithubId(githubId);
}

export function findPendingInvitation(code: string) {
  return invitationRepository.findPendingByCode(code);
}
