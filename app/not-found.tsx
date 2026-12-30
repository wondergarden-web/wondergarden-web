import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "페이지를 찾을 수 없음 | WonderGarden" };

// 주소가 틀렸거나 지워진 화면으로 들어왔을 때 보여 줍니다.
export default function NotFound() {
  return (
    <AuthCard
      title="여기에는 꽃이 피지 않았어요"
      note={
        <>
          주소가 잘못되었거나 삭제된 페이지예요.
          <br />
          아래에서 다시 시작해 주세요.
        </>
      }
    >
      <div className="mt-7 grid gap-3">
        <Link href="/" className={buttonClass("primary", "text-center")}>
          처음 화면으로
        </Link>
        <Link href="/study" className={buttonClass("secondary", "text-center")}>
          내 정원으로
        </Link>
      </div>
    </AuthCard>
  );
}
