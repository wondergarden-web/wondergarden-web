import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { readJson } from "@/lib/github/data-repository";
import type { Member } from "@/types/study";

// 로그인 후 가입 여부에 따라 다음 화면으로 보냅니다. 초대받은 사용자는 초대 링크로 직접 돌아갑니다.
export default async function AuthCheckPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const members = await readJson<Member[]>("members.json", []);
  if (members.some((item) => item.githubId === session.user.id && item.status === "ACTIVE"))
    redirect("/study");
  redirect("/onboarding/study");
}
