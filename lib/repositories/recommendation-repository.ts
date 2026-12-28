import { prisma } from "@/lib/prisma";

export const recommendationRepository = {
  async deferUntilTomorrow(studyId: string, memberId: string, problemId: string, deferredUntil: string) {
    return prisma.recommendationDeferral.upsert({ where: { studyId_memberId_problemId: { studyId, memberId, problemId } }, update: { deferredUntil }, create: { id: crypto.randomUUID(), studyId, memberId, problemId, deferredUntil } });
  },
  async findForMember(studyId: string, memberId: string) {
    return prisma.recommendationDeferral.findMany({ where: { studyId, memberId } });
  },
};
