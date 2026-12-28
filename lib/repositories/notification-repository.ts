import { prisma } from "@/lib/prisma";

export const notificationRepository = {
  findForMember(studyId: string, recipientId: string, limit: number) {
    return prisma.notification.findMany({
      where: { studyId, recipientId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
  countUnread(studyId: string, recipientId: string) {
    return prisma.notification.count({ where: { studyId, recipientId, readAt: null } });
  },
};
