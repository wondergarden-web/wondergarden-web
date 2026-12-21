import { auth } from "@/auth";
import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member } from "@/types/study";

export async function POST(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const { studyId } = await params;
  const members = await readJson<Member[]>("members.json", []);
  const member = members.find((item) => item.studyId === studyId && item.githubId === session.user.id && item.status === "ACTIVE");
  if (!member) return failure(API_ERRORS.NOT_FOUND);
  await writeJson("members.json", members.map((item) => item === member ? { ...item, status: "LEFT" as const } : item), `chore: leave study ${studyId}`);
  return success({ left: true });
}
