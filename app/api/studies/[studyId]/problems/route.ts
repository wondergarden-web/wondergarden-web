import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";
import type { Problem } from "@/types/study";
import { requireStudyMember } from "@/lib/auth/require-study-member";
import { problemRepository } from "@/lib/repositories/problem-repository";
import { ProblemServiceError, registerProblem } from "@/lib/services/problem-service";

async function activeMember(studyId: string) {
  const result = await requireStudyMember(studyId);
  if ("error" in result) return result;
  return { user: result.user, member: result.member };
}

export async function GET(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await activeMember(studyId);
  if ("error" in result) return result.error;
  const date = new URL(request.url).searchParams.get("date");
  const problems = await problemRepository.findByStudyId(studyId);
  return success(date ? problems.filter((problem) => problem.date === date) : problems);
}

export async function POST(request: Request, { params }: { params: Promise<{ studyId: string }> }) {
  const { studyId } = await params;
  const result = await activeMember(studyId);
  if ("error" in result) return result.error;
  try {
    const body = await request.json() as Partial<Problem> & { level?: number };
    const problem = await registerProblem({ ...body, studyId, userId: result.user.id, userRole: result.member.role });
    return success(problem, { status: 201 });
  } catch (error) {
    if (error instanceof ProblemServiceError) return failure(error.apiError, error.message);
    return failure(API_ERRORS.INVALID_INPUT, "문제를 등록하지 못했습니다.");
  }
}
