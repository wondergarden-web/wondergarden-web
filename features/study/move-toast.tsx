type MoveToastProps = { text: string; onUndo?: () => void; onClose: () => void };

/** 날짜를 옮긴 뒤 화면 아래에 잠깐 뜨는 안내 */
export function MoveToast({ text, onUndo, onClose }: MoveToastProps) {
  return (
    <p role="status" className="move-toast">
      <span className="min-w-0 flex-1">{text}</span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="min-h-11 shrink-0 underline underline-offset-4"
        >
          되돌리기
        </button>
      )}
      <button
        type="button"
        aria-label="알림 닫기"
        onClick={onClose}
        className="-mr-2 grid size-11 shrink-0 place-items-center"
      >
        ✕
      </button>
    </p>
  );
}
