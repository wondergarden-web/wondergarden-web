import { prisma } from "@/lib/prisma";
import type { Member } from "@/types/study";
import type { Prisma } from "@prisma/client";

type StudyMemberWithUser = Prisma.StudyMemberGetPayload<{ include: { user: true } }>;

function toMember(row: StudyMemberWithUser): Member | null {
  if (!row?.user) return null;
  if (row.status !== "ACTIVE" && row.status !== "KICKED") return null;
  return { githubId: row.githubId, githubLogin: row.user.githubLogin, studyId: row.studyId, displayName: row.displayName, role: row.role, status: row.status, color: row.color ?? undefined, joinedAt: row.joinedAt.toISOString() };
}

export const studyMemberRepository = {
  findActiveByGithubId(githubId: string) {
    return prisma.studyMember.findFirst({ where: { githubId, status: "ACTIVE" }, include: { user: true } });
  },
  /** 지금 들어가 있는 스터디의 id만 빠르게 찾습니다. */
  findStudyId(githubId: string) {
    return prisma.studyMember.findFirst({ where: { githubId, status: "ACTIVE" }, select: { studyId: true } });
  },
  findActiveMembership(githubId: string, studyId: string) {
    return prisma.studyMember.findUnique({ where: { githubId_studyId: { githubId, studyId } }, include: { user: true } }).then((member) => member?.status === "ACTIVE" ? member : null);
  },
  findActiveByStudyId(studyId: string) {
    return prisma.studyMember.findMany({ where: { studyId, status: "ACTIVE" }, include: { user: true }, orderBy: { joinedAt: "asc" } });
  },
  async findActiveMembersAsDomain(studyId: string) {
    const rows = await this.findActiveByStudyId(studyId);
    return rows.map(toMember).filter((row): row is Member => row !== null);
  },
  async findActiveMemberAsDomain(studyId: string, githubId: string) {
    const row = await prisma.studyMember.findUnique({ where: { githubId_studyId: { githubId, studyId } }, include: { user: true } });
    return row?.status === "ACTIVE" ? toMember(row) : null;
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
