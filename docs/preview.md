# 화면 미리보기

로그인과 서버 연결 없이 예시 데이터로 화면을 봅니다. 개발 서버에서만 됩니다.

```bash
npm install
npm run dev
```

| 주소 | 화면 |
| --- | --- |
| http://localhost:3000/preview | 정원 메인 |
| http://localhost:3000/preview/admin | 방장으로 본 정원 (방 설정 메뉴가 보임) |
| http://localhost:3000/preview/problems | 문제 인증 |
| http://localhost:3000/preview/retry | 다시 풀기 |
| http://localhost:3000/preview/ranking | 순위 |
| http://localhost:3000/preview/notifications | 알림 |
| http://localhost:3000/preview/new | 스터디 만들기 |
| http://localhost:3000/preview/invite | 초대받아 규칙 보고 참여하기 |
| http://localhost:3000/preview/admin/problems | 방장으로 본 문제 인증 (공통 문제 등록) |
| http://localhost:3000/login | 로그인 화면 |

- 디자인은 오른쪽 아래(폰은 오른쪽 위) 메뉴 버튼을 눌러 바꿉니다.
- 끝나면 `/preview/off`로 끕니다. 저장한 내용은 서버를 끄면 사라집니다.
