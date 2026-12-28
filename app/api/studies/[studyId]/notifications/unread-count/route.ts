import { success } from "@/lib/api-response";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { getUnreadNotificationCount } from "@/lib/services/notification-service";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  return success({ count: await getUnreadNotificationCount(studyId, result.user.id) });
}
