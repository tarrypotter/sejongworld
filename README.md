# 세종월드교회

`index.html` 한 파일로 된 반응형 교회 홈페이지 시안입니다. 공식 홈페이지는 http://poongyo.com/ 입니다.

- 예배 시간, 성전, 층별 안내, 소식, 설교 목록은 `index.html` 안의 `<script type="application/json" id="data">`에서 고칩니다.
- 특별예배는 `specials`에 넣습니다. 시간이 정해지면 `"time": "11:00", "len": 90`을 추가하고 화면 문구를 확인하세요.
- 새 설교는 말씀 암송(`recite/verses.json`)과 큐티노트(`QT/captions/index.json`)에서 자동으로 읽습니다.
- 노트와 기도는 사용자 기기의 IndexedDB에만 저장됩니다.
