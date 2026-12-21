import { getGitHubClient } from "@/lib/github/client";
import { success } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/require-user";

// 로그인한 사용자가 소유하거나 접근 가능한 GitHub Repository를 조회합니다.
export async function GET() {
  const result = await requireUser();
  if ("error" in result) return result.error;

  const response = await getGitHubClient().rest.repos.listForAuthenticatedUser({ per_page: 100, sort: "updated" });
  return success(response.data.map((repository) => ({ id: repository.id, name: repository.name, fullName: repository.full_name, private: repository.private, owner: repository.owner.login })));
}
