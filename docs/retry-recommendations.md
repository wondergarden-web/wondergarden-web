# 다시 풀기 추천 규칙

프론트와 API는 사용자의 가장 최근 풀이 기록을 기준으로 다시 풀 문제를 판단합니다.

## 추천 대상

다음 학습 단계의 기록이 있는 문제를 추천합니다.

- `AI_HELP`: AI의 도움을 받아 풀이함
- `LOW_CONFIDENCE`: 풀이했지만 확신이 낮음
- `NEED_MORE_PRACTICE`: 추가 연습이 필요함

`MASTERED`인 문제는 다시 풀기 추천에서 제외합니다.

## 재풀이 예정일

기록일로부터 3일 뒤를 기본 재풀이 예정일로 사용합니다.

```text
재풀이 예정일 = 최근 풀이 기록일 + 3일
```

## 화면 분류

| 조건 | 그룹 | 화면 표시 |
| --- | --- | --- |
| 예정일이 지남 | `late` | 밀린 문제 |
| 예정일이 오늘 | `today` | 오늘 다시 풀 문제 |
| 예정일이 미래 | `upcoming` | 예정된 문제 |
| `LOW_CONFIDENCE` | `anytime` | 골라서 다시 풀기 |

`LOW_CONFIDENCE`는 예정일과 관계없이 언제든 다시 풀 수 있는 문제로 분류합니다.

## API 기준

`GET /api/studies/{studyId}/recommendations`는 현재 로그인한 사용자의 기록 중 다음 단계를 가진 문제를 반환합니다.

```text
AI_HELP
LOW_CONFIDENCE
NEED_MORE_PRACTICE
```

프론트의 상세 분류와 재풀이 예정일 계산은 `features/study/my-progress.ts`의 `findRetries`가 담당합니다.
