import { prisma } from "@/lib/prisma";

export const studyMemberRepository = {
  findActiveByGithubId(githubId: string) {
    return prisma.studyMember.findFirst({ where: { githubId, status: "ACTIVE" }, include: { user: true } });
  },
  findActiveMembership(githubId: string, studyId: string) {
    return prisma.studyMember.findUnique({ where: { githubId_studyId: { githubId, studyId } }, include: { user: true } }).then((member) => member?.status === "ACTIVE" ? member : null);
  },
  findActiveByStudyId(studyId: string) {
    return prisma.studyMember.findMany({ where: { studyId, status: "ACTIVE" }, include: { user: true }, orderBy: { joinedAt: "asc" } });
  },
  findActiveMember(studyId: string, githubId: string) {
    return prisma.studyMember.findUnique({
      where: { githubId_studyId: { githubId, studyId } },
      include: { user: true },
    }).then((member) => member?.status === "ACTIVE" ? member : null);
  },
  markLeft(githubId: string, studyId: string) {
    return prisma.studyMember.update({ where: { githubId_studyId: { githubId, studyId } }, data: { status: "LEFT" } });
  },
  async manage(studyId: string, currentAdminId: string, targetMemberId: string, action: "KICK" | "TRANSFER_ADMIN") {
    return prisma.$transaction(async (tx) => {
      const target = await tx.studyMember.findUnique({ where: { githubId_studyId: { githubId: targetMemberId, studyId } } });
      if (!target || target.status !== "ACTIVE") return null;
      if (action === "KICK") return tx.studyMember.update({ where: { githubId_studyId: { githubId: targetMemberId, studyId } }, data: { status: "KICKED" } });
      await tx.studyMember.update({ where: { githubId_studyId: { githubId: currentAdminId, studyId } }, data: { role: "MEMBER" } });
      await tx.study.update({ where: { id: studyId }, data: { adminId: targetMemberId } });
      return tx.studyMember.update({ where: { githubId_studyId: { githubId: targetMemberId, studyId } }, data: { role: "ADMIN" } });
    });
  },
};
