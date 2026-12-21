import { readJson } from "@/lib/github/data-repository";
import { success } from "@/lib/api-response";
import type { Member } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result.error;
  const members = await readJson<Member[]>("members.json", []);
  return success(members.filter((item) => item.studyId === studyId && item.status === "ACTIVE"));
}
