/**
 * 결제 보안: 토큰 난독화 및 검증
 *
 * LocalStorage에 단순히 isPaid: true로 저장하면 개발자 도구에서
 * 쉽게 변조될 수 있으므로, 난독화된 토큰으로 검증하는 방식으로 변경
 */

// 난독화된 저장소 키 (사용자가 유추하기 어려운 이름)
export const OBFUSCATED_STORAGE_KEY = '_sys_integrity_token_';

/**
 * 결제 성공 토큰 생성
 * 매번 고유한 토큰을 생성하여 저장
 */
export function generatePremiumToken(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  const version = 'v1';

  return `toss_success_verified_prod_${version}_${timestamp}_${random}`;
}

/**
 * 토큰이 유효한 프리미엄 토큰인지 검증
 */
export function isValidPremiumToken(token: string | null | undefined): boolean {
  if (!token || typeof token !== 'string') {
    return false;
  }

  // 토큰이 올바른 형식인지 확인
  // 형식: toss_success_verified_prod_v1_<timestamp>_<random>
  const pattern = /^toss_success_verified_prod_v1_\d+_[a-z0-9]+$/;

  if (!pattern.test(token)) {
    return false;
  }

  // 토큰에서 타임스탬프 추출
  const parts = token.split('_');
  if (parts.length < 6) {
    return false;
  }

  const timestamp = parseInt(parts[4], 10);
  const now = Date.now();

  // 토큰이 너무 오래되지 않았는지 확인 (1년 이내)
  const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
  if (now - timestamp > ONE_YEAR_MS) {
    return false;
  }

  // 미래의 토큰이 아닌지 확인 (시스템 시간 조작 방지)
  if (timestamp > now + 60000) {
    // 1분 이상 미래면 거부
    return false;
  }

  return true;
}

/**
 * 기존 isPaid 형식을 새로운 토큰 형식으로 마이그레이션
 */
export function migrateOldSubscriptionFormat(oldData: any): string | null {
  // 기존 형식: { isPremium: true, purchasedAt: "...", ... }
  if (oldData && typeof oldData === 'object' && oldData.isPremium === true) {
    // 기존 데이터가 있으면 새 토큰 생성
    return generatePremiumToken();
  }

  return null;
}

/**
 * 난독화된 저장소 키에서 프리미엄 상태 확인
 */
export function isPremiumFromToken(token: string | null | undefined): boolean {
  return isValidPremiumToken(token);
}

/**
 * 토큰 생성 및 저장용 헬퍼
 */
export function createPremiumSubscriptionToken(): {
  key: string;
  value: string;
} {
  return {
    key: OBFUSCATED_STORAGE_KEY,
    value: generatePremiumToken(),
  };
}
