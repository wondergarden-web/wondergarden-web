import { GitHubLoginButton } from "@/components/auth/github-login-button";
import { getDesign } from "@/features/design/get-design";
import { LoginHero } from "@/features/landing/login-hero";
import { PlayGarden } from "@/features/landing/play-garden";

// 처음 온 사람이 보는 화면. 한 화면 안에서 로그인하거나 정원을 눌러 키워 볼 수 있습니다.
export default async function Home() {
  const design = await getDesign();
  return (
    <LoginHero
      design={design}
      garden={<PlayGarden key={design} design={design} />}
      button={<GitHubLoginButton />}
    />
  );
}
