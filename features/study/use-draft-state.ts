"use client";

import { useEffect, useState } from "react";

type DraftState<T> = [T, (next: T | ((previous: T) => T)) => void, () => void, boolean];

/** 브라우저를 닫았다 돌아와도 작성 중인 폼을 복원합니다. */
export function useDraftState<T>(key: string, initial: T): DraftState<T> {
  const [value, setValue] = useState(initial);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved) setValue(JSON.parse(saved) as T);
    } catch {
      // 저장소를 사용할 수 없는 브라우저에서는 일반 폼처럼 동작합니다.
    } finally {
      setRestored(true);
    }
  }, [key]);

  useEffect(() => {
    if (!restored) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 저장소 용량 부족 등으로 임시 저장이 실패해도 입력을 막지 않습니다.
    }
  }, [key, restored, value]);

  function clear() {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // 저장소를 사용할 수 없는 브라우저에서는 무시합니다.
    }
    setValue(initial);
  }

  return [value, setValue, clear, restored];
}
