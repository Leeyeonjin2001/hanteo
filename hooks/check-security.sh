#!/bin/bash
# ============================================
# 보안 검증 스크립트 — 티어별 실행
#
# 사용법:
#   bash hooks/check-security.sh           → Tier 1 (모든 프로젝트 기본)
#   bash hooks/check-security.sh auth      → Tier 1+2 (로그인 있는 프로젝트)
#   bash hooks/check-security.sh saas      → Tier 1+2+3 (SaaS/멀티테넌트)
#   bash hooks/check-security.sh payment   → Tier 1+2+4 (결제 있는 프로젝트)
#   bash hooks/check-security.sh supabase  → Tier 1+5 (Supabase 사용 프로젝트) ★ 커밋 시 자동
#   bash hooks/check-security.sh full      → 전체 (Tier 1+2+3+4+5)
#
# Supabase 프로젝트 설정:
#   echo "supabase" > .security-tier  → 커밋할 때마다 Supabase 보안 자동 체크
#
# ⚠️ 프로젝트에 맞게 SRC_DIR 경로를 수정하세요.
# ============================================

TIER=${1:-"base"}
SRC_DIR="src"   # ← 프로젝트 소스 경로 (필요 시 수정: . or app or src)
PASS=0
FAIL=0
WARN=0

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

check_pass() { echo -e "  ${GREEN}✅ $1${NC}"; ((PASS++)); }
check_fail() { echo -e "  ${RED}❌ $1${NC}"; ((FAIL++)); }
check_warn() { echo -e "  ${YELLOW}⚠️  $1${NC}"; ((WARN++)); }

echo ""
echo "=========================================="
echo "  🔐 보안 검증 — Tier: $TIER"
echo "  $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================="

# ==========================================
# TIER 1 — 모든 프로젝트 필수 (7개 항목)
# ==========================================
echo ""
echo -e "${BLUE}[Tier 1 — 모든 프로젝트]${NC}"
echo "---"

# T1-01: Secret / API Key 하드코딩
echo -n "T1-01 Secret 하드코딩: "
SECRETS=$(grep -rn \
  "service_role\|secret_key\|api_key\|private_key\|sk_live_\|sk_test_\|AIza[0-9A-Za-z_-]\{35\}\|-----BEGIN" \
  --include="*.js" --include="*.ts" --include="*.tsx" --include="*.jsx" --include="*.html" \
  "$SRC_DIR" 2>/dev/null | grep -v node_modules | grep -v "\.template\|\.example\|test\|spec")
if [ -n "$SECRETS" ]; then
  check_fail "Secret/API Key 하드코딩 의심 발견"
  echo "$SECRETS" | head -3
else
  check_pass "Secret 하드코딩 없음"
fi

# T1-02: 에러 노출 차단
echo -n "T1-02 에러 노출 차단: "
ERR_EXPOSE=$(grep -rn \
  "res\.send(err)\|res\.json(err)\|res\.json(error)\|stack.*res\.\|error\.stack" \
  --include="*.js" --include="*.ts" --include="*.tsx" \
  "$SRC_DIR" 2>/dev/null | grep -v node_modules)
if [ -n "$ERR_EXPOSE" ]; then
  check_fail "에러 스택/상세정보 응답 노출 의심"
  echo "$ERR_EXPOSE" | head -3
else
  check_pass "에러 노출 패턴 없음"
fi

# T1-03: XSS — innerHTML 직접 사용
echo -n "T1-03 XSS 기본 패턴: "
XSS=$(grep -rn \
  "innerHTML\s*=\|document\.write(\|dangerouslySetInnerHTML" \
  --include="*.js" --include="*.ts" --include="*.tsx" --include="*.jsx" \
  "$SRC_DIR" 2>/dev/null | grep -v node_modules | grep -v "sanitize\|DOMPurify\|escape")
if [ -n "$XSS" ]; then
  check_warn "XSS 취약 패턴 의심 — sanitize 처리 여부 수동 확인 필요"
  echo "$XSS" | head -3
