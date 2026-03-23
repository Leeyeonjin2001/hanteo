# 개발 요청서

> 상태: 📋 요청 → 🟡 개발중 → 🔵 개발완료 → 🟢 검수완료
> 규칙: 스펙을 최대한 상세하게. 서비스 본질 연결 한 줄 포함.

---

## 요청 목록

---

### DEV-001: 프로젝트 기본 구조 + 라우팅 + 공통 레이아웃
- **상태**: 🟢 검수완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 이 기능은 팬덤 반응 분석 데모의 **4개 화면 간 네비게이션 구조**를 위해 필요
- **참조**: docs/PRD.md (섹션 6. 화면 목록), docs/IMPLEMENTATION-PLAN.md (Phase 0)
- **상세 스펙**: (생략 — 위 참조)
- **구현 메모**: react-router-dom 설치, BrowserRouter+Routes 라우팅 설정 (/, /webtoon, /streaming, /youtube). Layout 컴포넌트: 좌측 사이드바(240px, 로고+4개 NavLink+활성 상태) + 우측 헤더+콘텐츠. 4개 빈 페이지 생성. Vite 템플릿 코드 제거. hooks 결과: ✅ 4 ⚠️ 3 ❌ 0 — 통과 (WARN은 백엔드 없는 데모라 해당 없음)
- **검수 결과**: ✅ 통과. 라우팅 4개 경로 정상, NavLink 활성 상태 정상, Layout 구조(사이드바+헤더+콘텐츠) 스펙 일치, CSS 변수 기반 디자인 토큰 사용, 빌드 성공.

---

### DEV-002: 더미 데이터 생성 (웹툰 + 스트리밍 + 유튜브)
- **상태**: 🟢 검수완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 이 기능은 팬덤 반응 분석 데모의 **모든 차트와 시각화의 데이터 소스**를 위해 필요
- **참조**: docs/PRD.md (섹션 8. 더미 데이터 요구사항), docs/IMPLEMENTATION-PLAN.md (Phase 1)
- **상세 스펙**: (생략 — 위 참조)
- **구현 메모**: webtoon-comments.json 1000개 (KR/JP/US/TH 각 250개, 작품별 500개, 국가별 감정 비율 스펙 일치), streaming-chat.json (60분 chatData + 5개 hotMoments), youtube-videos.json (8개 영상, segments+sentimentBreakdown 포함). 빌드 성공.
- **검수 결과**: ✅ 조건부 통과. 스트리밍/유튜브 데이터 전체 통과. 웹툰 댓글: 총 개수(1000), 국가별 비율(250씩), 감정 비율(KR 60%/JP 75.2%/US 44.8%/TH 70.4%), 다국어 텍스트 모두 정상. 단, 시간대 패턴이 스펙과 불일치 → DEV-003에서 수정.

---

### DEV-003: 웹툰 댓글 데이터 개선 (시간대 패턴 + 리얼리티 강화)
- **상태**: 🟢 검수완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 이 기능은 팬덤 반응 분석 데모의 **국가별 시간대 차이 시각화** 및 **실제 서비스 느낌의 완성도**를 위해 필요
- **참조**: docs/PRD.md (F1-1, 섹션 8), DEV-002 검수 결과
- **상세 스펙**:
  1. **시간대 패턴 수정** — `src/data/webtoon-comments.json`의 timestamp 수정
     - KR 댓글: 현지 시간(KST, UTC+9) 기준 18~23시에 70% 이상 집중
     - JP 댓글: 현지 시간(JST, UTC+9) 기준 22~02시에 70% 이상 집중
     - US 댓글: 현지 시간(EST, UTC-5) 기준 08~12시에 70% 이상 집중
     - TH 댓글: 현지 시간(ICT, UTC+7) 기준 14~18시에 70% 이상 집중
     - timestamp는 UTC(Z)로 저장, 각 국가 현지 시간 기준으로 위 패턴 적용
  2. **댓글 필드 추가** — 실제 네이버웹툰 댓글 구조에 맞춤
     - `likes`: 좋아요 수 (10~5000 범위, BEST 댓글은 1000 이상)
     - `dislikes`: 싫어요 수 (0~200 범위)
     - `replies`: 답글 수 (0~150 범위)
     - `isBest`: boolean — 상위 인기 댓글 여부 (국가별 상위 5개씩 = 총 20개)
  3. **댓글 텍스트 리얼리티 개선** — 실제 웹툰 팬 댓글 톤 반영
     - **한국어(KR) 예시 톤**: "중간에 체스말 잃어버리는 전개.. 하..", "설레는 댓글창 열기", "작가가 이 작품을 버렸다는걸 표현한거네요 역시 작가님", "소름 돋았다 진짜", "이번 화 미쳤다 개추"
     - **일본어(JP)**: "今回の展開は鳥肌もの！", "作者天才すぎる", "毎週楽しみにしてます", "泣いた...マジで泣いた", "神回確定"
     - **영어(US)**: "The plot twist was insane!", "Honestly the pacing feels off this arc", "Tower of God never misses", "Mid chapter tbh", "GOAT webtoon no debate"
     - **태국어(TH)**: "ตอนนี้สุดยอดมาก!", "รอทุกสัปดาห์เลย", "อ่านแล้วน้ำตาไหล", "เนื้อเรื่องดีมากค่ะ", "ชอบตัวละครนี้ที่สุด"
     - **중국어(CN)도 추가**: country에 `"CN"` 추가, 총 5개국으로 확장
       - 중국어 예시: "这一话太精彩了！", "作者是天才吧", "每周都在等更新", "剧情神展开", "看哭了真的"
       - CN 감정 비율: 긍정 65%, 부정 15%, 중립 20%
       - CN 시간대: 현지(CST, UTC+8) 기준 20~24시에 70% 이상 집중
       - CN 댓글 수: 200개 추가 (총 1,200개로 확장)
     - 각 국가별 최소 30개 이상의 다양한 댓글 텍스트 풀 사용 (반복 최소화)
  4. **기존 유지 사항**
     - 감정 비율(KR 60%/JP 75%/US 45%/TH 70%)은 현재 그대로 유지
     - 작품별 500개씩 분배 유지 (CN 200개는 100개씩)
     - episode 범위 1~20 유지
