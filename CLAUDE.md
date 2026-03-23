# 프로젝트 규칙 (한터 팬덤 분석 AI)

> **글로벌 규칙은 `~/.claude/CLAUDE.md` 참조**
> 이 파일에는 이 프로젝트에만 적용되는 규칙만 기록합니다.

---

## 0. 프로젝트 핵심 관점

> ⚠️ **이것은 지원사업 데모용 대시보드입니다. 실제 API 연동/DB/로그인은 범위 밖입니다.**

- **이 서비스는 무엇인가?** — K-콘텐츠(웹툰, 스트리밍, 유튜브)의 글로벌 팬덤 반응을 AI로 분석하는 대시보드 플랫폼
- **사용자는 누구인가?** — 1차: 지원사업 심사위원 (데모 시연), 2차: 콘텐츠 플랫폼 운영자 (네이버웹툰, 엔터사 등)
- **왜 만드는가?** — 프리프로덕션 단계에서 글로벌 팬 반응을 정량적으로 분석하는 도구 부재 → 수작업으로 댓글/반응 확인 → 제작비 연 15% 상승, 제작 기간 2~4주 추가
- **이 서비스가 아닌 것은?** — 실제 API 연동, 실시간 데이터 스트리밍, 로그인, DB 영구 저장, 모바일 반응형, 다국어 UI, 실제 AI/ML 모델 학습

---

## 1. 기술 스택

- 프론트엔드: React + Vite
- 차트: Recharts / D3.js
- 스타일링: Tailwind CSS
- 백엔드: 없음 (더미 JSON 데이터 사용)
- DB: 없음 (JSON 파일 기반)
- 배포: 로컬 데모용 (npm run dev로 시연)

---

## 2. 파일 구조 (프로젝트 고유)

```
src/
  components/       ← 공통 컴포넌트 (네비게이션, 레이아웃 등)
  pages/            ← 4개 화면 (메인, 웹툰, 스트리밍, 유튜브)
  data/             ← 더미 JSON 데이터
  styles/           ← tokens.css, components.css
  assets/           ← 정적 자산
docs/               ← PRD, QA, DEV-REQUEST 등
hooks/              ← 자동 검증 스크립트
```

---

## 3. 디자인 시스템

> 디자인 시스템: Blast 2 — Tailwind CSS 기반

### 핵심 토큰
Primary Color:     #1C64F2 (primary-600)
Primary Hover:     #1A56DB (primary-700)
Error Color:       #F05252 (red-500)
Success Color:     #0E9F6E (green-500)
Warning Color:     #C27803 (yellow-500)
Text Primary:      #111928 (gray-900)
Text Secondary:    #6B7280 (gray-500)
Background:        #F9FAFB (gray-50)
Card Background:   #FFFFFF (white)
Border Color:      #E5E7EB (gray-200)
Border Radius:     8px (rounded-lg)
Font Family:       Inter

### 디자인 규칙 (필수 — Blast 2)
- **Tailwind 유틸리티 클래스 사용** — 인라인 style 금지
- **색상은 Tailwind 클래스로** — `text-primary-600`, `bg-gray-50` 등
- **커스텀 컴포넌트**: tokens.css의 CSS 변수 사용 가능 — `var(--color-primary)`
- **레이아웃**: Tailwind의 grid/flex + components.css의 레이아웃 유틸리티 병행

### 디자인 레퍼런스
- 플랫폼: 웹 (데스크탑 기준)
- 서비스 유형: 대시보드
- 엔바토 참고 템플릿: Origin (Figma Dashboard Builder)
- 참고 방식: 사이드바, 테이블, 카드 컴포넌트 스타일 참고

---

## 3. 프로젝트 고유 규칙

- 모든 데이터는 `src/data/` 폴더의 JSON 파일에서 로드 (fetch/API 호출 없음)
- 차트 라이브러리는 Recharts 우선 사용, D3.js는 Recharts로 구현 불가한 경우에만
- 심사위원 시연용이므로 "실제 서비스처럼" 보이는 완성도 중요
- 다크 모드 미지원 (라이트 모드만)

---

## 보안 설정
- 보안 티어: base (로그인 없는 데모 프로젝트)
- pre-commit hook: 활성화
- 커밋 시 자동 보안 검사 실행

---

## 개발 도구
- qa-feedback.js 설치됨 (시각적 QA 피드백 도구, 프레임워크 무관)
- 배포 시 스크립트 태그 1줄 삭제로 제거

---

## 스킬 파일

### 워크플로우 스킬 (필수)
- dev-request-generator — PRD → DEV-REQUEST 자동 변환
- lesson-recorder — 작업 완료 시 경험 기록

### 개발 스킬 (글로벌)
- security-patterns.md — 보안 3원칙
- error-handling.md — 에러 핸들링 규칙
- git-commit.md — Conventional Commits 형식
- development-workflow.md — PRD → Test → Implement → Refactor
- naming-convention.md — 네이밍 규칙
