import { auth } from "@/auth";
import { readJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import type { Member } from "@/types/study";
import { API_ERRORS } from "@/lib/api-error";

// 온보딩
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const members = await readJson<Member[]>("members.json", []);
  const member = members.find((item) => item.githubId === session.user.id && item.status === "ACTIVE");
  return success({ isRegistered: Boolean(member), studyId: member?.studyId ?? null, needsOnboarding: !member });
}