- **의존 관계**: DEV-002 이후
- **테스트 방법**:
  - 총 댓글 수: 1,200개 (KR 250 + JP 250 + US 250 + TH 250 + CN 200)
  - 시간대 패턴: 각 국가의 지정 시간대에 70% 이상 집중
  - 새 필드(likes, dislikes, replies, isBest) 존재 확인
  - isBest 댓글이 국가별 5개씩 총 25개
  - CN 데이터 추가 확인 (200개, 감정 비율 정상)
  - 댓글 텍스트가 실제 팬 톤에 가까운지 확인
  - 기존 감정 비율 유지 확인
  - `npm run build` 성공
- **구현 메모**: 1200개 재생성 (KR250+JP250+US250+TH250+CN200). UTC 기반 시간대 변환 적용 (peak 75~79% 달성). likes/dislikes/replies/isBest 필드 추가. 국가별 30개+ 댓글 풀. isBest 국가별 5개씩 25개. 빌드 성공.
- **검수 결과**: ✅ 전항목 통과. 총 1,200개 정확, 국가별 분배 정확, 감정 비율 스펙 일치, 시간대 패턴 모두 70%+ 달성(KR 79.2%/JP 74.8%/US 78%/TH 78%/CN 76.5%), 새 필드 존재, isBest 25개, 댓글 텍스트 다양성 확보(53~61개).

---

### DEV-004: 모듈 1 — 웹툰 댓글 분석 대시보드
- **상태**: 🟢 검수완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 이 기능은 팬덤 반응 분석 데모의 **웹툰 글로벌 팬 반응을 시각적으로 증명**하기 위해 필요
- **참조**: docs/PRD.md (F1-1~F1-4), docs/IMPLEMENTATION-PLAN.md (Phase 2)
- **상세 스펙**:
  1. **페이지 레이아웃** (`src/pages/WebtoonAnalysis.jsx`)
     - 상단: 필터 영역 — 작품 선택 드롭다운 (전체 / 나 혼자만 레벨업 / 신의 탑)
     - 본문: 2x2 그리드 레이아웃으로 4개 차트 배치
  2. **F1-1: 시간대별 댓글량 바 차트** (`src/components/webtoon/HourlyChart.jsx`)
     - Recharts BarChart 사용
     - X축: 0~23시, Y축: 댓글 수
     - 피크 시간대 바를 primary 색상으로 강조, 나머지는 연한 색
     - 작품 필터 연동
  3. **F1-2: 감정 분석 파이 차트** (`src/components/webtoon/SentimentPieChart.jsx`)
     - Recharts PieChart (도넛형)
     - 3개 세그먼트: 긍정(green-500), 부정(red-500), 중립(gray-400)
     - 중앙에 총 댓글 수 표시
     - 각 세그먼트 비율(%) 라벨 표시
     - 작품 필터 연동
  4. **F1-3: 국가별 반응 비교** (`src/components/webtoon/CountryComparisonChart.jsx`)
     - Recharts BarChart (Stacked 또는 Grouped)
     - X축: 국가 (한국, 일본, 미국, 태국, 중국)
     - Y축: 비율 (%)
     - 각 바에 긍정/부정/중립 비율 스택
     - **이것이 핵심 차트** — 국가 간 차이가 한눈에 보여야 함
     - 작품 필터 연동
  5. **F1-4: 회차별 감정 추이 라인 차트** (`src/components/webtoon/EpisodeTrendChart.jsx`)
     - Recharts LineChart 사용
     - X축: 회차 (1~20), Y축: 긍정 비율 (%)
     - 작품별 라인 (나혼렙: primary색, 신의탑: indigo색)
     - 툴팁에 해당 회차의 감정 비율 표시
  6. **데이터 처리 유틸리티** (`src/utils/webtoonDataUtils.js`)
     - `getHourlyDistribution(comments, filters)` — 시간대별 집계
     - `getSentimentBreakdown(comments, filters)` — 감정 비율 계산
     - `getCountryComparison(comments, filters)` — 국가별 비교
     - `getEpisodeTrend(comments, filters)` — 회차별 추이
  7. **디자인 규칙**
     - 각 차트를 흰색 카드(bg-white rounded-lg shadow-sm p-6)로 감싸기
     - 카드 상단에 차트 제목 (text-sm font-semibold)
     - Recharts 색상은 tokens.css 변수와 일치
- **의존 관계**: DEV-003 이후 (데이터 개선 완료 후)
- **테스트 방법**:
  - `/webtoon` 페이지에서 4개 차트 모두 렌더링 확인
  - 작품 필터 변경 시 모든 차트가 업데이트됨
  - 국가별 비교 차트에서 5개국의 감정 비율 차이가 시각적으로 명확
  - 시간대 차트에서 피크 시간대가 하이라이트됨
  - 데스크탑 기준 (최소 1280px 너비에서 정상 표시)
  - `npm run build` 성공
- **구현 메모**: WebtoonAnalysis 페이지에 작품 필터(전체/나혼렙/신의탑) + 2x2 그리드 4개 차트 구현. HourlyChart(시간대별 바차트, 피크 하이라이트), SentimentPieChart(도넛형, 중앙 총 댓글수), CountryComparisonChart(5개국 스택드 바차트), EpisodeTrendChart(2작품 라인차트). webtoonDataUtils.js 유틸리티 (UTC→현지 시간 변환 포함). hooks ✅ 4 ⚠️ 3 ❌ 0 통과. 빌드 성공.
- **검수 결과**: ✅ 전항목 통과. 4개 차트 컴포넌트 모두 Recharts 정상 사용, 필터 연동, 디자인 규칙(카드 래핑, CSS 변수, Tailwind 클래스) 준수. UTC→현지 시간 변환 로직 정확. 코드 구조(컴포넌트/유틸리티 분리) 양호.

---

