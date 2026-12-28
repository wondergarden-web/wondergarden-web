import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  experimental: {
    // 미리 받은 화면은 1분, 한 번 본 화면은 30초 동안 다시 불러오지 않고 바로 엽니다. 저장하면 새로 불러옵니다.
    staleTimes: { dynamic: 30, static: 60 },
  },
};

export default nextConfig;
