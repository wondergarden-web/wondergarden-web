import { useId, useState } from "react";
import { LevelMark } from "./level-mark";
import { levelEffect, STUDY_LEVELS, type StudyLevel } from "./study-level";

type LevelPickerProps = {
  level: StudyLevel | null;
  retryAfterDays: number | null;
  onChange: (level: StudyLevel) => void;
};

/** 이해한 정도를 고르는 목록. 고르면 접혀서 한 줄로 보이고, 다시 누르면 펼쳐집니다. */
export function LevelPicker({ level, retryAfterDays, onChange }: LevelPickerProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(level === null);
  const picked = STUDY_LEVELS.find(({ value }) => value === level);

  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <p id={`${id}-label`} className="font-bold">
        얼마나 이해했나요?
      </p>
      <div className="mt-3 overflow-hidden rounded-control border-(length:--outline-width) border-field surface">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`${id}-list`}
          onClick={() => setIsOpen(!isOpen)}
          className="focus-inset flex min-h-14 w-full items-center gap-3 px-4 text-left font-bold"
        >
          <span className="flex-1">{picked?.label ?? "선택해 주세요"}</span>
          {picked && (
            <span key={picked.value} className="boing">
              <LevelMark level={picked.value} size={24} />
            </span>
          )}
          <svg
            width="18"
            height="18"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className={isOpen ? "rotate-180" : ""}
          >
            <path
              d="m3 6 5 5 5-5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <ul
          id={`${id}-list`}
          hidden={!isOpen}
          className="border-t-(length:--outline-width) border-field bg-soft py-1.5"
        >
          {STUDY_LEVELS.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                aria-pressed={option.value === level}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className="focus-inset flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-(--color-surface) aria-pressed:bg-(--color-surface)"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-bold break-keep">{option.label}</span>
                  <span className="block text-caption text-muted">
                    {levelEffect(option.value, retryAfterDays)}
                  </span>
                </span>
                <LevelMark level={option.value} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {picked && !isOpen && (
        <p className="mt-2 text-caption text-muted">{levelEffect(picked.value, retryAfterDays)}</p>
      )}
    </div>
  );
}
