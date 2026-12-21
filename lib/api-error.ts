export const API_ERRORS = {
  UNAUTHORIZED: { code: "UNAUTHORIZED", message: "로그인이 필요합니다.", status: 401 },
  FORBIDDEN: { code: "FORBIDDEN", message: "권한이 없습니다.", status: 403 },
  INVALID_INPUT: { code: "INVALID_INPUT", message: "입력값이 올바르지 않습니다.", status: 400 },
  NOT_FOUND: { code: "NOT_FOUND", message: "요청한 데이터를 찾을 수 없습니다.", status: 404 },
  CONFLICT: { code: "CONFLICT", message: "요청이 현재 상태와 충돌합니다.", status: 409 },
  INVITATION_NOT_FOUND: { code: "INVITATION_NOT_FOUND", message: "유효하지 않은 초대입니다.", status: 404 },
  ALREADY_REGISTERED: { code: "ALREADY_REGISTERED", message: "이미 등록된 사용자입니다.", status: 409 },
  NO_AVAILABLE_COLOR: { code: "NO_AVAILABLE_COLOR", message: "사용 가능한 팀 색상이 없습니다.", status: 409 },
} as const;

export type ApiError = (typeof API_ERRORS)[keyof typeof API_ERRORS];