### DEV-005: 모듈 2 — 스트리밍 반응 추적 대시보드
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 이 기능은 팬덤 반응 분석 데모의 **라이브 스트리밍 중 핫 모먼트와 국가별 반응을 추적**하는 기술을 증명하기 위해 필요
- **참조**: docs/PRD.md (F2-1~F2-4), docs/IMPLEMENTATION-PLAN.md (Phase 3)
- **상세 스펙**:
  1. **페이지 레이아웃** (`src/pages/StreamingAnalysis.jsx`)
     - 상단: 스트리밍 정보 카드 (제목, 아티스트, 날짜, 총 시청자 수)
     - 중단: 타임라인 반응 그래프 (전체 폭 사용)
     - 하단: 핫 모먼트 카드 리스트
  2. **F2-1: 타임라인 반응 그래프** (`src/components/streaming/TimelineChart.jsx`)
     - Recharts AreaChart 사용
     - X축: 0~60분, Y축: 분당 채팅 수
     - Area fill: 연한 primary 색상 (gradient 적용)
     - **핫 모먼트 시점에 마커 표시** (수직 점선 + 라벨)
     - 핫 모먼트 마커 클릭 시 해당 카드로 스크롤 (선택사항)
     - **국가별 라인 표시 기능**: 전체 채팅 수 아래에 국가별 채팅 수를 다른 색상 라인으로 오버레이
       - KR: primary 색상, JP: indigo, US: red, TH: green
       - 토글로 국가별 라인 on/off 가능
  3. **F2-2 + F2-3 + F2-4: 핫 모먼트 카드** (`src/components/streaming/HotMomentCard.jsx`)
     - 카드형 UI, 가로 스크롤 또는 세로 리스트
     - 각 카드 포함 내용:
       - 시간 표시 (예: "32:15")
       - **상황 태그** (예: "아티스트가 한국 떡볶이 먹방")
       - 총 채팅 수 (해당 시점)
       - **국가별 반응 비율** — 프로그레스 바 형태 (KR 45% / JP 30% / US 15% / TH 10%)
       - 감정 분석 결과 (긍정/부정/중립 비율)
     - 핫 모먼트 5개 카드
  4. **국가별 시청자 순위 변화 (추가 기능 — 스트리밍 레퍼런스 반영)**
     - 아까 공유해주신 스트리밍 순위 차트 컨셉 반영
     - `src/components/streaming/CountryRankChart.jsx`
     - Recharts LineChart 또는 커스텀 차트
     - X축: 시간(0~60분), Y축: 순위 (1위~4위, Y축 역순)
     - 국가별 라인이 시간에 따라 순위가 변하는 차트
     - 특정 시점 마우스오버 시 해당 시점의 국가별 시청자 수 툴팁
     - **핫 모먼트 시점에서 순위 변동이 급격하게 일어나도록** (예: 떡볶이 먹방 시 JP가 1위로 급상승)
  5. **데이터 처리 유틸리티** (`src/utils/streamingDataUtils.js`)
     - `getTimelineData(streamingData)` — 분 단위 채팅 수 + 국가별 분해
     - `getHotMoments(streamingData)` — 핫 모먼트 리스트
     - `getCountryRankData(streamingData)` — 국가별 순위 변화 데이터
  6. **스트리밍 더미 데이터 보강** (필요 시)
     - streaming-chat.json에 국가별 순위 데이터 추가
     - 각 분 단위 데이터에 국가별 순위(`ranks: { KR: 1, JP: 2, ... }`) 필드 추가
  7. **디자인 규칙**
     - 모듈 1과 동일한 카드 스타일 (bg-white rounded-lg shadow-sm p-6)
     - 핫 모먼트 카드는 좌측에 시간 표시 + 색상 액센트 바
     - 국가별 색상 일관성: KR=primary, JP=indigo, US=red, TH=green
- **의존 관계**: DEV-004 이후
- **테스트 방법**:
  - `/streaming` 페이지에서 타임라인 차트 렌더링 확인
  - 핫 모먼트 5개 카드 모두 표시 (시간, 상황 태그, 국가별 비율, 감정)
  - 국가별 순위 변화 차트 렌더링 (4개국 라인, 순위 변동)
  - 핫 모먼트 시점에서 마커 및 순위 변동 확인
  - `npm run build` 성공
- **구현 메모**: StreamingAnalysis 페이지: 스트리밍 정보 카드 + 타임라인 AreaChart(ComposedChart, 핫모먼트 ReferenceLine 마커, 국가별 라인 토글 on/off) + 하단 2컬럼(CountryRankChart 순위 변화 Y축 역순 + HotMomentCard 5개). streamingDataUtils.js 유틸리티 (타임라인/핫모먼트/순위 계산). 국가별 색상 일관성(KR=primary, JP=indigo, US=red, TH=green). 순위 차트에 커스텀 툴팁(순위+채팅수). 빌드 성공, hooks ❌ 0개.
- **검수 결과**: (코워커 작성)

---

### DEV-006: 전체 UI 디자인 개선 — 곡선화 및 프리미엄 대시보드 스타일 적용
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 이 기능은 지원사업 심사위원 데모 시연 시 **전문적이고 세련된 인상**을 주기 위한 UI 완성도 개선
- **참조**: Invome 대시보드 템플릿 (디자인 레퍼런스), docs/PRD.md
- **우선순위**: 높음 — DEV-005(스트리밍) 전에 적용해야 이후 모듈도 개선된 스타일로 만들 수 있음
- **의존 관계**: DEV-004 이후 (웹툰 모듈 완성 상태에서 적용)

#### 배경
현재 대시보드는 기능적으로는 문제 없으나, 시각적으로 밋밋하고 프리미엄 대시보드 느낌이 부족함.
심사위원 시연용이므로 "실제 상용 서비스처럼" 보이는 완성도가 필요.

#### 변경 대상 및 상세 스펙

**1. CSS 토큰 개선** (`src/styles/tokens.css`)
- 카드 기본 border-radius 업그레이드:
  - `--radius-card: 16px` 추가 (기존 `--radius-md: 8px`보다 둥글게)
  - `--radius-card-inner: 12px` 추가 (카드 내부 요소용)
- 그림자 개선:
  - `--shadow-card: 0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)` 추가 (더 부드럽고 깊은 그림자)
  - `--shadow-card-hover: 0 2px 8px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.1)` 추가
- 그라디언트 토큰 추가:
  - `--gradient-primary: linear-gradient(135deg, #1C64F2 0%, #6875F5 100%)` (파란색 → 인디고)
  - `--gradient-success: linear-gradient(135deg, #0E9F6E 0%, #31C48D 100%)` (진녹 → 연녹)
  - `--gradient-danger: linear-gradient(135deg, #F05252 0%, #F98080 100%)` (진빨 → 연빨)

**2. 사이드바 개선** (`src/components/Layout.jsx`)
- 사이드바 배경: 흰색 → **다크 사이드바** (`bg-[#1F2937]` 또는 `bg-gray-800`)
  - 로고 텍스트: 흰색으로 변경
  - 네비게이션 텍스트: `text-gray-300`, 활성 상태 `text-white bg-white/10`
  - 하단 "Powered by" 텍스트: `text-gray-500`
  - 사이드바-콘텐츠 영역 경계: `border-r` 제거 (다크 사이드바는 자연스럽게 분리됨)