else
  check_pass "XSS 취약 패턴 없음"
fi

# T1-04: 입력 유효성 검사 (Validation)
echo -n "T1-04 입력 Validation: "
if grep -rqn "zod\|yup\|joi\|validator\|sanitize\|z\.string\|z\.object" \
  --include="*.js" --include="*.ts" --include="*.tsx" \
  "$SRC_DIR" 2>/dev/null; then
  check_pass "입력 검증 라이브러리 사용 확인"
else
  check_warn "입력 검증 라이브러리 미발견 — 수동으로 검증 로직 확인 필요"
fi

# T1-05: CORS 설정 존재
echo -n "T1-05 CORS 설정: "
if grep -rqn "cors\|Access-Control-Allow-Origin\|CORS" \
  --include="*.js" --include="*.ts" --include="*.mjs" \
  "$SRC_DIR" . 2>/dev/null | grep -qv node_modules; then
  check_pass "CORS 설정 코드 존재"
else
  check_warn "CORS 설정 미발견 — API 서버라면 반드시 설정 필요"
fi

# T1-06: 보안 헤더
echo -n "T1-06 보안 헤더: "
if grep -rqn "helmet\|X-Frame-Options\|X-Content-Type\|Strict-Transport\|Content-Security-Policy" \
  --include="*.js" --include="*.ts" --include="*.tsx" --include="*.mjs" \
  . 2>/dev/null | grep -qv node_modules; then
  check_pass "보안 헤더 설정 확인"
else
  check_warn "보안 헤더 미발견 — helmet 또는 헤더 직접 설정 권장"
fi

# T1-07: 의존성 취약점
echo -n "T1-07 의존성 취약점: "
if [ -f "package.json" ]; then
  AUDIT=$(npm audit --json 2>/dev/null | grep '"severity"' | grep -c '"critical"\|"high"' || true)
  if [ "$AUDIT" -gt 0 ]; then
    check_fail "Critical/High 취약점 ${AUDIT}건 — npm audit fix 실행 필요"
  else
    check_pass "Critical/High 취약점 없음"
  fi
else
  check_warn "package.json 없음 — 의존성 검사 생략"
fi

# ==========================================
# TIER 2 — 로그인이 있는 프로젝트
# ==========================================
if [[ "$TIER" == "auth" || "$TIER" == "saas" || "$TIER" == "payment" || "$TIER" == "full" ]]; then
  echo ""
  echo -e "${BLUE}[Tier 2 — 인증 있는 프로젝트]${NC}"
  echo "---"

  # T2-01: CSRF 보호
  echo -n "T2-01 CSRF 보호: "
  if grep -rqn "csrf\|csurf\|csrfToken\|X-CSRF-Token\|SameSite" \
    --include="*.js" --include="*.ts" --include="*.tsx" \
    . 2>/dev/null | grep -qv node_modules; then
    check_pass "CSRF 보호 코드 존재"
  else
    check_warn "CSRF 보호 미발견 — SameSite 쿠키 또는 CSRF 토큰 확인 필요"
  fi

  # T2-02: 쿠키 보안 (HttpOnly + Secure + SameSite)
  echo -n "T2-02 쿠키 보안 설정: "
  COOKIE_INSECURE=$(grep -rn "cookie\|setCookie\|res\.cookie" \
    --include="*.js" --include="*.ts" \
    "$SRC_DIR" 2>/dev/null | grep -v node_modules | grep -v "httpOnly\|HttpOnly\|secure\|SameSite")
  if [ -n "$COOKIE_INSECURE" ]; then
    check_warn "httpOnly/Secure/SameSite 없는 쿠키 설정 의심 — 수동 확인 필요"
    echo "$COOKIE_INSECURE" | head -3
  else
    check_pass "쿠키 보안 설정 확인"
  fi

  # T2-03: Rate Limit / Brute Force 방어
  echo -n "T2-03 Rate Limit: "
  if grep -rqn "rateLimit\|rate-limit\|rate_limit\|throttle\|Throttle\|RateLimiter" \
    --include="*.js" --include="*.ts" --include="*.tsx" \
    . 2>/dev/null | grep -qv node_modules; then
    check_pass "Rate Limit 구현 확인"
  else
    check_warn "Rate Limit 미발견 — 로그인/API 엔드포인트에 설정 권장"
  fi

  # T2-04: AuthN/AuthZ 분리 — 권한 체크
  echo -n "T2-04 인가(Authorization) 체크: "
  if grep -rqn "hasRole\|checkPermission\|isAuthorized\|canAccess\|authorize\|permission\|role.*check" \
    --include="*.js" --include="*.ts" --include="*.tsx" \
    "$SRC_DIR" 2>/dev/null | grep -qv node_modules; then
    check_pass "권한(Authorization) 체크 로직 존재"
  else
    check_warn "권한 체크 로직 미발견 — 로그인(AuthN)만 있고 권한(AuthZ) 없는지 확인 필요"
  fi

  # T2-05: 세션 만료 처리
  echo -n "T2-05 세션/토큰 만료: "
  if grep -rqn "expiresIn\|expires_in\|maxAge\|expiry\|exp.*token\|token.*expir" \
    --include="*.js" --include="*.ts" --include="*.tsx" \
    "$SRC_DIR" 2>/dev/null | grep -qv node_modules; then
    check_pass "세션/토큰 만료 설정 확인"
  else
    check_warn "세션/토큰 만료 설정 미발견 — 영구 세션 위험"
  fi
