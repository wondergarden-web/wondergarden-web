import { auth } from "@/auth";
import { failure, success } from "@/lib/api-response";

export async function GET() {
  const session = await auth();
  if (!session?.user) return failure("UNAUTHORIZED", "로그인이 필요합니다.", 401);

  return success({
    id: session.user.id ?? null,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
    image: session.user.image ?? null,
  });
}
