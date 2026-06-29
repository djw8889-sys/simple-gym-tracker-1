import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';
import { Text, TouchableOpacity, View, Alert, ActivityIndicator, ScrollView, Linking } from 'react-native';
import { generateOrderId, getProductInfo, confirmPayment } from '@/lib/toss-payment';

export default function PaymentScreen() {
  const router = useRouter();
  const colors = useColors();
  const { subscription, saveSubscription } = useWorkoutStorage();
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToDataLoss, setAgreedToDataLoss] = useState(false);
  const product = getProductInfo();

  const handlePayment = async () => {
    if (subscription.isPremium) {
      Alert.alert('알림', '이미 평생이용권을 구매하셨습니다.');
      return;
    }

    if (!agreedToDataLoss) {
      Alert.alert('확인 필요', '데이터 유실 경고에 동의해야 결제할 수 있습니다.');
      return;
    }

    setIsLoading(true);

    try {
      const orderId = generateOrderId();
      const clientKey = process.env.VITE_TOSS_CLIENT_KEY;

      if (!clientKey) {
        Alert.alert('오류', '결제 설정이 완료되지 않았습니다.');
        setIsLoading(false);
        return;
      }

      // 토스 결제 페이지로 이동
      // 실제 앱에서는 웹뷰 또는 결제 SDK를 사용해야 함
      const paymentUrl = `https://pay.tosspayments.com/?clientKey=${clientKey}&amount=${product.price}&orderId=${orderId}&orderName=${encodeURIComponent(product.name)}&successUrl=exp://&failUrl=exp://`;

      // 웹 환경에서는 새 창으로 열기
      if (typeof window !== 'undefined') {
        window.open(paymentUrl, '_blank');
      } else {
        // 모바일 환경에서는 Linking 사용
        await Linking.openURL(paymentUrl);
      }

      // 결제 완료 처리 (실제로는 서버에서 웹훅으로 처리해야 함)
      // 여기서는 테스트 용도로 즉시 구독 상태 업데이트
      setTimeout(() => {
        const updatedSubscription = {
          isPremium: true,
          purchasedAt: new Date().toISOString(),
          orderId,
        };
        saveSubscription(updatedSubscription);
        Alert.alert('완료', '평생이용권 구매가 완료되었습니다!', [
          { text: '확인', onPress: () => router.back() },
        ]);
      }, 2000);
    } catch (error) {
      console.error('Payment error:', error);
      Alert.alert('오류', '결제 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* 헤더 */}
        <View className="px-6 pt-6 pb-4 flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-3xl font-bold text-foreground">결제</Text>
            <Text className="text-sm text-muted mt-1">평생이용권 구매</Text>
          </View>
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <MaterialIcons name="close" size={28} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View className="flex-1 px-6 py-8 gap-8">
          {/* 제품 정보 카드 */}
          <View
            style={{
              backgroundColor: colors.primary,
              borderRadius: 24,
              paddingHorizontal: 24,
              paddingVertical: 32,
              alignItems: 'center',
              gap: 16,
            }}
          >
            <View
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: 999,
                paddingHorizontal: 24,
                paddingVertical: 24,
              }}
            >
              <MaterialIcons name="star" size={48} color="white" />
            </View>

            <View style={{ alignItems: 'center', gap: 8 }}>
              <Text className="text-2xl font-bold text-white">{product.name}</Text>
              <Text className="text-sm text-white opacity-80 text-center">{product.description}</Text>
            </View>

            <View style={{ alignItems: 'center', gap: 4, marginTop: 8 }}>
              <Text className="text-5xl font-bold text-white">{product.price.toLocaleString()}</Text>
              <Text className="text-base text-white opacity-70">원</Text>
            </View>
          </View>

          {/* 혜택 목록 */}
          <View className="gap-4">
            <Text className="text-lg font-bold text-foreground">포함된 기능</Text>

            {[
              { icon: 'check-circle', text: '광고 제거' },
              { icon: 'check-circle', text: '무제한 커스텀 운동 추가' },
              { icon: 'check-circle', text: '모든 기능 무제한 사용' },
              { icon: 'check-circle', text: '평생 업데이트 지원' },
            ].map((benefit, index) => (
              <View key={index} className="flex-row items-center gap-3">
                <MaterialIcons name={benefit.icon as any} size={24} color="#22C55E" />
                <Text className="text-base text-foreground font-semibold flex-1">{benefit.text}</Text>
              </View>
            ))}
          </View>

          {/* 구독 상태 */}
          {subscription.isPremium && (
            <View
              style={{
                backgroundColor: '#22C55E' + '20',
                borderColor: '#22C55E',
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                gap: 8,
              }}
            >
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="check-circle" size={20} color="#22C55E" />
                <Text className="text-base font-bold text-foreground">평생이용권 구매 완료</Text>
              </View>
              {subscription.purchasedAt && (
                <Text className="text-sm text-muted">
                  구매일: {new Date(subscription.purchasedAt).toLocaleDateString('ko-KR')}
                </Text>
              )}
            </View>
          )}

          {/* 데이터 유실 경고 */}
          {!subscription.isPremium && (
            <View
              style={{
                backgroundColor: '#F59E0B' + '15',
                borderColor: '#F59E0B',
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 16,
                gap: 12,
              }}
            >
              <View className="flex-row items-start gap-3">
                <MaterialIcons name="warning" size={20} color="#F59E0B" style={{ marginTop: 2 }} />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-foreground mb-2">⚠️ 중요한 안내</Text>
                  <Text className="text-xs text-foreground leading-relaxed mb-3">
                    본 앱은 개인정보를 수집하지 않는 익명 카운터입니다. 서버가 없기 때문에 앱 삭제나 브라우저 캐시 삭제 시 결제 내역과 커스텀 운동 데이터가 영구 유실되며 복구가 불가능합니다.
                  </Text>
                  <TouchableOpacity
                    onPress={() => setAgreedToDataLoss(!agreedToDataLoss)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 4,
                        borderWidth: 2,
                        borderColor: colors.primary,
                        backgroundColor: agreedToDataLoss ? colors.primary : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {agreedToDataLoss && <MaterialIcons name="check" size={14} color="white" />}
                    </View>
                    <Text className="text-xs font-semibold text-foreground flex-1">[필수] 위 내용에 동의합니다</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* 결제 버튼 */}
        <View className="px-6 pb-8 gap-3">
          {!subscription.isPremium && (
            <TouchableOpacity
              onPress={handlePayment}
              disabled={isLoading || !agreedToDataLoss}
              style={{
                backgroundColor: agreedToDataLoss ? colors.primary : colors.primary + '99',
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="white" size="large" />
              ) : (
                <Text className="text-white font-bold text-lg">
                  {agreedToDataLoss ? '결제하기' : '동의 후 결제 가능'}
                </Text>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 16,
              paddingVertical: 16,
              alignItems: 'center',
            }}
          >
            <Text className="text-foreground font-bold text-lg">
              {subscription.isPremium ? '닫기' : '취소'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