fi

# ==========================================
# TIER 3 — SaaS / 멀티테넌트
# ==========================================
if [[ "$TIER" == "saas" || "$TIER" == "full" ]]; then
  echo ""
  echo -e "${BLUE}[Tier 3 — SaaS / 멀티테넌트]${NC}"
  echo "---"

  # T3-01: 테넌트 격리 (org_id / tenant_id)
  echo -n "T3-01 테넌트 격리: "
  if grep -rqn "org_id\|tenant_id\|organization_id\|workspace_id" \
    --include="*.js" --include="*.ts" --include="*.tsx" --include="*.sql" \
    "$SRC_DIR" 2>/dev/null | grep -qv node_modules; then
    check_pass "테넌트 식별자 사용 확인"
  else
    check_warn "테넌트 격리 식별자 미발견 — 멀티테넌트라면 반드시 확인"
  fi

  # T3-02: SSRF — 사용자 입력 URL fetch
  echo -n "T3-02 SSRF 방어: "
  SSRF=$(grep -rn "fetch(\|axios\.get(\|http\.get(" \
    --include="*.js" --include="*.ts" \
    "$SRC_DIR" 2>/dev/null | grep -v node_modules | grep "req\.\|params\.\|body\.\|query\.")
  if [ -n "$SSRF" ]; then
    check_warn "사용자 입력값으로 fetch 의심 — SSRF 취약점 수동 확인 필요"
    echo "$SSRF" | head -3
  else
    check_pass "SSRF 취약 패턴 없음"
  fi

  # T3-03: Audit Log
  echo -n "T3-03 Audit Log: "
  if grep -rqn "auditLog\|audit_log\|ActivityLog\|activity_log\|로그.*기록\|log.*action" \
    --include="*.js" --include="*.ts" --include="*.tsx" \
    "$SRC_DIR" 2>/dev/null | grep -qv node_modules; then
    check_pass "Audit Log 구현 확인"
  else
    check_warn "Audit Log 미발견 — 주요 액션(로그인, 데이터 변경)에 로그 기록 권장"
  fi

  # T3-04: 최소 권한 원칙
  echo -n "T3-04 최소 권한 (RBAC): "
  if grep -rqn "role.*admin\|role.*user\|ROLE_\|UserRole\|Permission\." \
    --include="*.js" --include="*.ts" --include="*.tsx" \
    "$SRC_DIR" 2>/dev/null | grep -qv node_modules; then
    check_pass "역할 기반 권한(RBAC) 코드 확인"
  else
    check_warn "RBAC 패턴 미발견 — 권한 수준이 단일이면 무시"
  fi
