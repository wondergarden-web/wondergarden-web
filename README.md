# WonderGarden Web

GitHub를 데이터 저장소로 활용하는 코딩 테스트 스터디 관리 웹사이트입니다.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Auth.js + GitHub OAuth
- Octokit + GitHub Repository JSON data
- Vercel

## Project Structure

```text
app/          # routes, layouts, API handlers
components/   # reusable UI components
features/     # domain features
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

## Branch Strategy

- `main`: deployment branch
- `develop`: integration branch
- `feature/*`: feature development
- `fix/*`: bug fixes
