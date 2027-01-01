import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const studyRepository = {
  findById(id: string) {
    return prisma.study.findUnique({ where: { id } });
  },
  updateSettings(id: string, data: { name?: string; rules?: string; dailyProblemCount?: number; startDate?: string; finalGoalDate?: string; milestones?: unknown; maxMembers?: number; retryIntervalDays?: number }) {
    return prisma.study.update({ where: { id }, data: { ...data, milestones: data.milestones as Prisma.InputJsonValue | undefined } });
  },
  delete(id: string) {
    return prisma.study.delete({ where: { id } });
  },
  async createWithAdmin(input: { study: { id: string; name: string; dailyProblemCount: number; weeklyProblemCount: number; rules?: string; startDate?: string; finalGoalDate?: string; milestones?: unknown; maxMembers?: number; retryIntervalDays: number }; admin: { githubId: string; githubLogin: string; displayName: string } }) {
    return prisma.$transaction(async (tx) => {
      await tx.user.upsert({ where: { githubId: input.admin.githubId }, update: { githubLogin: input.admin.githubLogin, name: input.admin.displayName }, create: { githubId: input.admin.githubId, githubLogin: input.admin.githubLogin, name: input.admin.displayName } });
      const study = await tx.study.create({ data: { ...input.study, milestones: input.study.milestones as Prisma.InputJsonValue | undefined, adminId: input.admin.githubId } });
      await tx.studyMember.create({ data: { githubId: input.admin.githubId, studyId: study.id, displayName: input.admin.displayName, role: "ADMIN", status: "ACTIVE", joinedAt: new Date() } });
      return study;
    });
  },
};