fi

# ==========================================
# TIER 4 — 결제 있는 프로젝트
# ==========================================
if [[ "$TIER" == "payment" || "$TIER" == "full" ]]; then
  echo ""
  echo -e "${BLUE}[Tier 4 — 결제 프로젝트]${NC}"
  echo "---"

  # T4-01: 결제 금액 프론트 전달
  echo -n "T4-01 결제 금액 서버 검증: "
  AMOUNT_FRONT=$(grep -rn "amount\|price\|total" \
    --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" \
    "$SRC_DIR" 2>/dev/null | grep -v node_modules | grep "body\.\|formData\.\|hidden")
  if [ -n "$AMOUNT_FRONT" ]; then
    check_warn "결제 금액 프론트 전달 의심 — 서버 재검증 여부 수동 확인"
    echo "$AMOUNT_FRONT" | head -3
  else
    check_pass "결제 금액 직접 전달 패턴 없음"
  fi

  # T4-02: 테스트 결제 키 확인
  echo -n "T4-02 테스트 결제 키: "
  TEST_KEYS=$(grep -rn "sk_test_\|pk_test_\|test_secret\|sandbox_key" \
    --include="*.js" --include="*.ts" --include="*.tsx" \
    "$SRC_DIR" 2>/dev/null | grep -v node_modules)
  if [ -n "$TEST_KEYS" ]; then
    check_fail "테스트 결제 키가 코드에 포함됨 — 배포 차단"
    echo "$TEST_KEYS" | head -3
  else
    check_pass "테스트 결제 키 없음"
  fi

  # T4-03: Webhook 서명 검증
  echo -n "T4-03 Webhook 서명 검증: "
  if grep -rqn "webhook.*secret\|stripe-signature\|x-portone-signature\|constructEvent\|verifySignature" \
    --include="*.js" --include="*.ts" \
    "$SRC_DIR" 2>/dev/null | grep -qv node_modules; then
    check_pass "Webhook 서명 검증 코드 확인"
  else
    check_warn "Webhook 서명 검증 미발견 — 결제 Webhook 위변조 위험"
  fi
fi

# ==========================================
# TIER 5 — Supabase 사용 프로젝트
# ==========================================
if [[ "$TIER" == "supabase" || "$TIER" == "full" ]]; then
  echo ""
  echo -e "${BLUE}[Tier 5 — Supabase 보안]${NC}"
  echo "---"

  # S-01: RLS(Row Level Security) 활성화 여부
  echo -n "S-01 RLS 활성화: "
  RLS_CHECK=$(grep -rn \
    "enable row level security\|ENABLE ROW LEVEL SECURITY\|alter table.*enable\|enableRLS" \
    --include="*.sql" --include="*.ts" --include="*.js" \
    . 2>/dev/null | grep -v node_modules | grep -v ".template")
  if [ -n "$RLS_CHECK" ]; then
    check_pass "RLS 활성화 코드 존재"
  else
    check_fail "RLS 설정 미발견 — 모든 테이블에 RLS 활성화 필수 (ALTER TABLE xxx ENABLE ROW LEVEL SECURITY)"
  fi

  # S-02: anon key 프론트엔드 하드코딩 여부
  echo -n "S-02 anon key 하드코딩: "
  ANON_KEY=$(grep -rn \
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\|SUPABASE_ANON_KEY\s*=\s*[\"'][^\"']\|anon.*eyJ\|eyJ.*anon" \
    --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.html" \
    "$SRC_DIR" . 2>/dev/null | grep -v node_modules | grep -v ".env\|\.example\|\.template\|test\|spec" \
    | grep -v "process\.env\|import\.meta\.env\|VITE_\|NEXT_PUBLIC_")
  if [ -n "$ANON_KEY" ]; then
    check_fail "anon key 하드코딩 의심 — 반드시 환경변수로 이동 필요"
    echo "$ANON_KEY" | head -3
  else
    check_pass "anon key 하드코딩 없음"
  fi

  # S-03: service_role 키 프론트엔드 노출 여부
  echo -n "S-03 service_role 키 서버 전용: "
  SERVICE_ROLE=$(grep -rn \
    "service_role\|SERVICE_ROLE_KEY\|SUPABASE_SERVICE_KEY" \
    --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.html" \
    "$SRC_DIR" 2>/dev/null | grep -v node_modules | grep -v ".env\|\.example\|\.template")
  if [ -n "$SERVICE_ROLE" ]; then
    check_fail "service_role 키가 프론트엔드 코드에서 발견됨 — 서버 전용으로 이동 필수"
    echo "$SERVICE_ROLE" | head -3
  else
    check_pass "service_role 키 프론트엔드 노출 없음"
  fi

  # S-04: Policy(정책) 정의 존재 여부
  echo -n "S-04 Policy(RLS 정책) 정의: "
  POLICY_CHECK=$(grep -rn \
    "create policy\|CREATE POLICY" \
    --include="*.sql" --include="*.ts" --include="*.js" \
    . 2>/dev/null | grep -v node_modules | grep -v ".template")
  if [ -n "$POLICY_CHECK" ]; then
    check_pass "RLS Policy 정의 존재"
  else
    check_warn "RLS Policy 미발견 — RLS 활성화만으로는 부족, 명시적 Policy 정의 필요"
  fi

  # S-05: supabaseUrl / SUPABASE_URL 환경변수 사용 여부
  echo -n "S-05 Supabase URL 환경변수 사용: "
  URL_HARDCODED=$(grep -rn \
    "supabase\.co\|\.supabase\.co" \
    --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.html" \
    "$SRC_DIR" . 2>/dev/null | grep -v node_modules | grep -v ".env\|\.example\|\.template\|test\|spec" \
    | grep -v "process\.env\|import\.meta\.env\|VITE_\|NEXT_PUBLIC_")
  if [ -n "$URL_HARDCODED" ]; then
    check_warn "Supabase URL 하드코딩 의심 — 환경변수 사용 권장 (VITE_SUPABASE_URL 등)"
    echo "$URL_HARDCODED" | head -3
  else
    check_pass "Supabase URL 환경변수 사용 확인"
  fi

  # S-06: USING(true) 느슨한 Policy 감지
  echo -n "S-06 느슨한 Policy(USING true) 감지: "
  USING_TRUE=$(grep -rn \
    "USING\s*(true)\|USING (true)\|using (true)\|using(true)" \
    --include="*.sql" --include="*.ts" --include="*.js" \
    . 2>/dev/null | grep -v node_modules | grep -v ".template\|rollback\|example")
  if [ -n "$USING_TRUE" ]; then
    check_fail "USING (true) Policy 발견 — RLS가 켜져 있어도 인증 없이 전체 접근 가능. auth.uid() 기반으로 교체 필요"
    echo "$USING_TRUE" | head -5
  else
    check_pass "USING (true) 느슨한 Policy 없음"
  fi

fi

# ==========================================
# 결과 요약
# ==========================================
echo ""
echo "=========================================="
echo "  📊 보안 검증 결과"
echo "=========================================="
echo -e "  ${GREEN}✅ 통과: ${PASS}${NC}"
echo -e "  ${RED}❌ 실패: ${FAIL}${NC}"
echo -e "  ${YELLOW}⚠️  경고: ${WARN}${NC}"
echo "=========================================="

if [ "$FAIL" -gt 0 ]; then
  echo ""
  echo -e "${RED}🔒 보안 검증 실패 — 커밋/배포 차단${NC}"
  echo "   ❌ 항목을 수정한 후 다시 실행해주세요."
  echo ""
  exit 1
elif [ "$WARN" -gt 0 ]; then
  echo ""
  echo -e "${YELLOW}⚠️  경고 있음 — 수동 확인 권장${NC}"
  echo "   경고 항목은 코워커가 수동으로 확인해주세요."
  echo ""
  exit 0
else
  echo ""
  echo -e "${GREEN}🛡️  보안 검증 통과${NC}"
  echo ""
  exit 0
fi
