import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { getStudyCalendar } from "@/lib/services/study-calendar-service";

export async function GET(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const query = new URL(request.url).searchParams;
  const now = new Date();
  const year = Number(query.get("year") ?? now.getFullYear());
  const month = Number(query.get("month") ?? now.getMonth() + 1);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return failure(API_ERRORS.INVALID_INPUT, "연도와 월을 확인해 주세요.");
  return success({ year, month, days: await getStudyCalendar(studyId, result.user.id, year, month) });
}
