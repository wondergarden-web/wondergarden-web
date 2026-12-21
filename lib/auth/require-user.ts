import { auth } from "@/auth";
import { API_ERRORS } from "@/lib/api-error";
import { failure } from "@/lib/api-response";

export type AuthenticatedUser = {
  id: string;
  githubLogin: string;
  name: string;
  email: string | null;
};

// 로그인한 사용자를 공통 형식으로 반환합니다.
export async function requireUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: failure(API_ERRORS.UNAUTHORIZED) };
  }

  return {
    user: {
      id: session.user.id,
      githubLogin: session.user.githubLogin,
      name: session.user.name ?? session.user.githubLogin,
      email: session.user.email ?? null,
    } satisfies AuthenticatedUser,
  };
}
