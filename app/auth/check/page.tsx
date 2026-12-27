import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { hasActiveStudy } from "@/lib/services/auth-flow-service";

// 로그인 후 가입 여부에 따라 다음 화면으로 보냅니다. 초대받은 사용자는 초대 링크로 직접 돌아갑니다.
export default async function AuthCheckPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (await hasActiveStudy(session.user.id)) redirect("/study");
  redirect("/onboarding/profile?next=/onboarding/study");
}
