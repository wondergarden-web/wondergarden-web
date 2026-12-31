import { prisma } from "@/lib/prisma";

export const invitationRepository = {
  findPendingByCode(code: string) {
    return prisma.invitation.findFirst({ where: { code, status: "PENDING", expiresAt: { gt: new Date() } } });
  },
  cancel(code: string) {
    return prisma.invitation.update({ where: { code }, data: { status: "CANCELLED" } });
  },
  reissue(code: string, studyId: string, createdBy: string) {
    return prisma.$transaction(async (tx) => {
      const current = await tx.invitation.findFirst({ where: { code, studyId, status: "PENDING" } });
      if (!current) return null;
      await tx.invitation.update({ where: { code }, data: { status: "CANCELLED" } });
      return tx.invitation.create({ data: { code: `WG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, studyId, createdBy, expiresAt: new Date(Date.now() + 7 * 86400000), status: "PENDING" } });
    });
  },
  create(input: { code: string; studyId: string; createdBy: string; expiresAt: Date }) {
    return prisma.invitation.create({ data: { ...input, status: "PENDING" } });
  },
  async accept(input: { code: string; githubId: string; githubLogin: string; displayName: string; color: string }) {
    return prisma.$transaction(async (tx) => {
      const invitation = await tx.invitation.findFirst({ where: { code: input.code, status: "PENDING", expiresAt: { gt: new Date() } } });
      if (!invitation) return null;
      await tx.user.upsert({ where: { githubId: input.githubId }, update: { githubLogin: input.githubLogin, name: input.displayName }, create: { githubId: input.githubId, githubLogin: input.githubLogin, name: input.displayName } });
      const member = await tx.studyMember.create({ data: { githubId: input.githubId, studyId: invitation.studyId, displayName: input.displayName, color: input.color, role: "MEMBER", status: "ACTIVE", joinedAt: new Date() } });
      // 초대 링크는 만료되거나 관리자가 취소할 때까지 여러 사용자가 재사용합니다.
      // 가입자 정보는 StudyMember의 복합 키로 관리하므로 초대 자체를 소진시키지 않습니다.
      return member;
    });
  },
};
