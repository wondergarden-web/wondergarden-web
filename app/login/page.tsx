import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { GitHubLoginButton } from "@/components/auth/github-login-button";
import { buttonClass } from "@/components/ui/button";
import { getDesign } from "@/features/design/get-design";
import { GardenHero } from "@/features/garden/garden-hero";
import { LoginHero } from "@/features/landing/login-hero";
import { safeCallbackUrl } from "@/lib/safe-callback-url";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[]; error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ callbackUrl, error }, design] = await Promise.all([searchParams, getDesign()]);
  const button = <GitHubLoginButton callbackUrl={safeCallbackUrl(callbackUrl)} />;

  // GitHub에서 취소했거나 연결이 끊기면 Auth.js가 error를 붙여 이 화면으로 보냅니다.
  if (error) {
    return (
      <AuthCard
        title="로그인하지 못했어요"
        note={
          <>
            GitHub에서 취소했거나 연결이 끊겼어요.
            <br />
            다시 시도해 주세요.
          </>
        }
      >
        <div className="mt-7 grid gap-3">
          <GitHubLoginButton
            callbackUrl={safeCallbackUrl(callbackUrl)}
            label="GitHub로 다시 시작하기"
          />
          <Link href="/login" className={buttonClass("secondary", "text-center")}>
            처음으로
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <LoginHero
      design={design}
      garden={<GardenHero key={design} design={design} />}
      button={button}
    />
  );
}
