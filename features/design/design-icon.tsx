import type { ReactNode } from "react";
import type { Design } from "./design";

const ICONS: Record<Design, ReactNode> = {
  // 나무
  base: (
    <>
      <path d="M12 21.5v-8" stroke="#9A6A48" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M12 2.5a5.5 5.5 0 0 1 5.4 4.6A4.6 4.6 0 0 1 16.8 16H7.2a4.6 4.6 0 0 1-.6-8.9A5.5 5.5 0 0 1 12 2.5Z"
        fill="#79A94B"
      />
    </>
  ),
  // 스프링 공책
  note: (
    <>
      <rect x="5.5" y="2.5" width="0.9375rem" height="1.1875rem" rx="3" fill="#1D3C73" />
      <path
        d="M11.5 8.5h5.5M11.5 12.5h5.5"
        stroke="#F29BE2"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M3.5 7.5h4M3.5 12h4M3.5 16.5h4"
        stroke="#7F9CC4"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  // 빨간 열매가 달린 덤불
  bush: (
    <>
      <path
        d="M6.5 20a4.5 4.5 0 0 1-1.2-8.8 4 4 0 0 1 4-4.7 4.5 4.5 0 0 1 7.2 1.7 4 4 0 0 1 2.7 4.3A4 4 0 0 1 17.8 20Z"
        fill="#6FCB3A"
      />
      <g fill="#E5382B">
        <circle cx="9" cy="11" r="2" />
        <circle cx="14.8" cy="12.2" r="2" />
        <circle cx="10.6" cy="16.3" r="2" />
      </g>
      <g fill="#FFD9D2">
        <circle cx="8.4" cy="10.4" r="0.6" />
        <circle cx="14.2" cy="11.6" r="0.6" />
        <circle cx="10" cy="15.7" r="0.6" />
      </g>
    </>
  ),
};

/** 디자인 버전마다 다른 그림. 이름은 옆에 글자로 함께 적습니다. */
export function DesignIcon({ design }: { design: Design }) {
  return (
    <svg width="1.625rem" height="1.625rem" viewBox="0 0 24 24" fill="none" aria-hidden>
      {ICONS[design]}
    </svg>
  );
}
