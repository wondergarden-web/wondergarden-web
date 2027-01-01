import { prisma } from "@/lib/prisma";

export const recommendationRepository = {
  async deferUntilTomorrow(studyId: string, memberId: string, problemId: string, deferredUntil: string) {
    return prisma.recommendationDeferral.upsert({ where: { studyId_memberId_problemId: { studyId, memberId, problemId } }, update: { deferredUntil }, create: { id: crypto.randomUUID(), studyId, memberId, problemId, deferredUntil } });
  },
  async clear(studyId: string, memberId: string, problemId: string) {
    await prisma.recommendationDeferral.deleteMany({ where: { studyId, memberId, problemId } });
  },
  /** 미룬 날보다 먼저 풀었으면 그날로 당깁니다. */
  async pullForward(studyId: string, memberId: string, problemId: string, date: string) {
    await prisma.recommendationDeferral.updateMany({ where: { studyId, memberId, problemId, deferredUntil: { gt: date } }, data: { deferredUntil: date } });
  },
  async findForMember(studyId: string, memberId: string) {
    return prisma.recommendationDeferral.findMany({ where: { studyId, memberId } });
  },
};
