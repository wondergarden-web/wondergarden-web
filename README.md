# WonderGarden Web

함께 문제를 풀고 숲을 키우는 코딩 테스트 스터디 관리 웹사이트입니다.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Auth.js + GitHub OAuth
- Supabase(PostgreSQL) + Prisma
- Octokit
- Vercel

## Project Structure

```text
app/          # routes, layouts, API handlers
components/   # reusable UI components (components/ui: 공용 버튼·카드·입력)
features/     # domain features (garden: 꽃밭 그리기, landing: 첫 화면, study: 스터디 화면과 계산, design: 디자인 버전)
lib/          # GitHub adapter and business utilities
types/        # domain types
public/       # static assets and PWA assets
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` before connecting GitHub OAuth or the study data repository.

Node 24를 사용합니다(`.nvmrc`). GitHub OAuth App의 callback URL은 `http://localhost:3000/api/auth/callback/github`입니다.

| 명령 | 용도 |
| --- | --- |
| `npm run lint` | 코드 규칙 검사 |
| `npm run typecheck` | 타입 검사 |
| `npm run format` | 프론트 코드 정렬 |
| `npm run build` | 배포용 빌드 |

## Preview

로그인 없이 화면을 보는 방법은 [docs/preview.md](docs/preview.md)에 있습니다.

## Design Versions

오른쪽 위 메뉴 버튼을 눌러 기본(숲 지도), 노트, 산타 디자인을 바꿉니다. 고른 버전은 `wg-design` 쿠키에 저장되고, 처음에는 기본이 보입니다(`features/design/design.ts`의 `DEFAULT_DESIGN`).

| 무엇 | 어디 |
| --- | --- |
| 기본 색·글자 크기 | `app/tokens.css`, `app/designs/forest.css` |
| 노트·산타에서 달라지는 값 | `app/designs/note.css`, `app/designs/bush.css` |
| 꽃밭 색과 그리는 방식 | `features/garden/palette.ts`, `features/garden/garden-theme.ts` |
| 버전별 메인 화면 | `features/study/gardens/` |

## Branch Strategy

- `main`: deployment branch
- `develop`: integration branch
- `feature/*`: feature development
- `fix/*`: bug fixes
