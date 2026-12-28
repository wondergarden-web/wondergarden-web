import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE } from "@/features/preview/preview-cookie";
import { isPreviewAllowed } from "@/features/preview/preview-store";

// 주소 뒤에 붙이는 이름과 열리는 화면
const VIEWS: Record<string, { path: string; role?: "admin" | "empty" }> = {
  "": { path: "/study" },
  admin: { path: "/study", role: "admin" },
  // 아직 문제가 하나도 없는 스터디
  empty: { path: "/study", role: "empty" },
  problems: { path: "/study/problems/today" },
  "admin/problems": { path: "/study/problems/today", role: "admin" },
  notifications: { path: "/study/notifications" },
  retry: { path: "/study/recommendations" },
  new: { path: "/onboarding/study", role: "admin" },
  invite: { path: "/invite/preview" },
  name: { path: "/onboarding/profile" },
  settings: { path: "/study/settings", role: "admin" },
  rules: { path: "/study/rules" },
  members: { path: "/study/members", role: "admin" },
  invitations: { path: "/study/invitations", role: "admin" },
  "login-failed": { path: "/login?error=preview" },
};

/**
 * 로그인과 데이터 저장소 없이 예시 데이터로 화면을 엽니다. 개발 서버에서만 됩니다.
 * /preview/off 로 들어가면 미리보기를 끕니다.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ view?: string[] }> },
) {
  const name = (await params).view?.join("/") ?? "";
  const view = VIEWS[name];
  if (!isPreviewAllowed() || (!view && name !== "off")) {
    return new NextResponse("없는 주소입니다.", { status: 404 });
  }

  const response = NextResponse.redirect(new URL(view?.path ?? "/", request.nextUrl));
  if (view) response.cookies.set(PREVIEW_COOKIE, view.role ?? "member", { sameSite: "lax" });
  else response.cookies.delete(PREVIEW_COOKIE);
  return response;
}
