import type { CSSProperties } from "react";
import type { FlowerColor } from "@/features/garden/palette";

type GroveViewProps = {
  color: FlowerColor;
  /** 새로 자랄(자란) 덤불을 보여 줄지 */
  hasNew: boolean;
  isGrown: boolean;
};

/**
 * 내 성 둘레만 크게 보여 주는 작은 숲. 기록 전에는 새 덤불이 흐리게, 기록한 뒤에는 자라나며 보입니다.
 * 회색 PNG에 멤버 색을 입히므로, 그림은 정해진 모양이고 덤불 수는 아래 글로 알려 줍니다.
 */
export function GroveView({ color, hasNew, isGrown }: GroveViewProps) {
  return (
    <div className="grove" aria-hidden>
      <Layer image="grove" tint={color.color} />
      {hasNew && (
        <Layer
          image="grove-new"
          tint={color.color}
          className={isGrown ? "grove-grow" : "grove-hint"}
        />
      )}
      <Layer
        image="grove-castle"
        tint={color.blossom ?? color.deep}
        className="inset-auto top-1/2 left-1/2 aspect-[268/336] h-[62%] -translate-1/2"
      />
    </div>
  );
}

type LayerProps = { image: string; tint: string; className?: string };

function Layer({ image, tint, className = "" }: LayerProps) {
  const style = { "--image": `url(/designs/${image}.png)`, "--tint": tint } as CSSProperties;
  return <span style={style} className={`grove-layer ${className}`} />;
}
