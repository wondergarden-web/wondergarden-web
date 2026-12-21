import { auth } from "@/auth";
import { readJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member } from "@/types/study";

// 로그인한 사용자의 현재 스터디 멤버 정보를 반환합니다.
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const members = await readJson<Member[]>("members.json", []);
  const member = members.find((item) => item.githubId === session.user.id && item.status === "ACTIVE");
  if (!member) return failure(API_ERRORS.NOT_FOUND, "가입된 스터디가 없습니다.");
  return success(member);
}