- 로고 영역:
  - 로고 아이콘 배경: `--gradient-primary` 그라디언트 적용
  - 로고 아이콘 크기: `w-8 h-8` → `w-9 h-9`
  - 로고 텍스트 크기: 약간 키우기 (`text-base font-bold`)
- NavLink:
  - `rounded-lg` → `rounded-xl` (더 둥글게)
  - 활성 상태에 좌측 3px 액센트 바 추가 (primary 색상)
  - 호버 시 `transition-all duration-200` 부드러운 전환

**3. 헤더 개선** (`src/components/Layout.jsx`)
- 헤더 높이: `h-16` → `h-[72px]` (약간 더 여유 있게)
- 우측 영역에 아바타 + 사용자 이름 표시 (데모용 더미):
  - 원형 아바타 (회색 배경 + 이니셜 "H")
  - "한터글로벌" → "관리자" 텍스트 + 작은 아래 화살표 아이콘
- 하단 border 스타일: `border-b` → 매우 얇은 그림자로 대체 (`shadow-[0_1px_0_rgba(0,0,0,0.05)]`)

**4. 차트 카드 스타일 개선** (모든 차트 컴포넌트)
- 대상 파일:
  - `src/components/webtoon/HourlyChart.jsx`
  - `src/components/webtoon/SentimentPieChart.jsx`
  - `src/components/webtoon/CountryComparisonChart.jsx`
  - `src/components/webtoon/EpisodeTrendChart.jsx`
- 카드 컨테이너 클래스 변경:
  - 기존: `bg-white rounded-lg shadow-sm p-6`
  - 변경: `bg-white rounded-2xl shadow-[var(--shadow-card)] p-6 border border-gray-100 hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300`
- 카드 제목:
  - 제목 왼쪽에 작은 컬러 도트(4px 원) 추가 (각 차트별 대표색)
  - 시간대별: primary 색상, 감정분석: green, 국가별: indigo, 회차별: purple
- 차트 내부:
  - CartesianGrid: `strokeDasharray="3 3"` → 더 연하게 (`stroke="#F3F4F6"`, opacity 0.8)
  - BarChart radius: `[4,4,0,0]` → `[6,6,0,0]` (더 둥글게)
  - Tooltip borderRadius: `8px` → `12px`
  - Tooltip 그림자 추가: `boxShadow: '0 4px 12px rgba(0,0,0,0.1)'`

**5. 웹툰 분석 페이지 개선** (`src/pages/WebtoonAnalysis.jsx`)
- 상단 필터 영역:
  - select 드롭다운: `rounded-lg` → `rounded-xl`, 패딩 약간 증가
  - 제목 영역 위에 **요약 통계 카드 행** 추가 (선택사항이지만 권장):
    - 4개 미니 카드: 총 댓글 수 / 긍정 비율 / 피크 시간대 / 분석 국가 수
    - 각 카드: `bg-white rounded-2xl shadow-[var(--shadow-card)] p-4`, 아이콘 + 수치 + 라벨
    - 아이콘 배경에 연한 그라디언트 원형 사용
- 차트 그리드: `gap-6` → `gap-5` (약간 촘촘하게)

**6. 전체 페이지 배경 미세 조정**
- `--color-bg-page` 유지 (`#F9FAFB`)하되, 배경에 미세한 패턴 또는 그라디언트 느낌을 줄 수 있으면 적용 (선택사항)

