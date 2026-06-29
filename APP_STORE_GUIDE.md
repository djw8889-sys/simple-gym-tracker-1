# Simple Gym Tracker - 앱스토어 등록 가이드

이 문서는 Simple Gym Tracker를 iOS 앱스토어와 Android 플레이스토어에 등록하는 전체 절차를 설명합니다.

---

## 1. 사전 준비 사항

### 1.1 개발자 계정 생성

**iOS (Apple Developer Program)**
- 비용: 연 $99
- 웹사이트: https://developer.apple.com/
- 필요 정보: Apple ID, 신용카드, 개인/회사 정보

**Android (Google Play Console)**
- 비용: 일회 $25
- 웹사이트: https://play.google.com/console
- 필요 정보: Google 계정, 신용카드

### 1.2 필수 문서 준비

```
- 개인정보처리방침 (Privacy Policy)
- 서비스 약관 (Terms of Service)
- 스크린샷 (최소 2장, 최대 8장)
- 앱 아이콘 (1024x1024 PNG)
- 앱 설명 (한국어, 영어)
- 버전 정보 (v1.0.0)
```

---

## 2. iOS 앱스토어 등록 절차

### 2.1 인증서 및 프로비저닝 프로필 생성

```bash
# Expo를 사용하는 경우 자동으로 처리됨
# 수동으로 하려면:

# 1. Apple Developer 계정 로그인
# 2. Certificates, Identifiers & Profiles 이동
# 3. Identifiers에서 App ID 생성
#    - Bundle ID: space.manus.simple.gym.tracker (app.config.ts의 iosBundleId)
#    - Capabilities: Push Notifications, HealthKit (선택사항)

# 4. Certificates에서 Distribution Certificate 생성
# 5. Provisioning Profiles에서 App Store Provisioning Profile 생성
```

### 2.2 Expo로 iOS 빌드

```bash
# 1. Expo 계정 로그인
eas login

# 2. EAS 프로젝트 초기화 (처음 한 번만)
eas build:configure

# 3. iOS 빌드 시작
eas build --platform ios --auto-submit

# 4. 빌드 완료 후 자동으로 App Store Connect에 제출됨
```

### 2.3 App Store Connect에서 최종 설정

