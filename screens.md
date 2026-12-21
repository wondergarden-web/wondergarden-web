# WonderGarden Screens

WonderGarden의 화면 목록과 화면별 책임을 정리한 문서입니다.

## 화면 흐름

```text
GitHub 로그인
  ├── 기존 멤버 → 내 스터디
  ├── 초대 보유 → 초대 확인 → 팀원 온보딩 → 내 스터디
  ├── 팀 없음 → 팀 생성 온보딩 → Repository 연결 → 팀 관리
  └── 조건 없음 → 접근 안내
```

## 화면 목록

| ID | 화면명 | 경로 | 접근 권한 | 주요 목적 | 주요 기능 | 연결 API |
| --- | --- | --- | --- | --- | --- | --- |
| S01 | 랜딩 | `/` | 전체 | 서비스 소개 | 서비스 설명, 로그인 이동 | - |
| S02 | GitHub 로그인 | `/login` | 비로그인 | 사용자 인증 | GitHub OAuth 로그인 | `/api/auth/signin` |
| S03 | 로그인 처리 | `/api/auth/callback/github` | 전체 | OAuth callback 처리 | GitHub 인증 결과 처리, 세션 생성 | Auth.js |
| S04 | 접근 상태 확인 | `/auth/check` | 로그인 | 로그인 후 사용자 상태 분기 | 기존 멤버·초대·미가입 여부 확인 | `/api/me`, `/api/me/study`, `/api/onboarding/status` |
| S05 | 팀 생성 시작 | `/onboarding/study` | 로그인·미가입 | 새 스터디 생성 시작 | 팀 이름, 하루 공통 문제 수, 주간 운영 규칙 입력 | `POST /api/studies` |
| S06 | Repository 선택 | `/onboarding/repository` | 팀 관리자 | 데이터 Repository 연결 | Repository 목록 조회, 대상 선택 | `GET /api/github/repositories`, `POST /api/studies/:studyId/repository` |
| S07 | 팀 생성 완료 | `/onboarding/complete` | 팀 관리자 | 팀 생성 결과 확인 | 팀 정보 확인, 초대 화면 이동 | `GET /api/studies/:studyId` |
| S08 | 초대 확인 | `/invite/:inviteCode` | 로그인 | 초대 정보 확인 | 스터디명, 초대자, 만료일 표시 | `GET /api/invitations/:inviteCode` |
| S09 | 팀원 온보딩 | `/onboarding/member` | 로그인·초대 보유 | 팀 가입 정보 입력 | 표시 이름 입력, 초대 수락 | `POST /api/invitations/:inviteCode/accept`, `POST /api/onboarding` |
| S10 | 내 스터디 없음 | `/no-study` | 로그인 | 가입된 스터디가 없는 상태 안내 | 팀 생성 또는 초대 안내 | `/api/me/study` |
| S11 | 내 스터디 | `/study` | ACTIVE 멤버 | 스터디 메인 화면 | 오늘의 문제, 인증 현황, 내 숲 요약 | `/api/me/study`, `/api/studies/:studyId/problems`, `/api/studies/:studyId/territory/me` |
| S12 | 지도·숲 | `/study/map` | ACTIVE 멤버 | 전체 영토 확인 | 멤버별 숲, 거점, 영역 표시 | `/api/studies/:studyId/territory` |
| S13 | 오늘의 문제 | `/study/problems/today` | ACTIVE 멤버 | 오늘 풀 문제 확인 | 공통 문제 목록, 풀이 기록 이동 | `GET /api/studies/:studyId/problems` |
| S14 | 문제 목록 | `/study/problems` | ACTIVE 멤버 | 전체 문제 조회 | 날짜·유형·상태 필터 | `GET /api/studies/:studyId/problems` |
| S15 | 문제 상세 | `/study/problems/:problemId` | ACTIVE 멤버 | 문제 정보 확인 | 문제 링크, 풀이 기록, 재풀이 상태 | `GET /api/studies/:studyId/problems/:problemId` |
| S16 | 문제 등록 | `/study/problems/new` | ACTIVE 멤버 | 공통·개인 문제 등록 | 문제명, 링크, 유형, 공통 여부 입력 | `POST /api/studies/:studyId/problems` |
| S17 | 풀이 기록 작성 | `/study/records/new` | ACTIVE 멤버 | 문제 풀이 인증 | 코드 경로, 기록 링크, 학습 단계 입력 | `POST /api/studies/:studyId/records` |
| S18 | 풀이 기록 목록 | `/study/records` | ACTIVE 멤버 | 스터디 풀이 현황 확인 | 멤버·날짜·문제별 기록 조회 | `GET /api/studies/:studyId/records` |
| S19 | 풀이 기록 상세 | `/study/records/:recordId` | ACTIVE 멤버 | 풀이 기록 확인 | 학습 단계, 코드 링크, 기록 수정 | `GET /api/studies/:studyId/records/:recordId`, `PATCH /api/studies/:studyId/records/:recordId` |
| S20 | 재풀이 목록 | `/study/recommendations` | ACTIVE 멤버 | 다시 풀 문제 확인 | 추천 우선순위, 성공·실패 처리 | `GET /api/studies/:studyId/recommendations` |
| S21 | 스터디 순위 | `/study/ranking` | ACTIVE 멤버 | 멤버별 성장 비교 | 영토 면적, 점수, 점유율 표시 | `GET /api/studies/:studyId/rankings` |
| S22 | 멤버 목록 | `/study/members` | ACTIVE 멤버 | 스터디원 확인 | 멤버별 색상, 숲, 활동 현황 | `GET /api/studies/:studyId/members` |
| S23 | 멤버 상세 | `/study/members/:memberId` | ACTIVE 멤버 | 다른 멤버 정보 확인 | 풀이 기록, GitHub 코드, 숲 확인 | `GET /api/studies/:studyId/members/:memberId` |
| S24 | 초대 관리 | `/study/settings/invitations` | ADMIN | 팀원 초대 관리 | 초대 생성, 목록, 취소 | `POST /api/studies/:studyId/invitations`, `GET /api/studies/:studyId/invitations`, `DELETE /api/studies/:studyId/invitations/:inviteId` |
| S25 | 멤버 관리 | `/study/settings/members` | ADMIN | 멤버 권한 관리 | 멤버 내보내기, 역할 확인 | `DELETE /api/studies/:studyId/members/:memberId` |
| S26 | 스터디 설정 | `/study/settings` | ADMIN | 스터디 운영 설정 | 이름, 문제 수, 시즌 단위 수정 | `GET /api/studies/:studyId`, `PATCH /api/studies/:studyId` |
| S27 | 내 프로필 | `/study/profile` | ACTIVE 멤버 | 개인 정보 확인 | 표시 이름, GitHub 계정, 배정 색상 확인 | `GET /api/me`, `GET /api/onboarding/status` |
| S28 | 스터디 탈퇴 | `/study/settings/leave` | ACTIVE 멤버 | 현재 스터디 탈퇴 | 탈퇴 확인, 탈퇴 처리 | `POST /api/studies/:studyId/leave` |
| S29 | 스터디 폐쇄 | `/study/settings/delete` | ADMIN | 스터디 폐쇄 | 폐쇄 확인, `DELETED` 상태 변경 | `DELETE /api/studies/:studyId` |
| S30 | 오류·권한 없음 | `/error` | 전체 | 예외 상황 안내 | 401·403·404·409 안내, 이동 | - |

