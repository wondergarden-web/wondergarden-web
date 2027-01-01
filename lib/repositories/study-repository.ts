import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const studyRepository = {
  async createWithAdmin(data: { studyId: string; name: string; dailyProblemCount: number; weeklyProblemCount: number; rules?: string; startDate?: string; finalGoalDate?: string; milestones?: unknown; maxMembers?: number; retryIntervalDays: number; user: { githubId: string; githubLogin: string; name: string; email?: string | null }; displayName: string }) {
    return prisma.$transaction(async (tx) => {
      await tx.user.upsert({ where: { githubId: data.user.githubId }, update: { githubLogin: data.user.githubLogin, name: data.user.name, email: data.user.email }, create: { githubId: data.user.githubId, githubLogin: data.user.githubLogin, name: data.user.name, email: data.user.email } });
      const study = await tx.study.create({ data: { id: data.studyId, name: data.name, dailyProblemCount: data.dailyProblemCount, weeklyProblemCount: data.weeklyProblemCount, rules: data.rules, startDate: data.startDate, finalGoalDate: data.finalGoalDate, milestones: data.milestones as Prisma.InputJsonValue | undefined, maxMembers: data.maxMembers, retryIntervalDays: data.retryIntervalDays, adminId: data.user.githubId } });
      await tx.studyMember.create({ data: { githubId: data.user.githubId, studyId: study.id, displayName: data.displayName, role: "ADMIN", status: "ACTIVE", joinedAt: new Date() } });
      return study;
    });
  },
  findById(id: string) {
    return prisma.study.findUnique({ where: { id } });
  },
  updateSettings(id: string, data: { name?: string; rules?: string; dailyProblemCount?: number; startDate?: string; finalGoalDate?: string; milestones?: unknown; maxMembers?: number; retryIntervalDays?: number }) {
    return prisma.study.update({ where: { id }, data: { ...data, milestones: data.milestones as Prisma.InputJsonValue | undefined } });
  },
  delete(id: string) {
    return prisma.study.delete({ where: { id } });
  },
};
