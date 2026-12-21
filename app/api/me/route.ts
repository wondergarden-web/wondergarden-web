import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import { requireUser } from "@/lib/auth/require-user";

// 내 정보 조회
export async function GET() {
  const result = await requireUser();
  if ("error" in result) return result.error;

  return success({
    id: result.user.id,
    name: result.user.name,
    email: result.user.email,
  });
}