## 권한별 화면

| 권한 | 접근 가능한 화면 |
| --- | --- |
| 비로그인 | 랜딩, GitHub 로그인, 초대 링크 기본 정보 |
| 로그인·미가입 | 접근 상태 확인, 팀 생성 온보딩, 초대 확인, 팀원 온보딩, 내 스터디 없음 |
| `MEMBER` | 내 스터디, 지도, 문제, 개인 문제 등록, 풀이 기록, 재풀이, 순위, 멤버, 프로필, 본인 탈퇴 |
| `ADMIN` | `MEMBER` 전체 화면, 공통 문제 관리, 초대 관리, 멤버 관리, 스터디 설정, Repository 연결, 스터디 폐쇄 |

## 색상 배정 규칙

색상은 팀 생성이나 일반 온보딩 단계에서 정하지 않습니다.

| 시점 | 색상 처리 |
| --- | --- |
| 팀 생성 | 색상 배정 없음 |
| 초대 생성 | 색상 배정 없음 |
| 초대 확인 | 색상 배정 없음 |
| 팀원 온보딩 입력 | 색상 입력 없음 |
| 초대 수락·팀 가입 | 사용되지 않은 색상 자동 배정 |
| 가입 후 프로필 조회 | 배정된 색상 표시 |

## 주요 사용자 흐름

### 관리자 흐름

```text
GitHub 로그인
  → 팀 생성
  → 스터디 규칙 입력
  → 데이터 Repository 선택
  → 팀 생성 완료
  → 팀원 초대
  → 스터디 관리
```

### 팀원 흐름

```text
초대 링크 접속
  → GitHub 로그인
  → 초대 확인
  → 표시 이름 입력
  → 초대 수락
  → 사용 가능한 색상 자동 배정
  → 스터디 진입
```

### 기존 멤버 로그인 흐름

```text
GitHub 로그인
  → githubId로 멤버 조회
  → ACTIVE 멤버 확인
  → 내 스터디 화면으로 이동
```
