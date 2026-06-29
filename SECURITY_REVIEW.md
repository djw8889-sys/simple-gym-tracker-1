# Simple Gym Tracker - 로그인/보안 검토 리포트

**검토 날짜**: 2026-06-10
**앱 버전**: 1.0.0

---

## 1. 로그인 시스템 검토

### 1.1 현재 구현 상태

**인증 방식:**
- OAuth 2.0 기반 (Google/Apple 로그인)
- 로컬 모드 (스킵) 지원
- 웹: 쿠키 기반 인증
- 네이티브: 토큰 기반 인증

**세션 관리:**
- 웹: 서버 쿠키 (HttpOnly, Secure)
- 네이티브: SecureStore에 토큰 저장

### 1.2 발견된 이슈

#### ⚠️ 이슈 1: OAuth 포털 미활성화
**심각도**: 높음
**상태**: 미해결

**문제점:**
- OAuth 포털에서 앱이 활성화되지 않음
- 실제 로그인 기능 작동 불가
- 사용자는 "스킵" 버튼으로만 진입 가능

**해결 방법:**
- 프로젝트 소유자가 Manus OAuth 포털에서 앱 활성화 필요
- 또는 테스트 모드로 진행

**권장 조치:**
- [ ] 프로젝트 소유자에게 OAuth 활성화 요청
- [ ] 또는 테스트 로그인 계정 생성

---

#### ⚠️ 이슈 2: 세션 쿠키 오류
**심각도**: 중간
**상태**: 미해결

**문제점:**
```
[Auth] /api/auth/me failed: HttpError: Invalid session cookie
```

**원인 분석:**
- 웹 환경에서 쿠키 기반 인증 실패
- 가능한 원인:
  1. 서버 세션 설정 오류
  2. 쿠키 도메인/경로 설정 불일치
  3. CORS 설정 문제
  4. 세션 만료

**해결 방법:**
1. 서버 쿠키 설정 확인 (`server/_core/cookies.ts`)
2. 도메인/경로 설정 검증
3. CORS 정책 확인
4. 세션 저장소 상태 확인

---

## 2. 보안 검토

### 2.1 토큰 관리 ✓

**현재 구현:**
```typescript
// 웹: 쿠키 기반 (자동 관리)
// 네이티브: SecureStore 사용
await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
```

**평가:**
- ✅ SecureStore 사용 (안전)
- ✅ 토큰 로그 마스킹 (첫 20자만 표시)
- ✅ 로그아웃 시 토큰 삭제
- ⚠️ 토큰 만료 시간 설정 필요

**개선 권장사항:**
- [ ] 토큰 만료 시간 설정 (권장: 1시간)
- [ ] 토큰 갱신 로직 구현
- [ ] 토큰 갱신 실패 시 재로그인 유도

---

### 2.2 사용자 정보 저장 ✓

**현재 구현:**
```typescript
// 웹: localStorage (민감하지 않은 정보만)
// 네이티브: SecureStore
await SecureStore.setItemAsync(USER_INFO_KEY, JSON.stringify(user));
```

**평가:**
- ✅ 네이티브에서 SecureStore 사용
- ⚠️ 웹에서 localStorage 사용 (민감 정보 저장 금지)

**저장되는 정보:**
```typescript
{
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  lastSignedIn: Date;
}
```

**평가:**
- ✅ 민감한 정보 없음 (비밀번호 미저장)
- ✅ 필요한 정보만 저장

---

### 2.3 API 통신 보안

**현재 구현:**
```typescript
// lib/_core/api.ts
const response = await fetch(API_URL, {
  method: 'GET',
  credentials: 'include', // 쿠키 포함
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**평가:**
- ✅ HTTPS 사용 (개발 서버)
- ✅ credentials: 'include' (쿠키 자동 포함)
- ⚠️ 토큰 기반 인증 미구현 (네이티브)

**개선 권장사항:**
- [ ] 네이티브에서 Authorization 헤더 추가
  ```typescript
  const token = await Auth.getSessionToken();
  headers: {
    'Authorization': `Bearer ${token}`,
  }
  ```

---

### 2.4 로그아웃 보안 ✓

**현재 구현:**
```typescript
const logout = useCallback(async () => {
  try {
    await Api.logout(); // 서버 로그아웃
  } catch (err) {
    // 실패해도 계속 진행
  } finally {
    await Auth.removeSessionToken(); // 토큰 삭제
    await Auth.clearUserInfo(); // 사용자 정보 삭제
    setUser(null);
  }
}, []);
```

**평가:**
- ✅ 안전한 로그아웃 프로세스
- ✅ 서버/클라이언트 모두 정리
- ✅ 실패 시에도 클라이언트 정리

---

### 2.5 민감 정보 로깅 ⚠️

**현재 구현:**
```typescript
// 토큰 로그 마스킹
console.log("[Auth] Session token:", token ? `present (${token.substring(0, 20)}...)` : "missing");

