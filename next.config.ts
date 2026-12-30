import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  // 메뉴 화면을 미리 받아 두되, 다른 멤버의 새 기록이 늦게 보이지 않게 30초만 씁니다.
  experimental: { staleTimes: { static: 30 } },
};

export default nextConfig;