#### 디자인 레퍼런스 요약 (Invome 템플릿에서 추출)
| 요소 | Invome 값 | 현재 값 | 적용할 값 |
|------|-----------|---------|-----------|
| 카드 border-radius | 1.25rem (20px) | 8px (rounded-lg) | 16px (rounded-2xl) |
| 카드 그림자 | 부드러운 다중 레이어 | shadow-sm | shadow-card (커스텀) |
| 사이드바 | 다크 테마 가능 | 흰색 + border-r | 다크 (#1F2937) |
| 네비 radius | 1rem (16px) | rounded-lg (8px) | rounded-xl (12px) |
| 폰트 | Roboto/Nunito | Inter | Inter 유지 (충분히 깔끔) |
| 전반적 곡선 | 매우 둥글게 | 보통 | 1단계 업그레이드 |

#### 변경하지 않는 것 (주의)
- 차트 라이브러리 (Recharts 유지)
- 데이터 처리 로직 (webtoonDataUtils.js 등 변경 없음)
- 색상 팔레트 (기존 Flowbite 컬러 유지, 그라디언트만 추가)
- 라우팅/페이지 구조
- 반응형 (데스크탑 전용 유지)

- **테스트 방법**:
  - `/webtoon` 페이지에서 4개 차트 카드가 둥글고 부드러운 그림자로 렌더링되는지 확인
  - 사이드바가 다크 테마로 표시되고, NavLink 활성 상태가 잘 보이는지 확인
  - 헤더에 아바타 + 관리자 표시 확인
  - 차트 호버 시 카드 그림자 전환 애니메이션 확인
  - 요약 통계 카드 행이 있으면 수치가 정확한지 확인
  - 기존 기능(필터, 차트 데이터) 깨지지 않았는지 확인
  - `npm run build` 성공
- **구현 메모**: tokens.css에 --radius-card(16px), --shadow-card, --gradient-primary/success/danger 추가. Layout: 다크 사이드바(#1F2937), 그라디언트 로고, rounded-xl NavLink+좌측 액센트, 헤더 72px+아바타+관리자. 4개 차트 카드: rounded-2xl+shadow-card+hover전환+컬러도트 제목. WebtoonAnalysis: 4개 요약 통계 카드(그라디언트 아이콘), gap-5, rounded-xl 셀렉트. 빌드 성공, hooks ❌ 0개.
- **검수 결과**: 일부 통과, 버그 4건 발견 → DEV-007로 수정 요청

---

### DEV-007: UI 버그 수정 — 폰트 통일 + 레이아웃 간격 + 순위 차트 수정
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 심사위원 시연 시 **어색한 폰트와 깨진 차트**가 보이면 신뢰도 하락 → 긴급 수정 필요
- **참조**: DEV-005, DEV-006 검수 피드백
- **우선순위**: 긴급 (현재 화면에 바로 보이는 버그들)
- **의존 관계**: DEV-005, DEV-006 이후

#### 버그 4가지

**버그 1: 폰트 불일치 (사이드바 + 헤더)**
- **현상**: 사이드바 네비게이션 텍스트와 헤더 제목 폰트가 본문과 다르게 보임
- **원인**: Tailwind v4 `@theme { --font-sans }` 설정과 `components.css`의 `body { font-family: var(--font-family) }` 그리고 `h1~h5` 스타일이 서로 다른 경로로 폰트를 적용해서 충돌
- **수정 방법**:
  1. `src/index.css`에서 `@theme` 블록 안의 `--font-sans` 값을 `Inter, ui-sans-serif, system-ui, -apple-system, sans-serif`로 변경 (따옴표 제거 — Tailwind v4에서 따옴표 있으면 인식 못하는 경우 있음)
  2. `src/styles/components.css`의 `body` font-family를 `font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;` 로 직접 지정 (var 변수 대신)
  3. `src/styles/components.css`의 h1~h5 규칙에서도 `font-family: inherit;` 추가
  4. `index.html`에 Google Fonts `<link>` 확인 (이미 있으면 유지)
  5. **핵심**: 모든 요소가 동일한 Inter 폰트를 쓰도록 통일. Tailwind 클래스 기반 요소와 CSS 기반 요소 모두.

**버그 2: 요약 통계 카드 ↔ 차트 영역 간격 부족**
- **현상**: 상단 4개 통계 카드(1,200 / 63% / 22시 / 5개국)와 아래 차트 그리드 사이가 너무 붙어 보임
- **수정 방법**:
  1. `src/pages/WebtoonAnalysis.jsx`의 통계 카드 그리드에서 `mb-5` → `mb-8` 로 변경
  2. 스트리밍 페이지(`src/pages/StreamingAnalysis.jsx`)도 동일하게 정보 카드와 타임라인 사이 `mb-5` → `mb-8`

**버그 3: 국가별 채팅 순위 차트가 사각형 블록으로 보임**
- **현상**: `CountryRankChart`에서 라인이 부드러운 곡선이 아니라 사각형/계단 형태로 렌더링됨
- **원인**: 순위 값이 정수(1,2,3,4)인데 `type="monotone"` 보간이 정수 범위에서 오버슈트해서 1 미만이나 4 초과로 튀면 YAxis domain=[1,4]에 의해 잘려서 사각형처럼 보임
- **수정 방법**:
  1. `src/components/streaming/CountryRankChart.jsx`에서 `<Line>` 컴포넌트의 `type="monotone"` → `type="linear"` 로 변경 (직선 연결, 오버슈트 방지)
  2. YAxis의 `domain`을 `[0.5, 4.5]`로 약간 여유 두기 (라인이 경계에 붙지 않도록)
  3. strokeWidth를 `2.5` → `2`로 약간 가늘게
  4. `dot={{ r: 2 }}` 추가하여 데이터 포인트 작게 표시 (순위 변동 시점 확인 용이)

**버그 4 (확인 필요): 헤더 제목 표시**
- **확인**: `/streaming` 경로에서 헤더에 "스트리밍 반응 추적"이 정상 표시되는지 확인
- Layout.jsx의 pageTitles 매핑이 정확하면 무시

- **테스트 방법**:
  - 브라우저에서 모든 텍스트가 동일한 Inter 폰트로 표시되는지 확인 (개발자 도구 → Computed → font-family로 검증)
  - 통계 카드와 차트 사이 간격이 충분한지 확인
  - `/streaming` 페이지에서 국가별 순위 차트가 직선형으로 깔끔하게 렌더링되는지 확인
  - 4개국 라인이 모두 보이고, Y축이 1위~4위로 정상 표시되는지 확인
  - `npm run build` 성공
- **구현 메모**: 버그1: @theme --font-sans 따옴표 제거, body font-family 직접 지정, h1~h5 font-family:inherit 추가. 버그2: WebtoonAnalysis 통계카드 mb-5→mb-8, StreamingAnalysis 정보카드/타임라인 mb-5→mb-8. 버그3: CountryRankChart type monotone→linear, domain [1,4]→[0.5,4.5], strokeWidth 2.5→2, dot={r:2} 추가. 버그4: pageTitles '/streaming'→'스트리밍 반응 추적' 정상 확인. 빌드 성공.
- **검수 결과**: (코워커 작성)

---

### DEV-008: 모듈 3 — 유튜브 콘텐츠 반응 분석기
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 이 기능은 유튜브 콘텐츠의 **구간별 팬 반응과 클러스터링**을 분석하여, K-콘텐츠 2차 창작물 제작 시 어떤 유형의 콘텐츠가 글로벌 팬에게 효과적인지 데이터 기반 인사이트 제공
- **참조**: docs/PRD.md (F3-1~F3-4), docs/IMPLEMENTATION-PLAN.md (Phase 4)
- **의존 관계**: DEV-007 이후

#### 구현 대상 (PRD 기능)

| PRD | 기능 | 통과 기준 |
|-----|------|-----------|
| F3-1 | URL 기반 분석 입력 | URL 입력 필드가 있고, 입력 시 분석 결과 화면으로 전환 |
| F3-2 | 영상 구간별 반응 히트맵 | 히트맵이 렌더링되고, 고반응 구간이 색상으로 구분됨 |
| F3-3 | 기본 지표 대시보드 | 최소 4개 지표가 카드 또는 차트로 표시됨 |
| F3-4 | 콘텐츠 클러스터링 | 최소 3개 클러스터가 시각적으로 구분되어 표시됨 |

#### 상세 스펙

**1. 페이지 레이아웃** (`src/pages/YoutubeAnalysis.jsx`)
- **상단**: 페이지 제목 + 설명 ("유튜브 콘텐츠 반응 분석기")
- **URL 입력 영역**:
  - 검색 바 스타일 input (placeholder: "유튜브 URL을 입력하세요...")
  - "분석" 버튼 (primary 색상)
  - 데모이므로: 아무 URL 입력 시 8개 영상 중 첫 번째 영상 결과를 표시
  - 입력 없이도 아래에 **기존 분석된 영상 목록**이 카드 리스트로 보임
- **영상 목록 → 분석 결과 전환**:
  - 영상 카드 클릭 또는 URL 입력 시, 같은 페이지 내에서 **분석 결과 뷰**로 전환 (라우팅 변경 없이 상태 관리)
  - "← 영상 목록으로" 뒤로가기 버튼

**2. 영상 목록 뷰** (기본 화면)
- 요약 통계 카드 행 (모듈 1/2와 동일 스타일):
  - 총 영상 수 (8개) / 총 조회수 (합산) / 평균 참여율 / 평균 긍정률
- 8개 영상을 카드 그리드로 표시 (2열)
- 각 카드:
  - 카테고리 배지 (shorts: 보라, animation: 파랑, drama: 초록, behind: 주황)
  - 영상 제목
  - 조회수 / 좋아요 수 / 댓글 수
  - 감정 분석 미니 프로그레스 바 (긍정/부정/중립)
  - 클러스터 라벨 태그

**3. 분석 결과 뷰** (영상 선택 후)
- **3-1. 영상 정보 헤더**: 제목 + 배지 + 게시일 + 4개 미니 지표
- **3-2. 구간별 반응 히트맵** (`src/components/youtube/SegmentHeatmap.jsx`)
  - 가로 바 형태, segment별 색상 (reactionScore 기반):
    - 50 이하: #C3DDFD, 50~70: #76A9FA, 70~85: #3F83F8, 85~95: #7E3AF2, 95+: #F05252
  - 구간 위에 시간 라벨 + topCountry 코드 표시
- **3-3. 감정 분석 차트** (`src/components/youtube/SentimentChart.jsx`)
  - 도넛 또는 가로 바 (초록/빨강/회색)
- **3-4. 클러스터 버블 차트** (`src/components/youtube/ClusterChart.jsx`)
  - Recharts ScatterChart: X=조회수, Y=참여율, 크기=댓글수, 색상=클러스터
  - 3개 클러스터: high-engagement(#F05252), viral-short(#7E3AF2), steady-growth(#1C64F2)
  - 현재 선택 영상 테두리 강조, 8개 모두 표시

**4. 데이터 처리** (`src/utils/youtubeDataUtils.js`)
- `getVideoStats(videos)` — 전체 요약 (총 영상/조회수/참여율/긍정률)
- `getEngagementRate(video)` — likes/views*100
- `getSegmentColors(segments)` — reactionScore → 색상 매핑
- `getClusterData(videos)` — 버블 차트용 변환

**5. 디자인 규칙**
- DEV-006 스타일 일관성: rounded-2xl, shadow-card, 그라디언트 아이콘, 컬러 도트 제목
- 카테고리 배지: shorts=보라, animation=파랑, drama=초록, behind=주황
- 클러스터 라벨: high-engagement=빨강, viral-short=보라, steady-growth=파랑

**6. 데이터**: `src/data/youtube-videos.json` (8개 영상, 이미 존재)

- **테스트 방법**:
  - `/youtube` 진입 시 8개 영상 카드 목록 + 요약 통계 4개 렌더링
  - URL 입력 + "분석" 클릭 → 분석 결과 뷰 전환
  - 영상 카드 클릭 → 해당 영상 분석 결과 전환
  - 히트맵: 색상 구분 + 시간 + topCountry 표시
  - 감정 차트: 합계 100%
  - 클러스터 차트: 8개 버블 + 3개 색상 + 선택 강조
  - "← 영상 목록으로" 뒤로가기 동작
  - `npm run build` 성공
- **구현 메모**: YoutubeAnalysis: URL 입력→분석 전환(상태 관리), 영상 목록 뷰(8개 카드+통계4개) ↔ 분석 결과 뷰(VideoHeader+SegmentHeatmap+SentimentChart+ClusterChart). SegmentHeatmap: 가로 바 히트맵(5단계 색상, 호버 툴팁). ClusterChart: ScatterChart 버블(X=조회수, Y=참여율, Z=댓글수, 색상=클러스터, 선택 테두리 강조). youtubeDataUtils.js 유틸리티. 빌드 성공.
- **검수 결과**: (코워커 작성)

---

### DEV-009: 메인 대시보드 + 전체 마무리
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 메인 대시보드는 심사위원이 **처음 보는 화면**이므로, 3개 모듈의 핵심 지표를 한눈에 보여주는 **첫인상 결정 화면**
- **참조**: docs/PRD.md (S-0), docs/IMPLEMENTATION-PLAN.md (Phase 5)
- **의존 관계**: DEV-008 이후 (3개 모듈 모두 완성 후)

#### 상세 스펙

**1. 메인 대시보드** (`src/pages/Dashboard.jsx`)
- **상단 환영 영역**:
  - "K-콘텐츠 글로벌 팬덤 분석 AI" 큰 제목
  - "한터글로벌 185개국 팬덤 데이터 기반" 부제
  - 전체 요약 통계 카드 (3~4개): 총 댓글 1,200 / 총 시청자 185,000 / 총 유튜브 조회수 / 분석 국가 5개국
- **3개 모듈 요약 카드** (큰 카드 3열):
  - 각 카드: 아이콘 + 모듈명 + 핵심 수치 2~3개 + 미니 차트(높이 60~80px, 축 없이) + "분석 보기 →" 링크
  - 웹툰: 총 댓글/긍정률/피크 + 미니 바 차트
  - 스트리밍: 시청자/핫모먼트/방송시간 + 미니 라인 차트
  - 유튜브: 영상수/조회수/참여율 + 미니 도넛 또는 바
- **하단 인사이트** (선택사항):
  - 3~4개 더미 인사이트 카드 (예: "나혼렙은 한국 야간에 가장 활발", "일본 팬덤 긍정률 최고" 등)

**2. 데이터**: 3개 JSON 모두 import → 계산 (하드코딩 금지)

**3. 전체 마무리 체크리스트**:
- 4개 페이지 모두 정상 렌더링
- 사이드바 활성 상태 정상
- 폰트 통일 (Inter)
- 색상 일관성
- `npm run build` 성공, 콘솔 에러 0개

- **테스트 방법**:
  - `/` 메인에서 통계 카드 + 3개 모듈 카드 + 미니 차트 렌더링 확인
  - "분석 보기 →" 클릭 시 해당 페이지 이동 확인
  - 4개 페이지 순환 네비게이션 확인
  - `npm run build` 성공
- **구현 메모**: Dashboard 페이지: 전체 요약 통계 4개(댓글/시청자/조회수/국가) + 3개 모듈 카드(핵심수치3개+미니차트+분석보기 링크) + AI 인사이트 4개. 모든 수치는 JSON에서 계산(하드코딩 없음). 미니차트: 웹툰=BarChart, 스트리밍=AreaChart, 유튜브=PieChart. 빌드 성공, hooks ❌ 0개. 4개 페이지 모두 정상 렌더링, 사이드바 활성 상태 정상, 폰트 Inter 통일, 색상 일관.
- **검수 결과**: (코워커 작성)

---

### DEV-010: 전체 레이아웃 버그 수정 + 웹툰 국가별 수치 표시 + 유튜브 레이아웃 수정
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 심사위원 시연에서 **깨진 레이아웃은 기술력 불신**으로 직결되므로, 전 화면 레이아웃 정리가 최우선
- **참조**: docs/PRD.md (전체), 사용자 스크린샷 피드백
- **의존 관계**: DEV-009 이후 (기존 코드 위에 수정)

#### 상세 스펙

**1. 웹툰 — 국가별 수치 표시** (`src/components/webtoon/CountryComparisonChart.jsx`)
- 현재: 스택 바 차트만 있고 국가별 **구체적 수치가 표시되지 않음**
- 수정:
  - 바 차트 상단 또는 바 내부에 **각 국가 총 댓글 수** 표시 (예: "250건")
  - 바 차트 아래 또는 옆에 각 국가별 **긍정률 숫자** 표시 (예: "긍정 60%")
  - 또는 차트를 **가로 바 + 텍스트 라벨 조합**으로 변경하여 한눈에 국가별 댓글수/긍정률/부정률 숫자가 보이도록
  - **참고**: `getCountryComparison()` 함수가 이미 `{ country, label, positive, negative, neutral, total }` 반환 → total과 positive를 활용

**2. 유튜브 — 레이아웃 수정** (`src/pages/YoutubeAnalysis.jsx`)
- 현재 문제:
  - 영상 카드들이 컨테이너를 벗어나거나 잘림
  - "분석" 버튼이 잘릴 수 있음
  - 분석 뷰에서 차트 간 간격 부족
- 수정:
  - `VideoCard` 내부 요소에 `overflow-hidden` 확인, 제목 `truncate` 정상 작동 확인
  - URL 입력 영역의 input에 `min-w-0` 추가 (flex 아이템 overflow 방지)
  - 분석 뷰: `SegmentHeatmap`과 하단 2열 차트 사이 간격 `mb-5` → `mb-8`
  - `SentimentChart`와 `ClusterChart`의 `ResponsiveContainer` height가 카드 안에서 잘리지 않도록 확인
  - 전체 페이지에 `overflow-hidden` 또는 `min-w-0` 적용하여 부모 컨테이너 넘침 방지

**3. 스트리밍 — 레이아웃 수정** (`src/pages/StreamingAnalysis.jsx`)
- 현재 문제: 하단 2열 그리드에서 HotMomentCard(5개 항목)가 CountryRankChart보다 훨씬 길어 불균형
- 수정:
  - `HotMomentCard`에 `max-h-[400px] overflow-y-auto` 추가하여 스크롤 가능하게
  - 또는 하단 레이아웃을 **1열(전체 폭)**로 변경: 순위 차트를 전체 폭, 핫 모먼트를 전체 폭으로
  - 개발자 판단에 따라 더 자연스러운 레이아웃 선택

**4. 전체 공통**
- 모든 차트 카드의 `ResponsiveContainer`가 부모 컨테이너를 넘지 않도록 확인
- `overflow-hidden` 또는 `min-w-0` 등 flexbox/grid 넘침 방지 확인

- **테스트 방법**:
  - 웹툰 페이지: 국가별 반응 비교 차트에 국가별 댓글수/긍정률 **숫자**가 표시되는지 확인
  - 유튜브 페이지: 영상 카드 8개 정상 렌더링, 분석 뷰 레이아웃 정상
  - 스트리밍 페이지: 레이아웃 균형, 핫 모먼트 영역 깨지지 않음
  - 4개 페이지 모두 컨텐츠 넘침/잘림 없음
  - `npm run build` 성공
- **구현 메모**: 1) CountryComparisonChart 차트 아래 국가별 수치 라벨 추가 (긍정률%+총건수). 2) YoutubeAnalysis: 분석뷰/목록뷰 overflow-hidden+min-w-0, input min-w-0, VideoCard overflow-hidden, 히트맵 mb-5→mb-8. 3) StreamingAnalysis: 하단 grid items-start, HotMomentCard max-h-[420px]+overflow-y-auto. 빌드 성공.
- **검수 결과**: (코워커 작성)

