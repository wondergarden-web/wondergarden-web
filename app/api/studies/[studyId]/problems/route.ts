import { auth } from "@/auth";
import { readJson, writeJson } from "@/lib/github/data-repository";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Member, Problem } from "@/types/study";

async function activeMember(studyId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: failure(API_ERRORS.UNAUTHORIZED) };
  const members = await readJson<Member[]>("members.json", []);
  const member = members.find((item) => item.studyId === studyId && item.githubId === session.user.id && item.status === "ACTIVE");
  if (!member) return { error: failure(API_ERRORS.FORBIDDEN) };
  return { session, member };
}

export async function GET(_: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await activeMember(studyId);
  if (result.error) return result.error;
  return success(await readJson<Problem[]>(`problems/${studyId}.json`, []));
}

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await activeMember(studyId);
  if (result.error) return result.error;
  const body = await request.json() as Partial<Problem>;
  if (!body.title || !body.url) return failure(API_ERRORS.INVALID_INPUT, "문제명과 링크는 필수입니다.");
  const problems = await readJson<Problem[]>(`problems/${studyId}.json`, []);
  const normalizedUrl = body.url.trim().replace(/\/$/, "");
  if (problems.some((problem) => problem.normalizedUrl === normalizedUrl)) return failure(API_ERRORS.CONFLICT, "이미 등록된 문제입니다.");
  const problem: Problem = { id: crypto.randomUUID(), title: body.title, url: body.url, normalizedUrl, algorithmTypes: body.algorithmTypes ?? [], isCommon: body.isCommon ?? false, createdBy: result.session!.user.id, date: new Date().toISOString().slice(0, 10) };
  await writeJson(`problems/${studyId}.json`, [...problems, problem], `feat: add problem ${problem.title}`);
  return success(problem, { status: 201 });
}
