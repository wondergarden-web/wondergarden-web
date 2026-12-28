import { useRef } from "react";
import { Input } from "@/components/ui/field";
import { PlusIcon } from "@/components/ui/plus-icon";
import { dayLabel } from "@/features/study/date";
import { PageTurner } from "@/features/study/paged-list";
import { periodStarts, type StudyPeriod } from "@/features/study/period";
import { endRangeOf } from "./room-draft";

/** 추가 버튼까지 한 쪽에 다섯 칸입니다. */
const PAGE_SIZE = 4;

type PeriodListProps = {
  startDate: string;
  periods: StudyPeriod[];
  usesCommon: boolean;
  /** 이 날보다 먼저 끝난 주기는 바꿀 수 없습니다. */
  lockedBefore?: string;
  selected: number;
  onSelect: (index: number) => void;
  onMove: (index: number, endDate: string) => void;
  /** 옆 주기와 합치기 */
  onMerge: (index: number) => void;
  /** 맨 뒤에 주기 더하기 */
  onAdd: () => void;
  onCount: (index: number, count: Partial<StudyPeriod>) => void;
};

/** 주기마다 목표일과 문제 개수를 정하는 목록입니다. 고른 주기가 있는 쪽을 보여 줍니다. */
export function PeriodList(props: PeriodListProps) {
  const { startDate, periods, usesCommon, selected, onSelect, onMove, onMerge, onAdd, onCount } =
    props;
  const { lockedBefore } = props;
  const isLocked = (index: number) =>
    lockedBefore !== undefined && periods[index].endDate < lockedBefore;
  const starts = periodStarts(startDate, periods);
  const canAdd = starts[periods.length - 1] !== periods[periods.length - 1].endDate;

  const listRef = useRef<HTMLOListElement>(null);
  const page = Math.floor(selected / PAGE_SIZE);
  const first = page * PAGE_SIZE;

  // 다른 쪽으로 가면 입력칸이 사라지므로, 넘기기 전에 잘못 적은 개수를 알려 줍니다.
  function isPageValid() {
    const inputs = listRef.current?.querySelectorAll("input") ?? [];
    return Array.from(inputs).every((input) => input.reportValidity());
  }

  return (
    <div className="grid gap-3">
      <ol ref={listRef} className="grid gap-3">
        {periods.slice(first, first + PAGE_SIZE).map((period, offset) => {
          const i = first + offset;
          const range = endRangeOf(startDate, periods, i, lockedBefore);
          const locked = isLocked(i);
          // 마지막 주기는 앞 주기와 합쳐지므로, 앞이 끝났으면 합칠 수 없습니다.
          const canMerge = periods.length > 1 && !isLocked(Math.min(i, periods.length - 2));
          const isSelected = i === selected;
          return (
            <li
              key={i}
              className={`rounded-control border-(length:--outline-width) p-3 ${isSelected ? "border-pick shadow-pick" : "border-outline"}`}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(i)}
                  className="min-h-11 min-w-36 flex-1 text-left"
                >
                  <span className="block font-bold">{i + 1}주기</span>
                  <span className="block text-small text-muted">
                    {dayLabel(starts[i])} ~ {dayLabel(period.endDate)}
                    {locked && " · 끝남"}
                  </span>
                </button>
                <div className="flex gap-4">
                  <Count
                    label="문제"
                    name={`${i + 1}주기 문제 개수`}
                    min={1}
                    disabled={locked}
                    value={period.targetCount}
                    onChange={(targetCount) => onCount(i, { targetCount })}
                  />
                  {usesCommon && (
                    <Count
                      label="공통"
                      name={`${i + 1}주기 공통 문제 개수`}
                      min={0}
                      disabled={locked}
                      max={period.targetCount}
                      value={period.commonCount}
                      onChange={(commonCount) => onCount(i, { commonCount })}
                    />
                  )}
                </div>
              </div>
              {isSelected && !locked && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t-2 border-line pt-3">
                  {range ? (
                    <label className="flex items-center gap-3 text-caption font-bold whitespace-nowrap">
                      목표일
                      <Input
                        type="date"
                        min={range.min}
                        max={range.max}
                        value={period.endDate}
                        onChange={({ target: { value } }) => {
                          if (value >= range.min && value <= range.max) onMove(i, value);
                        }}
                        className="py-2 font-normal"
                      />
                    </label>
                  ) : (
                    <p className="text-caption text-muted">마지막 주기는 최종 목표일에 끝나요.</p>
                  )}
                  <button
                    type="button"
                    aria-label={`${i + 1}주기를 빼고 옆 주기와 합치기`}
                    disabled={!canMerge}
                    onClick={() => onMerge(i)}
                    className="grid size-11 place-items-center rounded-full border-(length:--outline-width) border-button-line transition-colors hover:bg-soft disabled:opacity-40"
                  >
                    <svg width="1.5rem" height="1.5rem" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path
                        d="M6 12h12"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </li>
          );
        })}
        <li>
          <button
            type="button"
            disabled={!canAdd}
            onClick={() => isPageValid() && onAdd()}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-control border-(length:--outline-width) border-dashed border-button-line font-bold transition-colors hover:bg-soft disabled:opacity-40"
          >
            <PlusIcon />
            주기 추가하기
          </button>
          {!canAdd && (
            <p className="mt-2 text-caption text-muted">
              마지막 주기가 하루라서 더 나눌 수 없어요.
            </p>
          )}
        </li>
      </ol>
      {periods.length > PAGE_SIZE && (
        <div className="justify-self-center">
          <PageTurner
            label="주기"
            page={page}
            count={Math.ceil(periods.length / PAGE_SIZE)}
            onTurn={(next) => isPageValid() && onSelect(next * PAGE_SIZE)}
          />
        </div>
      )}
    </div>
  );
}

type CountProps = {
  label: string;
  name: string;
  min: number;
  max?: number;
  disabled: boolean;
  value: number;
  onChange: (value: number) => void;
};

function Count({ label, name, min, max, disabled, value, onChange }: CountProps) {
  return (
    <label className="flex items-center gap-2 text-caption">
      {label}
      <span className="w-18">
        <Input
          type="number"
          aria-label={name}
          required
          min={min}
          max={max}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.valueAsNumber || 0)}
          className="py-2 text-center"
        />
      </span>
    </label>
  );
}
