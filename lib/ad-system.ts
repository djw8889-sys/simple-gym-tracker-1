/**
 * 광고 시스템
 * 구독 미구매 사용자에게 배너/보상형 광고 표시
 */

export interface AdConfig {
  enabled: boolean;
  showBannerAd: boolean;
  showRewardedAd: boolean;
  adFrequency: 'low' | 'medium' | 'high'; // 광고 표시 빈도
}

export interface RewardedAdReward {
  type: 'unlock_feature' | 'bonus_points' | 'extended_trial';
  value: number;
  description: string;
}

export const DEFAULT_AD_CONFIG: AdConfig = {
  enabled: true,
  showBannerAd: true,
  showRewardedAd: true,
  adFrequency: 'medium',
};

/**
 * 배너 광고 표시 여부 결정
 * 구독 미구매 사용자에게만 표시
 */
export function shouldShowBannerAd(isPremium: boolean, config: AdConfig): boolean {
  return !isPremium && config.enabled && config.showBannerAd;
}

/**
 * 보상형 광고 표시 여부 결정
 */
export function shouldShowRewardedAd(isPremium: boolean, config: AdConfig): boolean {
  return !isPremium && config.enabled && config.showRewardedAd;
}

/**
 * 광고 표시 빈도에 따른 확률 계산
 */
export function getAdShowProbability(frequency: 'low' | 'medium' | 'high'): number {
  switch (frequency) {
    case 'low':
      return 0.2; // 20% 확률
    case 'medium':
      return 0.4; // 40% 확률
    case 'high':
      return 0.6; // 60% 확률
  }
}

/**
 * 랜덤으로 광고 표시 여부 결정
 */
export function shouldShowAdRandomly(frequency: 'low' | 'medium' | 'high'): boolean {
  const probability = getAdShowProbability(frequency);
  return Math.random() < probability;
}

/**
 * 보상형 광고 보상 정보
 */
export const REWARDED_AD_REWARDS: RewardedAdReward[] = [
  {
    type: 'unlock_feature',
    value: 1,
    description: '운동 기록 내보내기 1회 무료 이용',
  },
  {
    type: 'bonus_points',
    value: 100,
    description: '포인트 100점 획득',
  },
  {
    type: 'extended_trial',
    value: 7,
    description: '프리미엄 7일 무료 체험',
  },
];

/**
 * 랜덤 보상 선택
 */
export function getRandomReward(): RewardedAdReward {
  return REWARDED_AD_REWARDS[Math.floor(Math.random() * REWARDED_AD_REWARDS.length)];
}

/**
 * 광고 분석 추적
 */
export interface AdAnalytics {
  bannerAdImpressions: number; // 배너 광고 노출 수
  bannerAdClicks: number; // 배너 광고 클릭 수
  rewardedAdImpressions: number; // 보상형 광고 노출 수
  rewardedAdCompleted: number; // 보상형 광고 완료 수
  totalRevenueEstimate: number; // 예상 수익 (USD)
}

export const DEFAULT_AD_ANALYTICS: AdAnalytics = {
  bannerAdImpressions: 0,
  bannerAdClicks: 0,
  rewardedAdImpressions: 0,
  rewardedAdCompleted: 0,
  totalRevenueEstimate: 0,
};

/**
 * 광고 노출 기록
 */
export function trackBannerAdImpression(analytics: AdAnalytics): AdAnalytics {
  return {
    ...analytics,
    bannerAdImpressions: analytics.bannerAdImpressions + 1,
    totalRevenueEstimate: analytics.totalRevenueEstimate + 0.01, // 배너 광고 CPM: ~$1-2 per 1000 impressions
  };
}

/**
 * 배너 광고 클릭 기록
 */
export function trackBannerAdClick(analytics: AdAnalytics): AdAnalytics {
  return {
    ...analytics,
    bannerAdClicks: analytics.bannerAdClicks + 1,
    totalRevenueEstimate: analytics.totalRevenueEstimate + 0.05, // 클릭당 추가 수익
  };
}

/**
 * 보상형 광고 노출 기록
 */
export function trackRewardedAdImpression(analytics: AdAnalytics): AdAnalytics {
  return {
    ...analytics,
    rewardedAdImpressions: analytics.rewardedAdImpressions + 1,
  };
}

/**
 * 보상형 광고 완료 기록
 */
export function trackRewardedAdCompleted(analytics: AdAnalytics): AdAnalytics {
  return {
    ...analytics,
    rewardedAdCompleted: analytics.rewardedAdCompleted + 1,
    totalRevenueEstimate: analytics.totalRevenueEstimate + 0.5, // 보상형 광고: ~$0.5-1 per completion
  };
}
