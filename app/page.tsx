const features = [
  ["오늘의 문제", "공통 문제를 확인하고 풀이 기록을 남겨보세요."],
  ["나의 숲", "매일의 학습 기록으로 나만의 영토를 확장하세요."],
  ["스터디 순위", "함께 성장하는 스터디원의 현황을 확인하세요."],
];

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-10 sm:px-10 lg:px-20">
      <section className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center">
        <p className="mb-4 text-sm font-semibold tracking-[0.3em] text-emerald-700">WONDERGARDEN</p>
        <h1 className="max-w-3xl text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
          매일의 풀이로<br /><span className="text-emerald-700">나만의 숲</span>을 키워요.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          코딩 테스트 스터디의 문제, 풀이 기록, 재풀이와 성장을 한 곳에서 관리하는 공간입니다.
        </p>
        <div className="mt-10 flex gap-3">
          <button className="rounded-full bg-emerald-700 px-6 py-3 font-semibold text-white shadow-lg shadow-emerald-900/10">
            GitHub로 시작하기
          </button>
          <button className="rounded-full border border-emerald-900/15 bg-white px-6 py-3 font-semibold text-emerald-900">
            서비스 둘러보기
          </button>
        </div>
        <div className="mt-20 grid gap-4 sm:grid-cols-3">
          {features.map(([title, description]) => (
            <article key={title} className="rounded-3xl border border-emerald-900/10 bg-white/70 p-6">
              <h2 className="font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
