import { auth } from "@/auth";
import { getGitHubClient } from "@/lib/github/client";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";

// 로그인한 사용자가 소유하거나 접근 가능한 GitHub Repository를 조회합니다.
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);

  const response = await getGitHubClient().rest.repos.listForAuthenticatedUser({ per_page: 100, sort: "updated" });
  return success(response.data.map((repository) => ({ id: repository.id, name: repository.name, fullName: repository.full_name, private: repository.private, owner: repository.owner.login })));
}
