import { notificationRepository } from "@/lib/repositories/notification-repository";

export async function getNotifications(studyId: string, recipientId: string, limit = 20) {
  await notificationRepository.syncForMember(studyId, recipientId);
  const notifications = await notificationRepository.findForMember(studyId, recipientId, limit);
  return notifications.map((notification) => ({
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    referenceId: notification.referenceId,
    isRead: notification.readAt !== null,
    createdAt: notification.createdAt.toISOString(),
  }));
}

export async function getUnreadNotificationCount(studyId: string, recipientId: string) {
  await notificationRepository.syncForMember(studyId, recipientId);
  return notificationRepository.countUnread(studyId, recipientId);
}
