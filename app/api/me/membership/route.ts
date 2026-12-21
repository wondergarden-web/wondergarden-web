import { readJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member } from "@/types/study";
import { requireUser } from "@/lib/auth/require-user";

// 로그인한 사용자의 현재 스터디 멤버 정보를 반환합니다.
export async function GET() {
  const result = await requireUser();
  if ("error" in result) return result.error;
  const members = await readJson<Member[]>("members.json", []);
  const member = members.find((item) => item.githubId === result.user.id && item.status === "ACTIVE");
  if (!member) return failure(API_ERRORS.NOT_FOUND, "가입된 스터디가 없습니다.");
  return success(member);
}
