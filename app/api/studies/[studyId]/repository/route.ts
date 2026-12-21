import { auth } from "@/auth";
import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member, Study } from "@/types/study";

// 관리자만 스터디의 데이터 Repository를 연결할 수 있습니다.
export async function POST(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const { studyId } = await params;
  const members = await readJson<Member[]>("members.json", []);
  const admin = members.find((item) => item.studyId === studyId && item.githubId === session.user.id && item.role === "ADMIN" && item.status === "ACTIVE");
  if (!admin) return failure(API_ERRORS.FORBIDDEN, "관리자만 Repository를 연결할 수 있습니다.");
  const body = await request.json() as { owner?: string; name?: string; branch?: string };
  if (!body.owner || !body.name) return failure(API_ERRORS.INVALID_INPUT, "Repository owner와 name은 필수입니다.");
  const study = await readJson<Study | null>(`studies/${studyId}.json`, null);
  if (!study) return failure(API_ERRORS.NOT_FOUND);
  const updated = { ...study, repository: { owner: body.owner, name: body.name, branch: body.branch ?? "main" } };
  await writeJson(`studies/${studyId}.json`, updated, `feat: connect data repository to ${studyId}`);
  return success(updated);
}
