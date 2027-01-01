"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SlideButton } from "@/components/ui/slide-button";
import { DESIGN_COOKIE, DESIGNS, type Design } from "./design";

const ONE_YEAR = 60 * 60 * 24 * 365;

// 화면 오른쪽 아래에서 누르거나 밀어서 디자인 버전을 바꿉니다. 고른 버전은 이 브라우저의 쿠키에 남습니다.
export function DesignSwitch({ current }: { current: Design }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [selected, select] = useOptimistic(current);

  function change(design: Design) {
    startTransition(() => {
      select(design);
      // 서버 새로고침이 끝나기 전에도 현재 문서의 CSS 토큰을 즉시 교체합니다.
      document.documentElement.dataset.design = design;
      document.cookie = `${DESIGN_COOKIE}=${design}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
      router.refresh();
    });
  }

  return (
    <fieldset className="design-switch">
      <legend className="sr-only">디자인 버전</legend>
      <SlideButton
        name="design"
        items={DESIGNS}
        index={DESIGNS.findIndex(({ id }) => id === selected)}
        onPick={(index) => change(DESIGNS[index].id)}
        renderItem={(_, index, content) => (
          <label className="slide-button-item">
            <input
              type="radio"
              name="design"
              checked={selected === DESIGNS[index].id}
              onChange={() => change(DESIGNS[index].id)}
              className="sr-only"
            />
            {content}
          </label>
        )}
      />
    </fieldset>
  );
}