---

### DEV-011: 스트리밍 모듈 기능 확장 — 국가별 접속자 + 인입/이탈 + 핫 모먼트 상세
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 스트리밍 반응 추적은 **실시간 글로벌 팬덤 분포를 증명**하는 핵심 모듈 — 채팅 외에 **접속자 규모, 유입/이탈 흐름**까지 보여야 "185개국 분석"의 설득력이 생김
- **참조**: docs/PRD.md (F2 스트리밍), 사용자 요청 사항
- **의존 관계**: DEV-010 이후 (레이아웃 안정화 후)

#### 상세 스펙

**1. 더미 데이터 확장** (`src/data/streaming-chat.json`)
- 기존 `chatData[].countries`는 채팅 비율(%) → 유지
- **추가 필드** (각 분 데이터에):
  - `viewers`: 해당 분의 총 동시접속자 수 (12만~19만 범위, 핫 모먼트에서 급증)
  - `viewersByCountry`: `{ "KR": 70000, "JP": 45000, "US": 35000, "TH": 25000, "CN": 10000 }` — 국가별 동시접속자 수
  - `entryExit`: `{ "KR": { "entry": 500, "exit": 120 }, "JP": { "entry": 350, "exit": 80 }, ... }` — 해당 분의 국가별 유입/이탈 수
