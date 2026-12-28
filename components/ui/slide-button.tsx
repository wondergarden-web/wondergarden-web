"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

/** 이만큼 움직여야 누르기가 아니라 밀기로 봅니다. */
const DRAG_START = 6;

export type SlideItem = {
  id: string;
  label: string;
  badge?: ReactNode;
  /** 다른 칸보다 몇 배 넓은지. 적지 않으면 1입니다. */
  weight?: number;
};

type SlideButtonProps = {
  items: readonly SlideItem[];
  index: number;
  onPick: (index: number) => void;
  /** 실제로 눌리는 요소. 링크나 라디오처럼 쓰임에 맞는 것을 넣습니다. */
  renderItem: (item: SlideItem, index: number, content: ReactNode) => ReactNode;
  className?: string;
};

/** 고른 칸의 왼쪽 끝과 오른쪽 끝. 미는 중이면 at이 소수라서 두 칸 사이의 위치가 됩니다. */
function pickEdges(items: readonly SlideItem[], at: number) {
  const edges = [0];
  for (const { weight = 1 } of items) edges.push(edges[edges.length - 1] + weight);
  const total = edges[items.length];
  const edgeAt = (position: number) => {
    const i = Math.min(Math.floor(position), items.length - 1);
    const edge = edges[i] + (edges[i + 1] - edges[i]) * (position - i);
    return `${(edge / total) * 100}%`;
  };
  return { from: edgeAt(at), to: edgeAt(at + 1) };
}

/** 누르거나 옆으로 밀어서 고르는 버튼입니다. 모양은 globals.css의 slide-button에 있습니다. */
export function SlideButton({
  items,
  index,
  onPick,
  renderItem,
  className = "",
}: SlideButtonProps) {
  const count = items.length;
  const [dragged, setDragged] = useState<number | null>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);

  function positionOf(event: PointerEvent<HTMLElement>, x: number) {
    const step = event.currentTarget.clientWidth / count;
    return Math.min(count - 1, Math.max(0, index + (event.clientX - x) / step));
  }

  function stop() {
    drag.current = null;
    setDragged(null);
  }

  function handleDown(event: PointerEvent<HTMLElement>) {
    skipClick.current = false;
    drag.current = event.button === 0 ? { x: event.clientX, moved: false } : null;
  }

  function handleMove(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || event.buttons === 0) return;
    if (!start.moved) {
      if (Math.abs(event.clientX - start.x) < DRAG_START) return;
      start.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDragged(positionOf(event, start.x));
  }

  function handleUp(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    stop();
    if (!start?.moved) return;
    skipClick.current = true;
    const next = Math.round(positionOf(event, start.x));
    if (next !== index) onPick(next);
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    // 민 뒤에 따라오는 클릭은 버립니다.
    if (skipClick.current) {
      event.preventDefault();
      event.stopPropagation();
    }
    skipClick.current = false;
  }

  const { from, to } = pickEdges(items, dragged ?? index);
  const columns = items.map(({ weight = 1 }) => `${weight}fr`).join(" ");

  const contentOf = ({ label, badge }: SlideItem) => (
    <>
      {label}
      {badge && <span className="slide-button-badge">{badge}</span>}
    </>
  );

  return (
    <div
      className={`slide-button ${className}`}
      data-dragging={dragged !== null || undefined}
      style={{ "--from": from, "--to": to, "--columns": columns } as CSSProperties}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={stop}
      onClickCapture={handleClick}
    >
      {items.map((item, i) => (
        <div key={item.id} className="slide-button-cell">
          {renderItem(item, i, contentOf(item))}
        </div>
      ))}
      {/* 고른 칸의 색을 입힌 같은 글자를 겹쳐 두고, 그 칸만큼만 잘라 보여 줍니다. */}
      <div aria-hidden className="slide-button-pick">
        {items.map((item) => (
          <span key={item.id} className="slide-button-item">
            {contentOf(item)}
          </span>
        ))}
      </div>
    </div>
  );
}
