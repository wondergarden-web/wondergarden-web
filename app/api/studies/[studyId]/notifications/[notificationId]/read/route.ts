import { success } from "@/lib/api-response";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { notificationRepository } from "@/lib/repositories/notification-repository";

export async function POST(_: Request, { params }: { params: Promise<{ studyId: string; notificationId: string }> }) {
  const { studyId, notificationId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const notification = await notificationRepository.markRead(studyId, notificationId, result.user.id);
  return success({ id: notificationId, isRead: Boolean(notification) });
}
