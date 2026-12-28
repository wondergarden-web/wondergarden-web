import { prisma } from "@/lib/prisma";

export const invitationRepository = {
  findByStudyId(studyId: string) {
    return prisma.invitation.findMany({ where: { studyId }, orderBy: { expiresAt: "desc" } });
  },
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
      // 나갔던 멤버가 다시 초대받으면 전에 쓰던 자리를 되살립니다.
      const profile = { displayName: input.displayName, color: input.color, role: "MEMBER" as const, status: "ACTIVE" as const, joinedAt: new Date() };
      const member = await tx.studyMember.upsert({
        where: { githubId_studyId: { githubId: input.githubId, studyId: invitation.studyId } },
        update: profile,
        create: { githubId: input.githubId, studyId: invitation.studyId, ...profile },
      });
      await tx.invitation.update({ where: { code: input.code }, data: { status: "ACCEPTED", acceptedBy: input.githubId } });
      return member;
    });
  },
};
