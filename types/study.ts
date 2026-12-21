export type Study = { id: string; name: string; dailyProblemCount: number; weeklyProblemCount: number; repository?: { owner: string; name: string; branch: string }; status: "ACTIVE" | "DELETED" };
export type Member = { githubId: string; githubLogin: string; studyId: string; displayName: string; role: "ADMIN" | "MEMBER"; status: "ACTIVE" | "KICKED"; color?: string; joinedAt: string };
export type Invitation = { code: string; studyId: string; createdBy: string; expiresAt: string; status: "PENDING" | "ACCEPTED" | "CANCELLED"; acceptedBy?: string };
export type Problem = { id: string; title: string; url: string; normalizedUrl: string; algorithmTypes: string[]; isCommon: boolean; createdBy: string; date: string };
export type StudyRecord = { id: string; memberId: string; problemId: string; studyLevel: "AI_HELP" | "LOW_CONFIDENCE" | "NEED_MORE_PRACTICE" | "MASTERED"; solutionUrl?: string; codePath?: string; recordedAt: string; isRetry: boolean };
