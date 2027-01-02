# 함께 쓴 오픈소스와 자료

| 이름 | 쓰인 곳 | 라이선스 |
|---|---|---|
| [sql.js](https://github.com/sql-js/sql.js) | 성경 파일(SQLite) 읽기 | MIT |
| [Electron](https://www.electronjs.org) | 맥 앱 | MIT |
| Strong's Hebrew & Greek Dictionary | 원어 사전 | 퍼블릭 도메인 |
| [openscriptures/strongs](https://github.com/openscriptures/strongs) | 원어 사전 JSON | CC BY-SA |
| [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases) | 공개 성경 묶음의 원본 | MIT (각 번역본은 아래) |
| 개역한글 (1961) | 공개 성경 묶음 | 퍼블릭 도메인 |
| KJV (CrossWire) | 공개 성경 묶음 | GPL |
| ASV · YLT · Darby · WLC | 공개 성경 묶음 | 퍼블릭 도메인 |
| BSB | 공개 성경 묶음 | CC0 |
| Textus Receptus (TR) | 공개 성경 묶음 | CC BY-NC-SA 4.0 |
| Noto Sans KR · Noto Serif KR · Noto Serif Hebrew · Gowun Batang · Nanum Myeongjo · Gentium Book Plus | 글꼴 (맥 앱에 포함, 웹은 Google Fonts) | SIL Open Font License 1.1 |
| [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) | 리허설 화면의 3D 회중 | MIT, Copyright (c) 2020 Microsoft |
| [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) | 리허설 시선 연동 (얼굴 방향 인식) | Apache License 2.0 |

## 원어 한글 뜻 (app/lex-ko.json)
- 영어 짧은 뜻: STEPBible.org TBESH·TBESG (Translators Brief lexicon of Extended Strongs) 및 TAHOT·TAGNT(뜻 고르기용 빈도), CC BY 4.0, Tyndale House — https://github.com/STEPBible/STEPBible-Data
- 한국어 뜻은 위 영어 뜻을 렉시오에서 우리말로 옮긴 것이며, 고유명사는 개역한글(1961, 저작권 만료)의 표기를 따랐습니다. 같은 CC BY 4.0으로 나눕니다.

## 폰 리모컨 (app/vendor)
- PeerJS 1.5.5 — MIT License
- qrcode-generator — MIT License (Kazuhiko Arase)

## 성경 지도 (app/geo.json, app/geomap.js, app/vendor)
- 지명·인물·좌표·원어 번호: STEPBible.org TIPNR, CC BY 4.0 (Tyndale House)
- 위치 확실도·좌표 보정: OpenBible.info Bible Geocoding Data, CC BY 4.0
- 사건·인물 연결: Theographic Bible Metadata (Robert Rouse), CC BY-SA 4.0 — app/geo.json의 사건 자료는 같은 CC BY-SA 4.0으로 나눕니다. 사건 제목은 렉시오에서 우리말로 옮겼습니다.
- 지도 라이브러리: Leaflet 1.9 — BSD 2-Clause
- 오프라인 윤곽: Natural Earth (world-atlas) — 퍼블릭 도메인
- 바탕 지도 타일: © OpenStreetMap 기여자, ODbL

## 주석·사전 (app/bible/*.cdb, app/easton.json)
- 강단 주석 The Pulpit Commentary (1880~1919), 강해자 성경 The Expositor's Bible (1887~1896) — 퍼블릭 도메인
- 이스턴 성경 사전 Easton's Bible Dictionary (1897) — 퍼블릭 도메인 (Theographic 정리본에서 가져옴)

## 원문 분석 (app/macula/*.json, app/macula.js)
- MACULA Greek Linguistic Datasets, available at https://github.com/Clear-Bible/macula-greek/ — © Biblica, CC BY 4.0 (SBLGNT 본문 CC BY 4.0, Berean 낱말 뜻 퍼블릭 도메인)
- MACULA Hebrew Linguistic Datasets, available at https://github.com/Clear-Bible/macula-hebrew/ — © Biblica, CC BY 4.0 (WLC 본문 퍼블릭 도메인)
- 렉시오는 형태·역할·가리키는 말(referent) 자료만 씁니다. 허락을 받아 실린 의미 영역 자료(Louw-Nida/MARBLE `ln`·`domain`, SDBH `sdbh`·`lexdomain`·`coredomain`·`contextualdomain`)는 넣지 않았습니다.
- 히브리어 절 구분은 STEPBible TAHOT(CC BY)의 대응표로 한글 성경 절 구분에 맞췄습니다.

## 뜻 갈래 (app/ubs/*.json, app/ubsdict.js)
- UBS Dictionary of Biblical Hebrew (SDBH) · UBS Dictionary of the Greek New Testament — © United Bible Societies, CC BY-SA 4.0 (https://github.com/ubsicap/ubs-open-license)
- 렉시오는 스트롱 번호별로 나누고, 구절 표기를 한글 성경 절 구분(STEPBible TAHOT 대응표)에 맞췄습니다. 이렇게 바꾼 app/ubs 자료도 같은 CC BY-SA 4.0으로 공개합니다.

## 성경 개관 영상 (app/bpvideo.js)
- BibleProject 한국어 개관 영상 — 유튜브 영상을 그대로 넣어 보여 줄 뿐, 영상 파일은 렉시오에 없습니다. 영상의 저작권은 BibleProject에 있습니다 (bibleproject.com).

## 문장 구조도 (app/syntax/*.json)
- MACULA Greek (SBLGNT) · MACULA Hebrew (WLC) lowfat 구문 트리 — © Biblica, CC BY 4.0. 렉시오는 절 단위 역할·동사꼴만 뽑아 쓰고, 허락을 받아 실린 의미 영역 자료는 넣지 않았습니다. 히브리어 절 구분은 STEPBible TAHOT(CC BY) 대응표로 맞췄습니다.

## 한글(HWPX) 내보내기 (app/vendor/hwpx-tpl.json)
- python-hwpx (Apache-2.0)의 빈 문서 틀(Skeleton.hwpx)을 바탕으로 렉시오 글자 모양을 더해 만들었습니다.

## 가계도·연대표 (1.8.0)
- 인물 가족 관계(부모·배우자·형제·자녀)와 성경 사건 연대: **Theographic Bible Metadata** (Robert Rouse, https://github.com/robertrouse/theographic-bible-metadata) — CC BY-SA 4.0. 가공한 파일 `app/fam.json`도 같은 CC BY-SA 4.0으로 나눕니다.
- 인물 한글 이름: 앱의 원어 사전(lex-ko) 이름 항목과 STEPBible TIPNR(CC BY 4.0) 연결, 일부는 직접 옮김.
- 연대표의 왕·선지자·사사 연대: 어셔(Ussher) 전통 연대와 틸레(Thiele) 왕정 연대를 바탕으로 한 대략값(직접 정리).
- 지도 지명 설명 995곳의 한글 번역: TIPNR·OpenBible 영문 설명을 직접 우리말로 옮긴 것(원 자료 라이선스를 따름).