// 사용자 정보 로그
console.log("[Auth] Setting user info...", user);
```

**평가:**
- ✅ 토큰 마스킹 (안전)
- ⚠️ 사용자 정보 전체 로그 (프로덕션에서 제거 필요)

**개선 권장사항:**
- [ ] 프로덕션 빌드에서 민감한 로그 제거
- [ ] 환경 변수로 로그 레벨 제어
  ```typescript
  if (__DEV__) {
    console.log("[Auth] User info:", user);
  }
  ```

---

## 3. 데이터 보안

### 3.1 로컬 저장소 보안

**AsyncStorage (운동 기록):**
```typescript
// 현재: 평문 저장
await AsyncStorage.setItem('plans', JSON.stringify(plans));
```

**평가:**
- ⚠️ 민감하지 않은 데이터 (운동 기록)
- ✅ 개인정보 아님
- ⚠️ 암호화 미적용

**개선 권장사항:**
- 현재 상태 유지 (운동 기록은 민감하지 않음)
- 또는 MMKV 라이브러리로 암호화 (선택사항)

### 3.2 클라우드 데이터 보안

**데이터 전송:**
- ✅ HTTPS 사용
- ✅ 인증 필수 (로그인 사용자만)

**데이터 저장:**
- ✅ 데이터베이스 암호화 (서버 관리)
- ✅ 접근 제어 (사용자 본인 데이터만)

---

## 4. 결제 보안

### 4.1 토스 결제 통합

**현재 구현:**
```typescript
// lib/toss-payment.ts
const response = await fetch('https://api.tosspayments.com/v1/payments', {
  method: 'POST',
  headers: {
    'Authorization': `Basic ${Buffer.from(clientKey + ':').toString('base64')}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(paymentData),
});
```

**평가:**
- ✅ HTTPS 사용
- ✅ API 키 환경 변수 사용
- ⚠️ 클라이언트 키 노출 위험

**개선 권장사항:**
- [ ] 결제 검증을 서버에서 수행
- [ ] 클라이언트 키 대신 서버 키 사용
- [ ] 결제 금액 검증 (클라이언트 금액 != 서버 금액 방지)

---

## 5. 앱 보안

### 5.1 코드 보안

**현재 상태:**
- ⚠️ 개발 모드 활성화 (프로덕션에서 비활성화 필요)
- ⚠️ 디버그 로그 활성화 (프로덕션에서 제거 필요)

**개선 권장사항:**
```typescript
// app.config.ts
const config: ExpoConfig = {
  // ...
  __DEV__: false, // 프로덕션
};
```

### 5.2 의존성 보안

**패키지 검토:**
```json
{
  "expo": "~54.0.29",
  "react-native": "0.81.5",
  "expo-secure-store": "~15.0.8"
}
```

**평가:**
- ✅ 최신 버전 사용
- ✅ 보안 패키지 포함

**개선 권장사항:**
- [ ] 정기적인 의존성 업데이트 확인
- [ ] `npm audit` 실행하여 취약점 확인

---

## 6. 개인정보 보호

### 6.1 수집 데이터

**현재 수집 정보:**
- 사용자 계정 (OAuth): id, name, email, openId
- 운동 기록: 운동명, 세트, 반복, 휴식 시간
- 기기 정보: 없음 (선택사항)

**평가:**
- ✅ 최소한의 정보 수집
- ✅ 필요한 정보만 저장

### 6.2 데이터 보관 기간

**현재:**
- 계정 삭제 시까지 보관
- 사용자가 삭제할 수 있는 기능 필요

**개선 권장사항:**
- [ ] 데이터 삭제 기능 구현
- [ ] 개인정보 보호정책에 보관 기간 명시

---

## 7. 보안 체크리스트

| 항목 | 상태 | 비고 |
|------|------|------|
| OAuth 활성화 | ❌ | 프로젝트 소유자 승인 필요 |
| 토큰 관리 | ✅ | SecureStore 사용 |
| 사용자 정보 저장 | ✅ | 민감 정보 미저장 |
| API 통신 | ⚠️ | 네이티브 Authorization 헤더 추가 필요 |
| 로그아웃 | ✅ | 안전한 프로세스 |
| 민감 정보 로깅 | ⚠️ | 프로덕션에서 제거 필요 |
| 결제 보안 | ⚠️ | 서버 검증 필요 |
| 코드 보안 | ⚠️ | 디버그 모드 비활성화 필요 |
| 의존성 보안 | ✅ | 최신 버전 사용 |
| 개인정보 보호 | ⚠️ | 정책 문서 필요 |

---

## 8. 우선순위별 개선 사항

### 🔴 높은 우선순위 (출시 전 필수)

1. **OAuth 활성화**
   - 프로젝트 소유자에게 Manus OAuth 포털 활성화 요청
   - 또는 테스트 모드 설정

2. **세션 쿠키 오류 해결**
   - 서버 쿠키 설정 검증
   - CORS 정책 확인

3. **결제 보안 강화**
   - 결제 검증을 서버에서 수행
   - 금액 검증 로직 추가

### 🟡 중간 우선순위 (출시 후 1개월 이내)

1. **민감 정보 로깅 제거**
   - 프로덕션 빌드에서 디버그 로그 제거

2. **API 통신 보안**
   - 네이티브에서 Authorization 헤더 추가

3. **개인정보 보호정책 작성**
   - 법률 검토 필수

### 🟢 낮은 우선순위 (출시 후 3개월 이내)

1. **토큰 만료 시간 설정**
   - 토큰 갱신 로직 구현

2. **데이터 삭제 기능**
   - 사용자 요청 시 모든 데이터 삭제

---

## 9. 결론

**현재 상태**: 출시 가능하나 주요 이슈 해결 필요

**출시 전 필수 작업:**
- [ ] OAuth 활성화 또는 테스트 모드 설정
- [ ] 세션 쿠키 오류 해결
- [ ] 결제 보안 강화
- [ ] 개인정보 보호정책 작성

**출시 후 개선 계획:**
- [ ] 로깅 정리
- [ ] API 보안 강화
- [ ] 사용자 피드백 수집 및 개선

---

## 10. 다음 단계

1. **OAuth 활성화** - 프로젝트 소유자 협력
2. **세션 쿠키 디버깅** - 서버 로그 확인
3. **개인정보 보호정책 작성** - 법률 검토
4. **앱스토어 심사 준비** - 메타데이터 완성

