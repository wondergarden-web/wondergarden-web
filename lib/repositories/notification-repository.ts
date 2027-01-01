import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const notificationRepository = {
  /** 같은 dedupeKey의 알림은 한 번만 저장합니다. */
  createMany(rows: Prisma.NotificationCreateManyInput[]) {
    return prisma.notification.createMany({ data: rows, skipDuplicates: true });
  },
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
  markRead(studyId: string, id: string, recipientId: string) {
    return prisma.notification.updateMany({
      where: { id, studyId, recipientId, readAt: null },
      data: { readAt: new Date() },
    });
  },
};
