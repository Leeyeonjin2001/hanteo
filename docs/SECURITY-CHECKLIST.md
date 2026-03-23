# 보안 검증 체크리스트

> G-8 (보안 검증 규칙) 기반
> 보안 티어: base (로그인 없는 데모 프로젝트)

## 기본 보안 (모든 프로젝트)

### API 키 / 비밀키
```
grep -r "service_role|secret_key|api_key|private_key" --include="*.html" --include="*.js" --include="*.ts" --include="*.tsx"
→ 결과가 0건이어야 함
```

### 에러 핸들링
```
grep -rn "catch" --include="*.js" --include="*.ts" --include="*.tsx"
→ 각 catch 블록이 에러 처리 로직을 포함하는지 확인
→ console.log만 있고 return/throw 없는 catch = 🔴
```

## 검사 결과 기록

| 날짜 | 검사자 | 결과 | 비고 |
|------|--------|------|------|
| | | | |
