import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";

export async function POST(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const members = await readJson<Member[]>("members.json", []);
  const member = result.member;
  if (!member) return failure(API_ERRORS.NOT_FOUND);
  await writeJson("members.json", members.map((item) => item === member ? { ...item, status: "LEFT" as const } : item), `chore: leave study ${studyId}`);
  return success({ left: true });
}
