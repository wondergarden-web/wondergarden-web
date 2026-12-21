import { readJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { requireUser } from "@/lib/auth/require-user";
import type { Member } from "@/types/study";

// 온보딩
export async function GET() {
  const result = await requireUser();
  if ("error" in result) return result.error;
  const members = await readJson<Member[]>("members.json", []);
  const member = members.find((item) => item.githubId === result.user.id && item.status === "ACTIVE");
  return success({ isRegistered: Boolean(member), studyId: member?.studyId ?? null, needsOnboarding: !member });
}
