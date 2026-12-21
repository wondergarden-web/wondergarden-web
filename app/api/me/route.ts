import { auth } from "@/auth";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";

// 내 정보 조회
export async function GET() {
  const session = await auth();
  if (!session?.user) return failure(API_ERRORS.UNAUTHORIZED);

  return success({
    id: session.user.id ?? null,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
    image: session.user.image ?? null,
  });
}
