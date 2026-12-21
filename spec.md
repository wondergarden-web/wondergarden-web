# WonderGarden API

WonderGarden의 API 명세 초안입니다.

모든 API는 Next.js App Router의 Route Handler로 구현합니다.

```text
프론트엔드
  ↓ fetch()
Next.js Route Handler
  ↓ 인증·권한·검증
GitHub Repository JSON
```

## 목차

1. [공통 규칙](#공통-규칙)
2. [인증](#인증)
3. [스터디 그룹](#스터디-그룹)
4. [Repository](#repository)
5. [초대](#초대)
6. [온보딩](#온보딩)
7. [멤버](#멤버)
8. [문제](#문제)
9. [풀이 기록](#풀이-기록)
10. [재풀이 추천](#재풀이-추천)
11. [숲과 영토](#숲과-영토)
12. [순위](#순위)
13. [MVP 구현 순서](#mvp-구현-순서)

## 공통 규칙

### Base URL

```text
/api
```

### 성공 응답

```json
{
  "success": true,
  "data": {}
}
```

### 실패 응답

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "로그인이 필요합니다."
  }
}
```

### 주요 상태 코드

| 상태 코드 | 의미 |
| --- | --- |
| `200` | 요청 성공 |
| `201` | 생성 성공 |
| `400` | 잘못된 요청 |
| `401` | 로그인 필요 |
| `403` | 권한 없음 |
| `404` | 대상 없음 |
| `409` | 중복 또는 상태 충돌 |

## 인증

Auth.js가 GitHub OAuth 흐름을 처리합니다.

```text
GET  /api/auth/signin
GET  /api/auth/callback/github
GET  /api/auth/session
POST /api/auth/signout
GET  /api/me
```

`GET /api/me`는 현재 로그인 사용자와 스터디 가입 여부를 반환합니다.

## 스터디 그룹

```text
POST   /api/studies
GET    /api/studies
GET    /api/studies/:studyId
PATCH  /api/studies/:studyId
DELETE /api/studies/:studyId
```

- 스터디 생성
- 스터디 목록·상세 조회
- 스터디 규칙 수정
- 관리자 그룹 폐쇄

그룹 삭제는 실제 데이터를 즉시 지우지 않고 `DELETED` 상태로 변경합니다.

## Repository

Repository 연결은 스터디 관리자만 수행합니다.

```text
GET  /api/github/repositories
POST /api/studies/:studyId/repository
GET  /api/studies/:studyId/repository
```

- 로그인한 GitHub 사용자의 Repository 목록 조회
- 스터디 데이터 Repository 연결
- 연결된 Repository 확인

코드 Repository와 스터디 데이터 Repository는 분리하는 것을 권장합니다.

```text
wondergarden-web          # 서비스 코드
wondergarden-study-data   # 멤버, 문제, 풀이 기록
```

## 초대

```text
POST   /api/studies/:studyId/invitations
GET    /api/studies/:studyId/invitations
GET    /api/invitations/:inviteCode
POST   /api/invitations/:inviteCode/accept
DELETE /api/studies/:studyId/invitations/:inviteId
```

- 초대 링크 또는 초대 코드 생성
- 초대 목록 조회
- 초대 유효성 확인
- 초대 수락
- 초대 취소

## 온보딩

```text
GET   /api/onboarding/status
POST  /api/onboarding
PATCH /api/onboarding
```

- 현재 사용자의 가입 여부 확인
- 최초 멤버 정보 등록
- 닉네임, 색상, 캐릭터, 거점 설정
- 유효한 초대가 있으면 자동으로 그룹 가입

### 온보딩 분기

```text
GitHub 로그인
  ├── 기존 멤버 → 대시보드
  ├── 유효한 초대 보유 → 온보딩 → 그룹 가입
  └── 아무 조건 없음 → 접근 거부 또는 초대 안내
```

## 멤버

```text
GET    /api/studies/:studyId/members
GET    /api/studies/:studyId/members/:memberId
PATCH  /api/studies/:studyId/members/:memberId
DELETE /api/studies/:studyId/members/:memberId
POST   /api/studies/:studyId/leave
```

- 멤버 목록·상세 조회
- 멤버 정보 수정
- 관리자 멤버 내보내기
- 본인 스터디 탈퇴

멤버 내보내기는 기록을 삭제하지 않고 멤버 상태를 `KICKED`로 변경합니다.

## 문제

```text
GET    /api/studies/:studyId/problems
POST   /api/studies/:studyId/problems
GET    /api/studies/:studyId/problems/:problemId
PATCH  /api/studies/:studyId/problems/:problemId
DELETE /api/studies/:studyId/problems/:problemId
```

- 공통 문제 조회
- 공통 문제 등록은 관리자, 개인 문제 등록은 모든 `ACTIVE` 멤버가 수행
- 문제 상세 조회
- 문제 수정·삭제
- 정규화된 코테 링크 기준 중복 방지

팀 생성 시 관리자는 하루에 풀 공통 문제의 개수(`dailyProblemCount`)를 설정합니다. 개인 문제의 개수는 팀 설정에 포함하지 않으며, 각 멤버가 필요할 때 직접 등록합니다.

## 풀이 기록

```text
GET    /api/studies/:studyId/records
POST   /api/studies/:studyId/records
GET    /api/studies/:studyId/records/:recordId
PATCH  /api/studies/:studyId/records/:recordId
DELETE /api/studies/:studyId/records/:recordId
```

- 풀이 기록 등록
- 학습 단계 저장
- 풀이 코드·블로그 링크 저장
- 기록 수정·삭제
- 동일 문제의 중복 점수 지급 방지

## 재풀이 추천

```text
GET  /api/studies/:studyId/recommendations
POST /api/studies/:studyId/recommendations/:recommendationId/complete
POST /api/studies/:studyId/recommendations/:recommendationId/fail
```

- 오늘의 재풀이 목록
- 3일 뒤 재풀이 대상 조회
- 재풀이 성공·실패 처리

## 숲과 영토

```text
GET /api/studies/:studyId/territory
GET /api/studies/:studyId/territory/me
GET /api/studies/:studyId/territory/events
```

- 전체 지도 조회
- 내 숲 조회
- 영토 성장 이벤트 조회

## 순위

```text
GET /api/studies/:studyId/rankings
GET /api/studies/:studyId/rankings/me
```

- 시즌별 전체 순위
- 내 순위와 점수
- 영토 면적과 점유율

## 시스템

```text
GET /api/health
```

서버 상태 확인용 API입니다.

## MVP 구현 순서

```text
1. GET  /api/me
2. GET  /api/onboarding/status
3. POST /api/studies
4. POST /api/studies/:studyId/invitations
5. GET  /api/invitations/:inviteCode
6. POST /api/invitations/:inviteCode/accept
7. POST /api/onboarding
8. GET  /api/studies/:studyId/membersㅎ
9. GET  /api/studies/:studyId/problems
10. POST /api/studies/:studyId/records
```

이 순서대로 구현하면 로그인부터 스터디 생성, 팀원 초대, 온보딩, 풀이 기록 등록까지의 기본 흐름을 연결할 수 있습니다.
