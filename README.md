# Joyhome Academy Management System (JOYHOME)

## 프로젝트 개요
Joyhome Academy Management System은 영어 학원 운영에 필요한 모든 기능을 통합적으로 관리하는 종합 관리 플랫폼입니다.
학생, 강사, 수업 일정, 출결, 수강료 납부 및 상담 일지를 실시간으로 관리할 수 있도록 설계되었습니다.

## 주요 기능 및 페이지 특성

### 1. Dashboard (대시보드)
- 학원의 전체적인 상태를 한눈에 파악할 수 있는 메인 페이지입니다.
- 주요 지표(전체 학생 수, 오늘 출석 인원, 미납 내역 등)를 요약하여 보여줍니다.
- 학원 운영 관련 할 일(To-do) 리스트를 관리합니다.

### 2. Today's Classes (오늘의 수업)
- 당일 진행되는 수업 일정을 실시간으로 보여주는 전용 뷰입니다.
- 각 수업별 학생들의 실시간 출석 현황을 시각화(프로그레스 바 등)하여 표시합니다.
- 특정 간격으로 데이터를 자동 갱신(Refresh)하여 최신 상태를 유지합니다.

### 3. Student Management (학생 관리)
- 학생 정보의 CRUD(생성, 조회, 수정, 삭제)를 담당합니다.
- 학생별 상세 정보(학교, 학년, 학부모 연락처, 소속 반 등)를 관리합니다.
- 사진 업로드 및 핀 번호(출결용) 관리가 가능합니다.

### 4. Class Management (수업 관리)
- 수업 시간표, 강의실, 담당 강사 및 배정된 학생들을 관리합니다.
- 요일별 수업 설정을 통해 '오늘의 수업' 페이지와 연동됩니다.

### 5. Attendance & Kiosk (출결 관리)
- 학생들의 일일 출결 상태(출석, 결석, 조퇴, 등원/하원)를 기록합니다.
- **Kiosk 모드**: 학생들이 직접 핀 번호를 입력하여 등/하원 처리를 할 수 있는 인터페이스를 제공합니다.

### 6. Payments (수납 관리)
- 수강료 청구 및 납부 상태를 월별/학생별로 추적합니다.
- 미납자 명단 확인 및 납부 완료 처리를 지원합니다.

### 7. Counseling (상담 관리)
- 학생 및 학부모와의 상담 내역을 기록하고 누적 관리합니다.
- 학생별 상담 히스토리를 통해 지속적인 관리가 가능하도록 돕습니다.

---

## 시스템 구조 및 기술 스택

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS (현대적인 UI/UX 및 Glassmorphism 디자인 적용)
- **Icons**: Lucide React
- **Internationalization**: 3개국어 지원 (한국어, 영어, 베트남어)

### Database & Backend (Firebase)
- **Firebase Auth**: 학원 관리자 로그인 및 인증 처리를 담당합니다.
- **Cloud Firestore**: 모든 실시간 데이터를 저장하며, `onSnapshot`을 통해 클라이언트와 실시간 동기화를 수행합니다.
- **데이터 구조화**: 
  - `artifacts/{appId}/public/data/` 경로 하위에 컬렉션(students, classes, teachers, attendance, payments 등)이 구성됩니다.
  - `appId`를 통한 멀티테넌트(Multi-tenant) 구조를 지원합니다.

### 데이터 연동 방식
- **Real-time Sync**: Firebase의 실시간 리스너를 사용하여 별도의 새로고침 없이도 모든 기기에서 최신 데이터가 반영됩니다.
- **Demo Mode**: DB 연결 없이도 시스템을 테스트해볼 수 있도록 로컬 가상 데이터를 사용하는 데모 모드를 지원합니다.
- **Dynamic Config**: `localStorage`나 글로벌 변수를 통해 Firebase 설정을 동적으로 변경하여 다른 DB 인스턴스에 접속할 수 있습니다.

---

## 실행 방법 (How to Run)

본 프로젝트는 Vite를 기반으로 하며, 다음 명령어를 통해 실행할 수 있습니다.

1. **의존성 설치**:
   ```powershell
   npm install
   ```

2. **개발 서버 실행**:
   ```powershell
   npm run dev
   ```
   실행 후 터미널에 표시되는 로컬 주소(예: `http://localhost:5173`)로 접속합니다.

3. **빌드**:
   ```powershell
   npm run build
   ```

---

## 환경 복구 및 설정 이력 (Environment Restoration)

초기 프로젝트의 실행 환경이 구성되지 않은 상태에서 Antigravity를 통해 다음과 같은 복구 작업이 수행되었습니다.

