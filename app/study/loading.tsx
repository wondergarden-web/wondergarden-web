export default function StudyLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="스터디 화면을 불러오는 중"
      className="study-page animate-pulse"
    >
      <div className="workspace">
        <section className="workspace-side grid gap-5">
          <div className="h-20 w-72 rounded-card bg-black/10" />
          <div className="h-7 w-44 rounded-control bg-black/10" />
          <div className="grid gap-3">
            <div className="h-24 rounded-card bg-black/10" />
            <div className="h-24 rounded-card bg-black/10" />
            <div className="h-24 rounded-card bg-black/10" />
          </div>
        </section>
        <section className="workspace-sheet min-h-80 rounded-card bg-black/10" />
      </div>
      <div className="h-14 w-full max-w-sm rounded-card bg-black/10" />
    </main>
  );
}