- **핫 모먼트 데이터 확장** (`hotMoments[]`에 추가):
  - `peakViewers`: 해당 모먼트의 최대 동시접속자 수
  - `viewersByCountry`: `{ "KR": 80000, "JP": 50000, ... }` — 해당 모먼트의 국가별 접속자
  - `entryRate`: `{ "KR": "+15%", "JP": "+22%", ... }` — 해당 모먼트 전후 유입 증가율
  - `exitRate`: `{ "KR": "-3%", "JP": "-5%", ... }` — 해당 모먼트 전후 이탈률

**2. 국가별 접속자 현황 컴포넌트** (`src/components/streaming/ViewerStatusCard.jsx`) — 신규
- **카드 형태**: 전체 폭 또는 반 폭 (레이아웃에 맞춰)
- **표시 내용**:
  - 총 동시접속자 큰 숫자 (예: "185,000명")
  - 국가별 접속자 수 **가로 바 차트 또는 프로그레스 바**
    - KR: 70,000 (38%) — 파란색
    - JP: 45,000 (24%) — 인디고
    - US: 35,000 (19%) — 빨간색
    - TH: 25,000 (14%) — 초록색
    - CN: 10,000 (5%) — 노란색/회색
  - 각 국가 옆에 **실제 접속자 수 + 비율(%)** 텍스트 표시