1. **Vite 환경 구축**: 프로젝트 루트에 `package.json`, `index.html`, `vite.config.js`를 생성하여 React + Vite 개발 환경을 조성했습니다.
2. **Tailwind CSS 설정**: 학원의 세련된 UI를 유지하기 위해 `tailwind.config.js` 및 `postcss.config.js`를 생성하고 관련 의존성을 설치했습니다.
3. **빌드 오류 해결**: PostCSS 설정 로드 오류 및 ESM/CommonJS 호환성 문제를 해결하여 `npm run dev`가 안정적으로 동작하도록 조치했습니다.
4. **의존성 동기화**: `firebase`, `lucide-react`, `zod` 등 프로젝트 코드에서 참조하는 모든 외부 라이브러리를 설치 완료했습니다.

---

## 향후 개발 참고 사항 (Antigravity용)
- 이 `README.md` 파일은 전체 시스템의 블루프린트 역할을 합니다.
- 기능 추가나 레이아웃 수정 시 이 문서를 기반으로 각 페이지의 유기적인 연동(예: 수업 변경 시 '오늘의 수업' 반영 등)을 우선적으로 고려해야 합니다.
- DB 스키마 변경 시 `src/lib/firebase.js`의 `getCollection` 헬퍼 함수와 `src/data/initialData.js`의 구조를 동기화해야 합니다.

---

## 최근 개발 업데이트 (2025-12-27)

### 1. 수업 스케줄 유연성 강화 (Class Scheduling Flexibility)
- **요일별 시간 설정 도입**: 기존의 단일 시작/종료 시간 방식에서 벗어나, 요일별로 서로 다른 수업 시간을 설정할 수 있도록 개선했습니다 (예: 월요일 09:00-11:00, 금요일 13:00-15:00).
- **Edit Class Modal 개선**: 요일 선택 UI를 세로형 토글 리스트로 변경하고, 각 요일 활성화 시 개별 시간 입력 필드가 나타나도록 수정했습니다.
- **Timetable & Card View 업데이트**: 'Varied Schedule' 표시를 지원하며, 시간표 뷰에서도 요일별 정확한 시간에 수업이 렌더링되도록 로직을 고도화했습니다.
- **시간표 범위 조정**: 수업 시간표의 표시 시간을 오전 6시 ~ 오후 10시(22:00)로 확장했습니다.

### 2. 데이터 가져오기/내보내기 (Excel Import/Export)
- **수업(Classes) 페이지**:
  - CSV/Excel 파일을 통한 수업 데이터 일괄 등록(Import) 및 백업(Export) 기능을 추가했습니다.
  - 복잡한 요일별 스케줄 데이터도 텍스트 형식으로 변환하여 입출력이 가능하도록 처리했습니다.
- **학생(Students) 페이지**:
  - 학생 데이터 Import 시 `Class IDs`와 `PIN` 컬럼을 지원하도록 기능을 확장했습니다.
  - **스마트 클래스 배정**: Import 시 Class ID뿐만 아니라 **Class Name**(수업명)으로도 자동으로 매칭하여 수업을 배정하는 로직을 추가했습니다.


### 3. UI/UX 개선
- **Today's Classes**: 긴 학생 이름이 잘리는 문제를 해결하기 위해, 이름 길이에 따라 폰트 크기가 자동으로 조절되는(Auto-sizing text) 기능을 구현했습니다.

---

## 최근 개발 업데이트 2 (2025-12-27)

### 1. Today's Classes (오늘의 수업) 기능 강화
- **교사명 표시 오류 수정**: 수업 카드에 교사 이름이 올바르게 표시되지 않던 문제를 해결했습니다 (ID lookup 방식 적용).
- **Admin Lock (관리자 잠금) 기능**:
  - 학생 출석 체크 시 매번 비밀번호를 묻는 번거로움을 줄이기 위해 **Admin Lock/Unlock** 버튼을 추가했습니다.
  - Unlock 상태(초록색)에서는 비밀번호 없이 즉시 출석 체크가 가능하며, Lock 상태에서는 기존대로 비밀번호(`1q2w`)를 요구합니다.
  - 단, 보너스 점수 부여(더블 클릭)는 중요도에 따라 Unlock 상태에서도 비밀번호를 요구하도록 설계했습니다.
- **일괄 출석 (Mark All Present)**: 해당 수업의 결석 학생들을 한 번에 '출석' 상태로 변경하는 버튼을 추가했습니다.
- **사진 보기/숨기기 (Photo Toggle)**: 
  - 화면 공간 효율을 위해 학생 사진을 숨기고 이름만 리스트 형태로 볼 수 있는 토글 옵션을 추가했습니다.
  - 사진 숨김 시 카드가 컴팩트해지며 더 많은 학생을 한 화면에서 볼 수 있습니다.
