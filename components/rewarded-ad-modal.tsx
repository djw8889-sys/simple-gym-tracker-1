import { View, Text, TouchableOpacity, Modal, Pressable, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

interface RewardedAdModalProps {
  visible: boolean;
  onClose: () => void;
  onRewardEarned: (reward: string) => void;
  isPremium?: boolean;
}

export function RewardedAdModal({
  visible,
  onClose,
  onRewardEarned,
  isPremium = false,
}: RewardedAdModalProps) {
  const colors = useColors();
  const [isLoading, setIsLoading] = useState(false);
  const [adCompleted, setAdCompleted] = useState(false);

  if (isPremium) {
    return null;
  }

  const handleWatchAd = async () => {
    setIsLoading(true);
    // 실제 광고 재생 로직
    // 예: Google AdMob, AppLovin 등의 보상형 광고 SDK 연동
    try {
      // 3초 대기 (실제로는 광고 재생 시간)
      await new Promise((resolve) => setTimeout(resolve, 3000));
      setAdCompleted(true);
      onRewardEarned('프리미엄 7일 무료 체험');
    } catch (error) {
      console.error('Failed to watch ad:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setAdCompleted(false);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)' }}
        onPress={handleClose}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 24,
          }}
        >
          <Pressable
            style={{
              backgroundColor: colors.background,
              borderRadius: 24,
              paddingHorizontal: 24,
              paddingVertical: 32,
              width: '100%',
              alignItems: 'center',
              gap: 16,
            }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* 아이콘 */}
            <View
              style={{
                backgroundColor: colors.primary,
                borderRadius: 999,
                paddingHorizontal: 24,
                paddingVertical: 24,
              }}
            >
              <MaterialIcons name="card-giftcard" size={48} color="white" />
            </View>

            {/* 제목 */}
            <Text
              style={{
                fontSize: 22,
                fontWeight: 'bold',
                color: colors.foreground,
                textAlign: 'center',
              }}
            >
              {adCompleted ? '보상 획득!' : '광고 시청하고 보상 받기'}
            </Text>

            {/* 설명 */}
            <Text
              style={{
                fontSize: 14,
                color: colors.muted,
                textAlign: 'center',
                lineHeight: 20,
              }}
            >
              {adCompleted
                ? '프리미엄 7일 무료 체험을 획득했습니다!'
                : '30초 광고를 시청하고 프리미엄 7일 무료 체험을 받으세요.'}
            </Text>

            {/* 버튼 */}
            {!adCompleted ? (
              <TouchableOpacity
                onPress={handleWatchAd}
                disabled={isLoading}
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  paddingVertical: 14,
                  paddingHorizontal: 24,
                  width: '100%',
                  alignItems: 'center',
                  opacity: isLoading ? 0.6 : 1,
                }}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text
                    style={{
                      color: 'white',
                      fontSize: 16,
                      fontWeight: 'bold',
                    }}
                  >
                    광고 시청하기
                  </Text>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handleClose}
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  paddingVertical: 14,
                  paddingHorizontal: 24,
                  width: '100%',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: 'white',
                    fontSize: 16,
                    fontWeight: 'bold',
                  }}
                >
                  확인
                </Text>
              </TouchableOpacity>
            )}

            {/* 닫기 버튼 */}
            {!isLoading && (
              <TouchableOpacity
                onPress={handleClose}
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 12,
                  paddingHorizontal: 24,
                  width: '100%',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: colors.foreground,
                    fontSize: 14,
                    fontWeight: '600',
                  }}
                >
                  {adCompleted ? '닫기' : '나중에'}
                </Text>
              </TouchableOpacity>
            )}
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}