1. **App Store Connect** (https://appstoreconnect.apple.com) 접속
2. **My Apps** → **Simple Gym Tracker** 선택
3. **App Information** 탭에서:
   - 앱 이름: "Simple Gym Tracker"
   - 부제목: "자동 음성 카운팅으로 운동해만 집중하세요"
   - 설명 작성
   - 키워드: 운동, 헬스, 피트니스, 카운팅, 타이머
   - 지원 URL: https://example.com/support
   - 개인정보처리방침 URL: https://example.com/privacy

4. **Pricing and Availability** 탭에서:
   - 가격: Free (무료)
   - 또는 구독: $4.99/month (평생이용권)

5. **General** 탭에서:
   - 버전 정보 입력
   - 빌드 선택
   - 스크린샷 업로드 (최소 5장)
   - 미리보기 텍스트 입력

6. **Review Information** 탭에서:
   - 연락처 정보 입력
   - 테스트 계정 정보 (필요시)
   - 심사 노트 작성

7. **Submit for Review** 클릭

### 2.4 심사 기간

- 일반적으로 24-48시간
- 거절 시 피드백 수신 후 수정 후 재제출

---

## 3. Android 플레이스토어 등록 절차

### 3.1 Google Play Console 설정

```bash
# 1. Google Play Console (https://play.google.com/console) 접속
# 2. 새 앱 생성
#    - 앱 이름: "Simple Gym Tracker"
#    - 기본 언어: 한국어
#    - 앱 또는 게임: 앱
#    - 무료 또는 유료: 무료 (또는 구독)

# 3. 앱 서명 설정
#    - Google Play 앱 서명 사용 (권장)
```

### 3.2 Expo로 Android 빌드

```bash
# 1. Android 빌드 시작
eas build --platform android --auto-submit

# 2. 빌드 완료 후 자동으로 Google Play에 제출됨
```

### 3.3 Google Play Console에서 최종 설정

1. **Google Play Console** 접속
2. **Simple Gym Tracker** 앱 선택
3. **앱 정보** 섹션:
   - 앱 이름: "Simple Gym Tracker"
   - 짧은 설명: "자동 음성 카운팅으로 운동해만 집중하세요"
   - 전체 설명 작성
   - 스크린샷 업로드 (최소 4장, 최대 8장)
   - 기능 그래픽 업로드 (1024x500)
   - 아이콘 업로드 (512x512)

4. **콘텐츠 등급** 섹션:
   - 콘텐츠 등급 설문 작성
   - 일반적으로 "전체이용가"

5. **대상 고객** 섹션:
   - 타겟 연령: 13세 이상
   - 콘텐츠 등급: 전체이용가

6. **정책 및 프로그램** 섹션:
   - 개인정보처리방침 URL 입력
   - 서비스 약관 URL 입력

7. **가격 및 배포** 섹션:
   - 국가 선택 (한국, 미국 등)
   - 가격 설정 (무료 또는 구독)

8. **검토 및 출시** 섹션:
   - 모든 필수 항목 확인
   - "검토 제출" 클릭

### 3.4 심사 기간

- 일반적으로 2-4시간
- 거절 시 피드백 수신 후 수정 후 재제출

---

## 4. 빌드 및 배포 자동화

### 4.1 EAS Build 설정 (eas.json)

```json
{
  "build": {
    "preview": {
      "ios": {
        "buildType": "simulator"
      },
      "android": {
        "buildType": "apk"
      }
    },
    "preview2": {
      "ios": {
        "buildType": "simulator"
      },
      "android": {
        "buildType": "apk"
      }
    },
    "preview3": {
      "ios": {
        "buildType": "simulator"
      },
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "ios": {
        "buildType": "archive"
      },
      "android": {
        "buildType": "aab"
      }
    }
  },
  "submit": {
    "production": {
      "ios": true,
      "android": true
    }
  }
}
```

### 4.2 자동 배포 명령어

```bash
# iOS와 Android 동시 빌드 및 제출
eas build --platform all --auto-submit

# iOS만 빌드
eas build --platform ios --auto-submit

# Android만 빌드
eas build --platform android --auto-submit

# 빌드 상태 확인
eas build:list
```

---

## 5. 버전 관리 및 업데이트

### 5.1 버전 번호 규칙

- **형식**: MAJOR.MINOR.PATCH (예: 1.0.0)
- **MAJOR**: 큰 기능 추가 또는 UI 변경
- **MINOR**: 새로운 기능 추가
- **PATCH**: 버그 수정

### 5.2 app.config.ts에서 버전 업데이트

```typescript
// app.config.ts
export default {
  version: "1.0.1", // 버전 업데이트
  // ...
};
```

### 5.3 업데이트 배포

```bash
# 1. 코드 수정 및 테스트
# 2. 버전 번호 업데이트
# 3. 빌드 및 제출
eas build --platform all --auto-submit
```

---

## 6. 마케팅 및 홍보

### 6.1 앱 설명 작성 팁

- **제목**: 명확하고 간결하게 (최대 30자)
- **부제목**: 앱의 핵심 기능 설명 (최대 80자)
- **설명**: 
  - 첫 문장에 핵심 가치 제시
  - 주요 기능 3-5개 나열
  - 사용자 이점 강조
  - 호출 문구(CTA) 포함

### 6.2 스크린샷 최적화

- **해상도**: 1242x2208 (iPhone)
- **포함 내용**:
  1. 홈 화면 (운동 목록)
  2. 운동 카운팅 화면
  3. 타이머 화면
  4. 기록 화면
  5. 통계 화면

### 6.3 키워드 최적화

```
운동, 헬스, 피트니스, 카운팅, 타이머, 
근력운동, 홈트레이닝, 운동기록, 
음성피드백, 자동카운팅
```

---

## 7. 트러블슈팅

### 7.1 iOS 심사 거절 사유

| 거절 사유 | 해결 방법 |
|----------|---------|
| 개인정보처리방침 없음 | 개인정보처리방침 URL 추가 |
| 결제 기능 미구현 | In-App Purchase 구현 |
| 앱 충돌 | 테스트 기기에서 재현 후 수정 |
| 과도한 광고 | 광고 빈도 조정 |
| 부정확한 설명 | 스크린샷과 설명 일치 확인 |

### 7.2 Android 심사 거절 사유

| 거절 사유 | 해결 방법 |
|----------|---------|
| 권한 과다 요청 | 필요한 권한만 요청 |
| 개인정보 수집 미공개 | 개인정보처리방침 작성 |
| 악성 코드 탐지 | 보안 스캔 실행 |
| 콘텐츠 정책 위반 | 정책 검토 후 수정 |

---

## 8. 출시 후 관리

### 8.1 사용자 리뷰 관리

- 정기적으로 리뷰 확인
- 부정적 리뷰에 성실하게 답변
- 버그 리포트는 우선 처리

### 8.2 분석 및 모니터링

- **Firebase Analytics** 설정
- **Crashlytics** 설정 (충돌 모니터링)
- **App Store Connect Analytics** 확인
- **Google Play Console Analytics** 확인

### 8.3 정기 업데이트

- 월 1-2회 업데이트 권장
- 새로운 기능 추가
- 버그 수정
- 성능 최적화

---

## 9. 참고 자료

- [Apple Developer Documentation](https://developer.apple.com/documentation/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [Expo Documentation](https://docs.expo.dev/)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)

---

## 10. 체크리스트

출시 전 확인 사항:

- [ ] 앱 이름 및 설명 작성 완료
- [ ] 개인정보처리방침 작성 완료
- [ ] 서비스 약관 작성 완료
- [ ] 스크린샷 5장 이상 준비
- [ ] 앱 아이콘 준비 (1024x1024)
- [ ] 버전 번호 설정 (1.0.0)
- [ ] 모든 기능 테스트 완료
- [ ] 버그 수정 완료
- [ ] 개발자 계정 생성 완료
- [ ] 빌드 및 제출 테스트 완료
- [ ] 심사 피드백 대비 준비

---

**마지막 업데이트**: 2026년 6월 9일
**작성자**: Simple Gym Tracker 개발팀