- **UI 디테일 수정**: 보너스 점수 배지 위치를 카드 우측 상단 모서리로 이동하여 가시성을 높였습니다.

### 2. Class Management (수업 관리) 개선
- **수업 입력 UI 개선 (Edit Modal)**:
  - 수업 유형(Type)과 수업료(Fee) 입력란을 나란히 배치하여 가독성을 높였습니다.
  - **Monthly Flat**: 기존 'Period' 타입을 UI 상에서 'Monthly Flat'으로 명칭을 변경하여 의미를 명확히 했습니다.
  - **수업료 포맷팅**: 입력 시 천 단위 구분 기호(.)를 자동 적용하고, 단위(VND)를 명시했습니다.
- **수업 카드 가독성 강화**:
  - **스케줄 정렬**: 요일별 스케줄이 뒤섞여 나오지 않고 월~일 순서대로 정렬되도록 수정했습니다.
  - **시간 표기**: 24시간제 대신 **AM/PM** 12시간제 표기를 적용하여 혼동을 방지했습니다.
  - **수업료 표시**: 불필요한 달러($) 아이콘을 제거하고 `VND` 단위를 명확히 표기했습니다.

### 3. 학생 가져오기 (Student Import)
- **클래스명 매칭 지원**: 엑셀/CSV 업로드 시 클래스 ID를 몰라도 **클래스 이름**을 입력하면 자동으로 해당 수업을 찾아 학생을 배정하는 스마트 매칭 로직을 적용했습니다.

### 4. Hosting Migration (호스팅 이전)
- **Firebase Hosting 도입**: 
  - 기존 Netlify 호스팅에서 **Firebase Hosting**으로 인프라를 이전했습니다.
  - `firebase.json` 및 `.firebaserc` 설정을 통해 배포 파이프라인을 구축했습니다.
  - `firebase deploy` 명령어로 빌드된 결과물(`dist`)을 즉시 배포할 수 있는 환경을 마련했습니다.

---

---

## 최근 개발 업데이트 3 (2026-01-05)

### 1. 요일별 수업 시간 표시 고도화 (Refined Class Time Display)
- **가변 스케줄 지원**: `GRADE 2-1` 수업과 같이 요일마다 시간이 다른 수업이 **대시보드**와 **오늘의 수업** 탭에서 현재 요일에 맞는 정확한 시간으로 표시되도록 로직을 수정했습니다.
- **정렬 로직 개선**: 오늘의 수업 리스트에서 각 수업의 '오늘 시작 시간'을 기준으로 상호 정렬되도록 고도화되었습니다.

### 2. 강사 표시 로직 개선 (Enhanced Instructor Display)
- **강사명 Fallback**: 데이터베이스의 `teachers` 컬렉션에서 강사 정보를 찾지 못할 경우, 수업 데이터 자체에 기록된 `instructor` 텍스트를 우선적으로 표시하여 'Unknown' 노출을 최소화했습니다.

### 3. 배포 가이드 및 문서화
- **배포 명령어 명시**: 멀티 프로젝트 환경에서도 안전하게 대상 서버를 선택할 수 있도록 `firebase use` 명령어를 배포 가이드에 추가했습니다.
- **Technical Details 확장**: Firebase 프로젝트 ID 및 주요 컬렉션 구조를 README에 명기하여 유지보수 편의성을 높였습니다.

---

## 최근 개발 업데이트 4 (2026-01-09)

### 1. 수업료 현황 및 고지서 출력 기능 (Tuition Fee Display & Print)
- **수업료 계산 로직 구현**: 
  - **Monthly Flat**: 월 정액제 수업료 지원.
  - **Session-based**: 실제 출석 횟수에 따른 자동 계산 기능 (`출석 횟수 x 세션당 수업료`).
- **Tuition Modal 통합**: 수업 카드에 '수업료 현황' 버튼을 추가하여 월별 수강료 상세 내역을 즉시 확인할 수 있게 했습니다.
- **실제 출석 일자 표시**: 수강료 내역에 해당 월의 구체적인 출석 날짜(예: Dates: 6, 13, 20...)를 표시하여 증빙 기능을 강화했습니다.
- **A4 고지서 출력 최적화**:
  - **전문 레이아웃**: 학원 로고, 학생별 내역, 합계 금액, 담당 강사 및 원장 서명란이 포함된 A4 전용 출력 뷰를 구현했습니다.
  - **디자인 세밀 조정**: 상단 여백을 줄이고 줄 간격과 패딩을 최소화하여 효율적인 공간 활용이 가능하게 했으며, 9pt~10pt 폰트로 전문성을 높였습니다.

