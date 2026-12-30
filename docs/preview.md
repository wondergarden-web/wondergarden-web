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

- 로그인하지 않은 첫 화면(http://localhost:3000)에서도 성의 +를 눌러 정원을 키우거나, 떨어지는 문제를 받는 게임을 할 수 있습니다. 첫 화면의 정원은 예시라서 실제 정원이 자라는 계산과 다릅니다.
- 순위 화면은 정원의 "순위 보기"나 성 아래 이름표를 눌러 들어갑니다. 이름표로 들어가면 그 멤버의 기록이 펼쳐집니다.
- 시상식은 달의 마지막 날부터 열립니다. 지난달 순위에서는 언제든 볼 수 있습니다.
- 규칙과 방 설정은 정원 메인의 "스터디 규칙", "방 설정" 버튼으로 봅니다.
- 디자인은 오른쪽 위 메뉴 버튼을 눌러 바꿉니다.
- 끝나면 `/preview/off`로 끕니다. 저장한 내용은 서버를 끄면 사라집니다.
