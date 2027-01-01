import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { getNotifications } from "@/lib/services/notification-service";

export async function GET(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;

  const rawLimit = Number(new URL(request.url).searchParams.get("limit") ?? 20);
  if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 50) {
    return failure(API_ERRORS.INVALID_INPUT, "limit은 1에서 50 사이여야 합니다.");
  }

  return success(await getNotifications(studyId, result.user.id, rawLimit));
}
