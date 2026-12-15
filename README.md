# The Teenagers' Lens — site

정적 사이트(HTML/CSS/JS)예요. 서버 코드는 없고, 가입·글쓰기·검토는 Supabase(무료)를 써요.

- 공개 주소: https://teenagerslens.github.io/ (GitHub 단체 `teenagerslens`의 저장소 `teenagerslens.github.io`, main 브랜치 루트)
- Supabase 프로젝트: `teenagers-lens` (ref `elcxfpexqwfwfsgzmqez`, 도쿄, Free) — 대시보드: https://supabase.com/dashboard/project/elcxfpexqwfwfsgzmqez

## 지금: 실제(LIVE) 모드
`config.js`에 Project URL과 **anon public** 키가 들어 있어서 모든 가입·글이 Supabase에 저장돼요. 데모 계정과 DEMO 띠는 실제 모드에선 안 나와요.
- anon 키는 공개돼도 되는 키예요(권한은 `supabase.sql`의 RLS가 막아요). `service_role` 키는 절대 이 폴더나 저장소에 넣지 마세요.
- 두 값을 비우면 데모 모드(이 브라우저에만 저장)로 돌아가요.

## 로그인 방식 (Google + 이메일)
- **Google 로그인**이 켜져 있어요(Google Cloud 프로젝트 `teenagers-lens` OAuth → Supabase Authentication → Providers → Google).
- 처음 Google로 로그인한 방문자는 공개 이름·학년·만 14세 보호자 동의·커뮤니티 규칙 동의를 마쳐야 글을 쓸 수 있어요.
- 이메일/비밀번호 가입·로그인도 그대로 쓸 수 있어요.

## 관리자 화면 (Admin)
편집장으로 로그인하면 메뉴에 **Admin**이 보여요(`review.html`). 탭 3개예요.
- **Review queue**: 투고 글 승인·수정 요청·반려.
- **Published**: 공개 글 내리기(사유 메모 필수, 기자에게 보임)·다시 올리기·완전 삭제.
- **Members**: 회원 목록(이메일은 편집장에게만 보임)·검색, 편집장 권한 주기/빼기, 기자 계정 일시정지/해제(정지되면 글 제출·재제출 불가). 내 계정은 여기서 못 바꿔요.
- DB 쪽은 `admin.sql`(편집장 전용 함수)이에요. `supabase.sql` 다음에 한 번 실행해요.

## 편집장 권한 주기
1. 그 사람이 사이트 **Write**에서 가입(또는 Google 로그인 후 프로필 완료)을 마쳐요.
2. 기존 편집장이 **Admin → Members**에서 그 사람을 찾아 **Make editor**를 눌러요.
3. 첫 편집장만 SQL Editor에서 이메일을 바꿔 실행해요:
   `update public.profiles set role = 'editor' where id = (select id from auth.users where email = 'someone@example.com');`

## 사이트 주소가 바뀌면
Supabase → Authentication → URL Configuration에서 **Site URL**과 **Redirect URLs**(`https://새주소/**`)를 새 주소로 바꿔요. 안 바꾸면 가입 인증 메일 링크가 옛 주소로 가요.

## 처음 만들 때 (참고)
`supabase.sql` 전체를 SQL Editor에서 한 번 실행했어요. 새 프로젝트로 옮길 때도 같은 파일을 실행하면 돼요.

## 매일 5선 올리기 (Editors' Daily 5)
`briefings.js` 맨 위에 블록을 하나 복사해 붙이고 `date`, `title`, 이슈 5개(`headline`, `fact`, `why`, `sources` 2곳 이상)를 채워요. `sample: true` 블록은 첫 실제 발행 전에 지워요.

## 규칙 요약
- 투고: 제목·큰 카테고리(`Article`/`Opinion`)·서브 카테고리(`Politics`/`Econ`/`Tech`/`Environment`/`Sports`/`Book`)·본문(300자 이상)·출처 링크 2개 이상 → '검토 대기' → 편집장 승인 시에만 공개.
- 공개되는 기자 정보는 이름 + 학년뿐. 이메일·학교는 안 보여요. 만 14세 미만은 보호자 동의 필수.
- 'Instagram pick' 표시는 편집장 글(5선·편집장 기사)에만 붙어요.
- 무료 Supabase 기본 메일은 시간당 몇 통으로 제한돼요. 가입자가 많아지면 Authentication → SMTP에 자체 메일 설정이 필요해요.

## 검색용 기사 페이지 (2026-12-15)
- `node scripts/build-search.mjs`는 공개 `public_articles` 뷰와 `briefings.js`만 읽어 `story-<ID>.html`, `briefing-<날짜>-<번호>.html`, 검색 경로 목록과 사이트맵을 생성해요. 비공개 API나 관리자 키를 사용하지 않아요.
- 기존 `article.html?id=...`, `briefing.html?d=...&issue=...` 주소·댓글 ID를 유지해요. 원문은 바꾸지 않아요.
- GitHub의 **검색용 기사 갱신 및 배포** 작업은 저장소 변경 시 실행되며, 수동 실행도 가능해요. 공개 글의 최신 상태를 읽고 비공개로 전환된 글의 생성 파일을 다음 배포에서 제외해요.
- **현재 제한:** Supabase에서만 발행·수정·비공개 처리한 작업은 GitHub에 자동 전달되지 않아요. 그때는 해당 GitHub 작업을 실행해야 검색용 정적 사본과 사이트맵이 갱신돼요. 특히 글을 내릴 때 반드시 함께 실행해요. `published-content-changed` 이벤트 연결은 서버 권한을 확보한 뒤 진행해야 해요.
- 발행 시각만 확인되는 글에는 수정 시각을 임의로 넣지 않아요. 새 글은 정적 생성 전에도 기존 주소에서 읽을 수 있어요.
