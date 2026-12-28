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
      const member = await tx.studyMember.create({ data: { githubId: input.githubId, studyId: invitation.studyId, displayName: input.displayName, color: input.color, role: "MEMBER", status: "ACTIVE", joinedAt: new Date() } });
      await tx.invitation.update({ where: { code: input.code }, data: { status: "ACCEPTED", acceptedBy: input.githubId } });
      return member;
    });
  },
};
