/**
 * 토스 Payments API 통합
 * 평생이용권 결제 기능 제공
 */

export interface PaymentRequest {
  amount: number;
  orderId: string;
  orderName: string;
  customerEmail: string;
  customerName: string;
  successUrl: string;
  failUrl: string;
}

export interface PaymentResponse {
  paymentKey: string;
  orderId: string;
  amount: number;
  status: 'DONE' | 'CANCELED' | 'ABORTED' | 'EXPIRED';
  requestedAt: string;
  approvedAt?: string;
  method: string;
  type: string;
  card?: {
    issuerCode: string;
    acquirerCode: string;
    number: string;
    installmentPlanMonths: number;
    isInterestFree: boolean;
    interestPayer: string;
    approveNo: string;
    useInstallment: boolean;
    codeType: string;
    ownerType: string;
    acquireStatus: string;
    receiptUrl: string;
  };
}

export interface SubscriptionInfo {
  isPremium: boolean;
  purchasedAt?: string;
  paymentKey?: string;
  orderId?: string;
}

const TOSS_CLIENT_KEY = process.env.VITE_TOSS_CLIENT_KEY || '';
const TOSS_API_URL = 'https://api.tosspayments.com/v1';
const PRODUCT_NAME = '짐 트래커 평생이용권';
const PRODUCT_PRICE = 4900; // 4,900원

/**
 * 토스 결제 페이지 URL 생성
 */
export function generateTossPaymentUrl(
  orderId: string,
  customerEmail: string,
  customerName: string,
  successUrl: string,
  failUrl: string
): string {
  const params = new URLSearchParams({
    clientKey: TOSS_CLIENT_KEY,
    amount: PRODUCT_PRICE.toString(),
    orderId,
    orderName: PRODUCT_NAME,
    customerEmail,
    customerName,
    successUrl,
    failUrl,
    autoClose: '0',
  });

  return `https://pay.tosspayments.com/?${params.toString()}`;
}

/**
 * 결제 승인 요청
 */
export async function confirmPayment(
  paymentKey: string,
  orderId: string,
  amount: number
): Promise<PaymentResponse | null> {
  try {
    const response = await fetch(`${TOSS_API_URL}/payments/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${btoa(TOSS_CLIENT_KEY + ':')}`,
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Payment confirmation failed:', error);
      return null;
    }

    const data = await response.json();
    return data as PaymentResponse;
  } catch (error) {
    console.error('Payment confirmation error:', error);
    return null;
  }
}

/**
 * 결제 조회
 */
export async function getPaymentInfo(paymentKey: string): Promise<PaymentResponse | null> {
  try {
    const response = await fetch(`${TOSS_API_URL}/payments/${paymentKey}`, {
      method: 'GET',
      headers: {
        Authorization: `Basic ${btoa(TOSS_CLIENT_KEY + ':')}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Payment info fetch failed:', error);
      return null;
    }

    const data = await response.json();
    return data as PaymentResponse;
  } catch (error) {
    console.error('Payment info fetch error:', error);
    return null;
  }
}

/**
 * 결제 취소
 */
export async function cancelPayment(
  paymentKey: string,
  cancelReason: string
): Promise<boolean> {
  try {
    const response = await fetch(`${TOSS_API_URL}/payments/${paymentKey}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${btoa(TOSS_CLIENT_KEY + ':')}`,
      },
      body: JSON.stringify({
        cancelReason,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Payment cancellation failed:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Payment cancellation error:', error);
    return false;
  }
}

/**
 * 주문 ID 생성
 */
export function generateOrderId(): string {
  return `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 제품 정보 반환
 */
export function getProductInfo() {
  return {
    name: PRODUCT_NAME,
    price: PRODUCT_PRICE,
    description: '광고 없이 모든 기능을 무제한 사용할 수 있습니다.',
  };
}
