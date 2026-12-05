# JOYHOME Academy — 프로젝트 분석 (2026-07-23)

> project-analysis 스킬로 3관점(구조·아키텍처 / 진행·미완성 / 품질·리스크) 병렬 탐색 후 합성.
> 제약: 이 프로젝트는 **소스 수정만** 허용 — 빌드·배포·firebase 명령은 사용자가 직접 실행.

## 1. 현재 상태

- **스택**: React + Vite + Firebase(Auth/Firestore/Storage), react-router-dom, react-helmet-async(SEO), xlsx(엑셀), lucide-react.
- **2앱 구조** (`src/App.jsx` BrowserRouter 분기): `/*` → 공개 사이트(`src/site`), `/admin/*` → 관리자(`src/admin` + `src/pages`).
  - 공개 사이트: 페이지 7종(Home/About/Curriculum/Gallery/Notices/Homework/Contact), 중첩 라우트(`SiteApp.jsx:19-30`).
  - 관리자: URL 라우팅이 아니라 `activeTab` state 전환(`AdminApp.jsx:38,272-357`) — 딥링크/뒤로가기 미지원(추정).
- **데이터 흐름**: Firestore 경로 `artifacts/{appId}/public/data/*`(`firebase.js:42`). 공개 사이트는 **읽기 전용** 소비, 유일한 공개 쓰기는 Contact 문의(`contactRequests`, `Contact.jsx:44`). 관리자→write, 공개→read 단방향.
- **i18n 이원화**: 관리자 ko/en/vi(prop drilling, `data/translations.js`) / 공개 vi/en(Context, `site/i18n`).
- **완성도**: 거의 완성 — 페이지·관리자 CRUD 모두 실동작 수준. "준비 중" 스텁 페이지 없음.
- **배포 상태**: dist 빌드(2026-07-22 06:08)와 소스 일치, **미배포 변경 없음**.
- **최근 작업**: 2026-07-22 푸터 배지 로고 교체(`PublicFooter.jsx`, `public/logo-badge.png`).

## 2. 미완성 / 열린 항목

**로고 마무리 (7/22 작업의 후속)**
- [ ] **헤더/히어로 로고 불일치** (확인됨) — `Logo.jsx:19`가 구 `/logo.png` 사용, 푸터만 새 배지. 시각적 불일치.
- [ ] 루트 후보 로고 8개(`joyhome logo1~8.png`, ~45MB) 미사용 방치 (추정).

**보안 (최우선 — 상세는 §품질)**
- [ ] **[Critical] `firestore.rules`/`storage.rules`가 저장소에 없음** (확인됨) — 버전관리 안 됨. `public/data` 공개 경로 + 익명 쓰기 설계 → 학생 PII(이름/PIN/연락처/수강료/상담) 노출 **가능성**. 실제 배포 규칙은 Firebase 콘솔 확인 필요(추정).
- [ ] **[High] 관리자 자가 회원가입 열림** (확인됨) — `Login.jsx:33` `createUserWithEmailAndPassword` + Sign Up 버튼. 누구나 관리자 계정 생성 가능.
- [ ] [High] Contact 폼 검증 최소 + rate limit/CAPTCHA 없음 (확인됨, `Contact.jsx:31-51`).
- [ ] [Medium] `mapEmbedUrl`/`facebookUrl` URL 스킴 화이트리스트 없음 → 저장형 피싱 가능 (확인됨, `Contact.jsx:106,207`).

**기능**
- [ ] Cloud Functions 알림(Twilio/SendGrid) 미연동 + 함수 2종 주석 (확인됨, `src/functions/index.js:104,131-141`). 미납 감지 로직은 완성, API 연결만 남음.

**품질/정리**
- [ ] [Medium] `onSnapshot` error/loading 처리 공백 → 규칙 거부 시 조용히 빈 화면 (확인됨, `AdminApp.jsx:107-123`).
- [ ] 과대 파일: `Classes.jsx` 879줄, `AdminApp.jsx` God-component 등 (확인됨).
- [ ] `src/_archive/`(6천 줄+) 빌드 트리 내 방치, `console` 잔존 6+건, `constants/index.js`↔`data/` 데이터 중복 (확인됨/추정).

## 3. 추천 다음 작업 (우선순위)

1. **[보안 최우선] Firestore/Storage 보안 규칙을 코드로 작성·버전관리 + 관리자 자가가입 차단.**
   - 이유: PII 노출 가능성이 프로젝트 **최대 리스크**. 소스로 가능한 범위 = `firestore.rules`/`storage.rules` 작성(`students/payments/…`는 관리자 클레임 요구, `contactRequests`만 create 공개+필드검증), `Login.jsx` 자가가입 제거, Contact 폼 검증 강화.
   - 선행조건: 실제 배포 규칙·관리자 계정 정책은 **Firebase 콘솔에서 사용자가 확인/적용**(배포 경계 메모리).
   - 범위: 신규 규칙 파일 2개 + `Login.jsx`·`Contact.jsx` 수정.

2. **[마무리/사용자 가치] 헤더·히어로 로고를 새 배지로 통일 + 후보 로고 정리.**
   - 이유: 7/22 푸터 작업의 자연스러운 마무리, 시각적 일관성. 사용자 눈에 바로 보임.
   - 범위: `Logo.jsx`(1~2파일) + 루트 미사용 png 정리. 작음.

3. **[품질] 견고화** — `onSnapshot` error/loading UI, Contact URL 화이트리스트, 인증 에러 메시지 정리.

4. **[정리] 기술부채** — `src/_archive/` 제거, `Classes.jsx` 등 과대 파일 분할, `console` 정리, 데이터 중복 통합.

---

### 참고
- 페이지·관리자 기능은 실서비스 수준으로 완성돼 있어, 남은 것은 **보안 하드닝 + 로고 마무리 + 정리**가 핵심.
- 보안 §1의 "PII 실제 노출 여부"는 규칙 파일이 저장소에 없어 정적 분석만으로 단정 불가 → Firebase 콘솔 실배포 규칙 확인이 다음 확정 단계.
