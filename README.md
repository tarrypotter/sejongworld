# 세종월드교회

반응형 교회 홈페이지 시안입니다. https://tarrypotter.github.io/sejongworld/ (공식 홈페이지: http://poongyo.com/)

- `index.html`: 화면과 내용이 모두 들어 있습니다. 예배 시간, 부서 시간표(`groups`), 층별 안내, 소식, 앱 목록, 설교는 `<script type="application/json" id="data">`에서 고칩니다.
- 특별예배는 `specials`에 넣습니다. 일주일 전부터 첫 화면 큰 글이 바뀝니다. 시간이 정해지면 `"time": "11:00", "len": 90`을 추가하세요.
- 새 설교는 말씀 암송(`recite/verses.json`)과 큐티노트의 설교 목록에서 자동으로 읽습니다. 음성 설교는 화면에서 바로 재생됩니다.
- `manifest.webmanifest`, `sw.js`, `icons/`: 앱 설치(PWA)와 오프라인용입니다. `icons/` 그림이나 `sw.js`의 라이브러리 버전을 바꾸면 `sw.js`의 `CACHE` 번호를 올리세요.
- 노트, 기도, 내 부서는 사용자 기기에만 저장됩니다.