### 2. UI/UX 및 데이터 관리 개선
- **가독성 중심 UI**: 수강료 명단에서 불필요한 학년(Grade) 표시를 제거하고 출석 날짜 위주로 재구성했습니다.
- **다국어 환경 최적화**: 수업료 관련 모든 인터페이스에 한국어, 영어, 베트남어 번역을 완벽히 적용했습니다.
- **버전 관리 자동화**: 사이드바와 모바일 헤더에 빌드 버전(v1.2.7) 및 빌드 날짜(260228)를 명시하여 시스템 업데이트 상태를 쉽게 확인하도록 했습니다.

---

## 최근 개발 업데이트 5 (2026-02-28)

### 1. 오늘의 수업 (Today's Classes) 사용성 개선
- **날짜 이동 방지 로직 (Navigation Lockdown)**:
  - 특정 수업을 선택하여 출석 체크 모드에 진입했을 때, 상단의 날짜 이동 버튼(이전/다음/날짜 선택)이 자동으로 비활성화되도록 수정했습니다.
  - 이는 출석 체크 도중 실수로 날짜를 변경하여 데이터가 꼬이는 현상을 방지하기 위함이며, 'Back to List'를 통해 리스트로 돌아갈 때 다시 활성화됩니다.
- **UI 시각화**: 날짜 이동 컨트롤 비활성화 시 불투명도(Opacity) 조절을 통해 상태를 명확히 인지하도록 디자인을 개선했습니다.

### 2. 학생 상세 모달 (Student Detail Modal) 고도화
- **정교한 출결 캘린더 (Vaild Days Only)**:
  - 캘린더에 모든 날짜를 표시하는 대신, 해당 학생이 실제로 수강 신청한 수업의 요일만 필터링하여 표시하도록 로직을 개선했습니다.
  - **과거 출결 자동 추적**: 기록이 없는 과거의 수업일은 자동으로 '결석(Absent)' 상태(빨간색)로 표시하여, 누락된 출결 관리가 지표상에 즉시 나타나도록 했습니다.
- **인쇄(Print) 기능 고도화**:
  - **A4 가로 최적화**: 브라우저 인쇄 시 A4 가로(Landscape) 레이아웃에 최적화된 専用 스타일시트를 적용했습니다.
  - **2열 그리드 레이아웃**: 출결 현황이 가로로 넓게 배치되어 한 눈에 들어오도록 개선했으며, 인쇄 시 불필요한 UI(닫기 버튼, 탭 전환 등)는 자동으로 숨김 처리됩니다.

### 3. PWA 및 모바일 최적화
- **Service Worker & Manifest**: `manifest.json` 및 `firebase-messaging-sw.js` 설정을 점검하여 모바일에서의 '홈 화면에 추가' 기능 및 백그라운드 푸시 알림 기반을 최적화했습니다.

---

## Firebase & Hosting 상세 정보 (Technical Details)

프로젝트 운영에 필요한 Firebase 및 호스팅 설정 정보입니다.

### 1. Firebase 프로젝트 정보
- **Project Name**: Joyhome Academy
- **Project ID**: `joyhome-english-center`
- **Services Used**: 
  - **Authentication**: 관리자 로그인 및 인증
  - **Cloud Firestore**: 실시간 데이터 저장소
  - **Hosting**: 웹 애플리케이션 배포

### 2. 호스팅 정보 (Hosting)
- **Main URL**: [https://joyhome-english-center.web.app](https://joyhome-english-center.web.app)
- **Secondary URL**: [https://joyhome-english-center.firebaseapp.com](https://joyhome-english-center.firebaseapp.com)
- **배포 방법**:
  ```powershell
  firebase login
  firebase use joyhome-english-center
  npm run build
  firebase deploy
  ```

### 3. 데이터베이스 정보 (Firestore)
- **데이터 루트 경로**: `artifacts/{appId}/public/data/`
- **주요 컬렉션(Collections)**:
  - `students`: 원생 기본 정보 및 상태
  - `classes`: 수업 시간표, 강의실, 담당 강사 정보
  - `teachers`: 강사 인적 사항 및 담당 과목
  - `attendance`: 등/하원 출결 기록
  - `payments`: 수강료 수납 및 미납 내역
  - `counseling`: 학생/학부모 상담 일지
  - `todos`: 업무 할 일 리스트
- **구성 전략**: `appId`를 통한 멀티테넌트 구조를 지원하며, 기본 `appId`는 `default-app-id`를 사용하거나 동적으로 설정 가능합니다.

### 4. 보안 및 인증 (Security)
- **관리자 전용 PIN**: 일부 민감한 동작(보너스 점수 부여 등)에는 시스템 내부적으로 설정된 인증 로직이 적용됩니다.
- **Dynamic Config**: 시스템 설정(Settings) 메뉴를 통해 언제든지 다른 Firebase 인스턴스(JSON Config)로 전환하여 접속할 수 있습니다.

