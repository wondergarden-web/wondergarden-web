"use client";

import { useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import type { Design } from "@/features/design/design";
import { GardenCanvas } from "./garden-canvas";
import { GARDEN_THEMES } from "./garden-theme";
import { MemberMark } from "./member-mark";
import { PetalBurst } from "./petal-burst";
import { placeMembers } from "./layout";
import { prefersCalm } from "./prefers-calm";
import { pushApart, type Places } from "./push";
import { castleBaseline, type GardenScene } from "./renderer";
import { useElementSize } from "./use-element-size";
import type { StageMember } from "./use-season";

export type Insets = { top: number; bottom: number; left: number; right: number; isGrid?: boolean };

type GardenMapProps = {
  design: Design;
  members: StageMember[];
  shares: number[];
  /** 읽어 주는 설명의 앞부분 */
  title: string;
  /** 다른 것이 가리고 있어서 성을 놓지 않을 가장자리 */
  insets: (size: { width: number; height: number }) => Insets;
  /** 제목이 놓인 왼쪽 위 영역 */
  clear?: { right: number; bottom: number } | null;
  /** 성 아래 이름표의 모양. 없으면 이름표를 붙이지 않습니다. */
  labelClass?: string;
  /** 이름표를 누르면 갈 곳. 없으면 누를 수 없습니다. */
  hrefOf?: (memberId: string) => Route;
  /** 이 순서의 멤버만 성을 그립니다. */
  onlyCastle?: number;
  /** 이 순서의 멤버만 출렁입니다. */
  onlyBounce?: number;
  /** 자라는 과정 없이 바로 보여 줍니다. */
  instant?: boolean;
  /** 값이 커질 때마다 숲이 한 번 출렁입니다. */
  pulse?: number;
  /** 이 멤버의 성 위에 띄울 말풍선 */
  note?: { memberId: string; text: ReactNode };
  /** 이 멤버의 성에서 꽃잎을 터뜨립니다. count가 바뀔 때마다 한 번씩 터집니다. */
  cheer?: { memberId: string; count: number };
};

const WIDE = 900;

function formatShare(share: number) {
  return `${Math.round(share * 100)}%`;
}

/** 꽃밭 캔버스와 성마다 붙는 이름표를 그립니다. */
export function GardenMap({
  design,
  members,
  shares,
  title,
  insets,
  clear = null,
  labelClass,
  hrefOf,
  onlyCastle,
  onlyBounce,
  instant,
  pulse = 0,
  note,
  cheer,
}: GardenMapProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(hostRef);
  const area = size ? insets(size) : null;
  const areaKey = JSON.stringify([area, clear]);

  const scene = useMemo<GardenScene | null>(() => {
    if (!size || !area) return null;
    const { width, height } = size;
    const crowd = members.length > 6 ? 0.82 : 1;
    const open = (width - area.left - area.right) * height;
    return {
      width,
      height,
      pixelRatio: Math.min(2, window.devicePixelRatio || 1),
      members: placeMembers(members.length, { width, height, ...area }).map((point, i) => ({
        ...point,
        color: members[i].color,
        deep: members[i].deep,
        mate: members[i].mate,
        swing: members[i].swing,
        castle: members[i].castle,
        blossom: members[i].blossom,
        emblem: members[i].emblem,
      })),
      castleScale: Math.min(1.1, Math.max(0.56, Math.sqrt(open) / 900)) * crowd,
      clear,
      theme: GARDEN_THEMES[design],
      onlyCastle,
      onlyBounce,
      isCalm: prefersCalm(),
    };
    // insets와 clear는 매번 새로 만들어지므로 값으로 비교합니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, members, design, areaKey, onlyCastle, onlyBounce]);

  // 가려진 만큼 꽃이 덮는 넓이도 줄입니다.
  const spread = size && area ? (size.width - area.left - area.right) / size.width : 1;
  const visibleShares = useMemo(() => shares.map((share) => share * spread), [shares, spread]);
  // 한 정원이 벽에 닿을 만큼 커지면 나머지 정원이 밀려납니다. 내 성 둘레만 잘라 보여 주는 화면에서는 밀지 않습니다.
  const places = useMemo<Places>(() => {
    if (!scene) return { castles: [], groves: [] };
    const homes = scene.members.map(({ x, y }) => ({ x, y }));
    if (!area || onlyCastle !== undefined) return { castles: homes, groves: homes };
    return pushApart(homes, visibleShares, { ...scene, ...area });
    // area는 매번 새로 만들어지므로 장면이 바뀔 때 함께 다시 계산합니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, visibleShares, onlyCastle]);
  const summary = members.map((m, i) => `${m.name} ${formatShare(shares[i])}`).join(", ");

  return (
    <div ref={hostRef} className="absolute inset-0">
      <GardenCanvas
        scene={scene}
        shares={visibleShares}
        places={places}
        instant={instant}
        pulse={pulse}
        label={`${title}. ${summary}`}
      />
      {scene?.members.map((home, i) => {
        const base = castleBaseline(home.y, scene.castleScale);
        return (
          <div
            key={members[i].id}
            aria-hidden={!hrefOf}
            data-castle={i}
            className="pointer-events-none absolute"
            style={{ left: home.x, top: base }}
          >
            {labelClass && (
              <NameTag
                href={hrefOf?.(members[i].id)}
                className={`absolute flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap ${labelClass}`}
                style={{ left: 0, top: 10 }}
              >
                <MemberMark color={members[i]} />
                <b>{members[i].name}</b>
                <span
                  key={pulse}
                  className={`inline-block tabular-nums ${pulse > 0 ? "boing" : ""}`}
                >
                  {formatShare(shares[i])}
                </span>
              </NameTag>
            )}
            {cheer?.memberId === members[i].id && (
              <PetalBurst
                count={cheer.count}
                color={members[i].deep}
                x={0}
                y={-70 * scene.castleScale}
              />
            )}
            {note?.memberId === members[i].id && scene.width >= WIDE && (
              <p
                className="absolute -translate-x-1/4 -translate-y-full rounded-full bg-white px-5 py-2.5 font-bold whitespace-nowrap shadow-float"
                style={{ left: 0, top: -168 * scene.castleScale }}
              >
                {note.text}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

type NameTagProps = {
  href?: Route;
  className: string;
  style: CSSProperties;
  children: ReactNode;
};

/** 성 아래 이름표. 갈 곳이 있으면 링크가 됩니다. */
function NameTag({ href, className, style, children }: NameTagProps) {
  if (!href) {
    return (
      <p className={className} style={style}>
        {children}
      </p>
    );
  }
  return (
    <Link href={href} className={`${className} name-tag pointer-events-auto z-1`} style={style}>
      {children}
      <span className="sr-only">, 순위에서 자세히 보기</span>
    </Link>
  );
}
