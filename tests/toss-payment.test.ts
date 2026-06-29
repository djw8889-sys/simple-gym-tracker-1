import { describe, it, expect } from 'vitest';

describe('Toss Payment Integration', () => {
  it('should have VITE_TOSS_CLIENT_KEY environment variable', () => {
    const clientKey = process.env.VITE_TOSS_CLIENT_KEY;
    expect(clientKey).toBeDefined();
    expect(clientKey).toBeTruthy();
    // 토스 클라이언트 키는 test_ck_, pk_test_, pk_live_로 시작해야 함
    expect(clientKey).toMatch(/^(test_ck_|pk_(test|live)_)/);
  });

  it('should validate Toss client key format', () => {
    const clientKey = process.env.VITE_TOSS_CLIENT_KEY;
    // 토스 클라이언트 키는 최소 20자 이상이어야 함
    expect(clientKey?.length).toBeGreaterThanOrEqual(20);
  });
});
