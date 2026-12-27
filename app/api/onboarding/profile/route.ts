import { cookies } from "next/headers";
import { auth } from "@/auth";
import { failure, success } from "@/lib/api-response";
import { API_ERRORS } from "@/lib/api-error";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return failure(API_ERRORS.UNAUTHORIZED);
  const body = await request.json() as { displayName?: string };
  const displayName = body.displayName?.trim();
  if (!displayName || displayName.length < 2 || displayName.length > 20) {
    return failure(API_ERRORS.INVALID_INPUT, "표시 이름은 2~20자로 입력해 주세요.");
  }
  (await cookies()).set("wg-display-name", displayName, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/" });
  return success({ displayName });
}
