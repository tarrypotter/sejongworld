# 세종월드교회

반응형 교회 홈페이지 시안입니다. https://tarrypotter.github.io/sejongworld/ (공식 홈페이지: http://poongyo.com/)

- `index.html`: 화면과 기본 내용이 모두 들어 있습니다. 예배 시간(`services`), 부서(`groups`), 층별 안내, 앱 목록, 설교는 `<script type="application/json" id="data">`에 있습니다.
- `admin/`: 관리자 화면입니다. 주보를 올리고 고치고 지우며, 예배와 부서 시간을 바꿉니다. 여기서 저장한 시간이 `index.html`의 기본값보다 먼저 쓰입니다.
- `admin/`: 관리자 앱(PWA). 홈페이지 앱과 따로 설치됩니다. 쓰던 주보는 그 기기에만 저장되고, 로그아웃하면 지워집니다.
- `admin/read.js`: 주보 파일(hwp, hwpx, docx, pdf)이나 사진에서 예배 순서, 교회 소식, 목회 일정, 계좌를 읽어 칸을 채웁니다. 모두 관리자의 기기 안에서 처리합니다.
- 주보는 주일 날짜 하나에 하나씩 있고, 주일부터 토요일까지 그 주의 정보로 보여 줍니다.
- 홈페이지는 열 때 최근 주보 3개만 읽습니다. 지난 주보는 Firestore에 그대로 있고, 목록에서 더 보거나 주소로 열 때 읽습니다. 한 번 본 것은 인터넷이 없어도 다시 보입니다(`sw.js`).
- 설교는 큐티노트(`tarrypotter/QT`)와 설교 말씀 암송의 목록에서 자동으로 읽습니다. 관리자 화면의 '설교'에서 유튜브 주소나 음성 주소로 직접 넣을 수도 있고, 같은 날짜면 관리자가 올린 것이 먼저 나옵니다(Firestore `site/info`의 `sermons`).
- `firestore.rules`: 누구나 읽고, 관리자 계정 하나만 쓸 수 있습니다. 고친 뒤 `firebase deploy --only firestore`로 반영합니다.
- `manifest.webmanifest`, `sw.js`, `icons/`: 앱 설치(PWA)와 오프라인용입니다. `icons/` 그림이나 라이브러리 버전을 바꾸면 `sw.js`의 `CACHE` 번호를 올리세요.
- 관리자 화면 시험: `firebase emulators:start`를 켜고, localhost에서 `sessionStorage.emu=1`을 넣은 뒤 새로 고칩니다.
- 시작 화면: 앱으로 열면 아이콘이 있는 초록 화면이 잠깐 떴다가 걷힙니다(`index.html`의 `#launch`, 한 번 켤 때 한 번). 아이폰과 아이패드는 `splash/` 그림을 먼저 그립니다. 색은 `manifest.webmanifest`의 `background_color`, `#launch`, `splash/` 그림 세 곳이 같아야 합니다. 브라우저에서 보려면 주소에 `?splash`를 붙입니다(누르면 걷힘).