**3. 국가별 인입/이탈 흐름 컴포넌트** (`src/components/streaming/EntryExitChart.jsx`) — 신규
- **차트 형태**: Recharts `AreaChart` 또는 `BarChart`
- **X축**: 시간 (0~59분)
- **표시 내용**: 국가별 인입(양수, 위) / 이탈(음수, 아래) — 워터폴 또는 양방향 바 차트
- 또는 간단하게: **국가별 순 유입(entry - exit) 라인 차트**
- 핫 모먼트 시점에 **수직선 마커** 표시
- 국가별 토글 버튼 (타임라인 차트와 동일 UX)

**4. 핫 모먼트 카드 확장** (`src/components/streaming/HotMomentCard.jsx`) — 수정
- 기존: 채팅수 + 감정 + 국가별 비율(%)
- **추가**:
  - 각 핫 모먼트에 **접속자 수** 표시 (예: "접속자 190,000명")
  - 국가별 **실제 접속자 수** 표시 (비율 바 옆에 숫자)
  - 국가별 **유입 증가율** 표시 (예: "KR +15%", "JP +22%")
  - 어떤 국가에서 가장 많이 유입되었는지 **하이라이트**

**5. 유틸 함수 확장** (`src/utils/streamingDataUtils.js`)
- `getViewerStatusData(streamingData)` — 전체 평균 또는 최근 시점의 국가별 접속자 계산
- `getEntryExitData(streamingData)` — 분 단위 인입/이탈 데이터 변환
- `getHotMoments()` 확장 — 새 필드 포함

**6. 페이지 레이아웃 수정** (`src/pages/StreamingAnalysis.jsx`)
- 기존 정보 카드에 **총 접속자** 강조
- 레이아웃 순서:
  1. 스트리밍 정보 카드 (기존)
  2. 국가별 접속자 현황 (신규) — 전체 폭 또는 정보 카드와 통합
  3. 타임라인 반응 그래프 (기존)
  4. 인입/이탈 흐름 차트 (신규) — 전체 폭
  5. 국가별 채팅 순위 변화 (기존)
  6. 핫 모먼트 상세 (확장)

- **테스트 방법**:
  - 스트리밍 페이지에 접속자 현황 카드 렌더링, 국가별 숫자 표시 확인
  - 인입/이탈 차트에서 핫 모먼트 시점의 유입 급증 시각적으로 확인
  - 핫 모먼트 카드에 국가별 접속자+유입률 표시 확인
  - 전체 레이아웃 깨짐 없음
  - `npm run build` 성공
- **구현 메모**: 1) streaming-chat.json 보강: chatData 60개에 viewers/viewersByCountry(KR~CN)/entryExit 추가, hotMoments에 peakViewers/viewersByCountry/entryRate/exitRate 추가. 2) streamingDataUtils.js: getViewerStatusData()+getEntryExitData() 신규, COUNTRY_COLORS_HEX/CN 추가. 3) ViewerStatusCard: 피크 접속자+국가별 프로그레스바. 4) EntryExitChart: BarChart 유입(+)/이탈(-) 핫모먼트 마커. 5) HotMomentCard 확장: 접속자수+유입률 표시. 6) StreamingAnalysis 재구성: 3col(타임라인2+접속자1) → 인입이탈 → 순위+핫모먼트. 빌드 성공.
- **검수 결과**: (코워커 작성)

---

### DEV-012: 메인 대시보드 간격 수정 + 헤더 패딩 + 사이드바 폰트 크기
- **상태**: 🔵 개발완료
- **요청일**: 2026-03-23
- **서비스 본질 연결**: 메인 대시보드는 심사위원이 **처음 보는 화면** — 간격이 답답하면 첫인상이 나쁨
- **참조**: QA 피드백 5건 (qa-feedback.js)
- **의존 관계**: DEV-010/011 이후

#### 상세 스펙

**1. 헤더 h1 패딩** (`src/components/Layout.jsx` 105~108행)
- 현재: `<h1 className="text-lg font-semibold">` — 헤더 내부에서 텍스트가 좌측에 너무 붙어 보임
- 수정: 헤더 `<header>` 좌측 패딩을 충분히 확보하거나, h1에 `pl-2` 추가
- **4개 페이지 모두 적용** (Layout 공통이므로 1번 수정으로 해결)

**2. 메인 대시보드 섹션 간격** (`src/pages/Dashboard.jsx`)
- ② 통계 카드 4개 + ③ 모듈 카드 3열 사이 간격 부족:
  - 현재: 통계 카드 `mb-8` + 모듈 카드 `mb-8` → 충분해 보이지만 실제론 답답함
  - 수정: 통계 카드와 모듈 카드 사이에 `mb-10` 또는 `mb-12`로 변경
- ④ AI 인사이트 제목이 모듈 카드와 너무 붙음:
  - 현재: `<h3 className="text-sm font-semibold ... mb-4">AI 인사이트</h3>` (위쪽 마진 없음)
  - 수정: `mt-4` 또는 `mt-6` 추가 → 모듈 카드의 `mb-8` + 인사이트의 `mt-4` = 충분한 간격

**3. 사이드바 폰트 크기** (`src/components/Layout.jsx` 79행)
- 현재: `text-sm` (14px)
- 수정: `text-base` (16px)로 변경 — 사이드바 메뉴 텍스트를 더 크게
- NavLink의 className에서 `text-sm` → `text-base`로 변경

- **테스트 방법**:
  - 메인 대시보드: 통계 카드 ↔ 모듈 카드 ↔ AI 인사이트 간격이 시원하게 벌어졌는지
  - 헤더: h1 텍스트가 좌측에 적절한 여백이 있는지 (4개 페이지 모두 확인)
  - 사이드바: 메뉴 텍스트 크기가 커졌는지
  - `npm run build` 성공
- **구현 메모**: (클로드 코드 작성)
- **검수 결과**: (코워커 작성)
