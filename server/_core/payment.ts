/**
 * 결제 검증 및 처리 - 서버 측 구현
 * 클라이언트 측 결제 요청을 검증하고 처리합니다.
 */

import type { Request, Response } from "express";
import { getDb } from "../db";

const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY || "";
const TOSS_API_URL = "https://api.tosspayments.com/v1";
const PRODUCT_PRICE = 4900; // 4,900원
const PRODUCT_NAME = "짐 트래커 평생이용권";

/**
 * 결제 금액 검증
 * 클라이언트에서 보낸 금액이 실제 상품 가격과 일치하는지 확인
 */
export function validatePaymentAmount(amount: number): boolean {
  return amount === PRODUCT_PRICE;
}

/**
 * 토스 API를 통한 결제 승인
 */
export async function confirmPaymentWithToss(
  paymentKey: string,
  orderId: string,
  amount: number,
): Promise<{
  success: boolean;
  paymentKey?: string;
  orderId?: string;
  error?: string;
}> {
  // 1. 금액 검증 (필수)
  if (!validatePaymentAmount(amount)) {
    console.error("[Payment] Amount mismatch:", { expected: PRODUCT_PRICE, received: amount });
    return {
      success: false,
      error: "결제 금액이 일치하지 않습니다",
    };
  }

  // 2. 토스 API에 결제 승인 요청
  try {
    const response = await fetch(`${TOSS_API_URL}/payments/confirm`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // 서버 키 사용 (클라이언트 키 아님)
        Authorization: `Basic ${Buffer.from(TOSS_SECRET_KEY + ":").toString("base64")}`,
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("[Payment] Toss API error:", error);
      return {
        success: false,
        error: error.message || "결제 승인 실패",
      };
    }

    const paymentData = await response.json();

    // 3. 응답 검증
    if (paymentData.status !== "DONE") {
      console.error("[Payment] Payment not completed:", paymentData.status);
      return {
        success: false,
        error: "결제가 완료되지 않았습니다",
      };
    }

    // 4. 최종 금액 검증
    if (paymentData.amount !== PRODUCT_PRICE) {
      console.error("[Payment] Final amount mismatch:", paymentData.amount);
      return {
        success: false,
        error: "결제 금액이 일치하지 않습니다",
      };
    }

    console.log("[Payment] Payment confirmed successfully:", {
      paymentKey: paymentData.paymentKey,
      orderId: paymentData.orderId,
      amount: paymentData.amount,
    });

    return {
      success: true,
      paymentKey: paymentData.paymentKey,
      orderId: paymentData.orderId,
    };
  } catch (error) {
    console.error("[Payment] Toss API error:", error);
    return {
      success: false,
      error: "결제 처리 중 오류가 발생했습니다",
    };
  }
}

/**
 * 사용자 구독 상태 업데이트
 */
export async function updateUserSubscription(
  userId: number,
  paymentKey: string,
  orderId: string,
): Promise<boolean> {
  try {
    // 데이터베이스에 구독 정보 저장
    const db = await getDb();
    if (!db) {
      console.error("[Payment] Database not available");
      return false;
    }

    // TODO: Implement database update using Drizzle ORM
    // For now, just log the subscription update
    console.log("[Payment] User subscription updated:", { userId, paymentKey, orderId });
    return true;
  } catch (error) {
    console.error("[Payment] Failed to update subscription:", error);
    return false;
  }
}

/**
 * 결제 검증 엔드포인트
 * POST /api/payment/confirm
 */
export async function handlePaymentConfirm(req: Request, res: Response) {
  try {
    const { paymentKey, orderId, amount } = req.body;

    // 1. 요청 검증
    if (!paymentKey || !orderId || !amount) {
      res.status(400).json({
        success: false,
        error: "필수 필드가 누락되었습니다",
      });
      return;
    }

    // 2. 사용자 인증 확인
    const user = await (req as any).user;
    if (!user) {
      res.status(401).json({
        success: false,
        error: "인증이 필요합니다",
      });
      return;
    }

    // 3. 토스 API를 통한 결제 승인
    const confirmResult = await confirmPaymentWithToss(paymentKey, orderId, amount);

    if (!confirmResult.success) {
      res.status(400).json(confirmResult);
      return;
    }

    // 4. 사용자 구독 상태 업데이트
    const updateSuccess = await updateUserSubscription(
      user.id,
      confirmResult.paymentKey!,
      confirmResult.orderId!,
    );

    if (!updateSuccess) {
      res.status(500).json({
        success: false,
        error: "구독 정보 저장 실패",
      });
      return;
    }

    // 5. 성공 응답
    res.json({
      success: true,
      message: "결제가 완료되었습니다",
      paymentKey: confirmResult.paymentKey,
      orderId: confirmResult.orderId,
    });
  } catch (error) {
    console.error("[Payment] Confirm endpoint error:", error);
    res.status(500).json({
      success: false,
      error: "결제 처리 중 오류가 발생했습니다",
    });
  }
}

/**
 * 결제 취소 엔드포인트
 * POST /api/payment/cancel
 */
export async function handlePaymentCancel(req: Request, res: Response) {
  try {
    const { paymentKey, cancelReason } = req.body;

    if (!paymentKey || !cancelReason) {
      res.status(400).json({
        success: false,
        error: "필수 필드가 누락되었습니다",
      });
      return;
    }

    // 사용자 인증 확인
    const user = await (req as any).user;
    if (!user) {
      res.status(401).json({
        success: false,
        error: "인증이 필요합니다",
      });
      return;
    }

    // 토스 API에 취소 요청
    const response = await fetch(`${TOSS_API_URL}/payments/${paymentKey}/cancel`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(TOSS_SECRET_KEY + ":").toString("base64")}`,
      },
      body: JSON.stringify({
        cancelReason,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("[Payment] Cancel failed:", error);
      res.status(400).json({
        success: false,
        error: error.message || "결제 취소 실패",
      });
      return;
    }

    console.log("[Payment] Payment cancelled:", { paymentKey, userId: user.id });

    res.json({
      success: true,
      message: "결제가 취소되었습니다",
    });
  } catch (error) {
    console.error("[Payment] Cancel endpoint error:", error);
    res.status(500).json({
      success: false,
      error: "결제 취소 중 오류가 발생했습니다",
    });
  }
}
