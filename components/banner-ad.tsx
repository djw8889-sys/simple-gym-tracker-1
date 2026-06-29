import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/use-colors';

interface BannerAdProps {
  onClose?: () => void;
  isPremium?: boolean;
}

export function BannerAd({ onClose, isPremium = false }: BannerAdProps) {
  const colors = useColors();

  if (isPremium) {
    return null;
  }

  const handleAdClick = async () => {
    // 실제 광고 URL로 이동
    // 예: Google AdMob, AppLovin 등의 광고 네트워크 연동
    try {
      await Linking.openURL('https://example.com/ad');
    } catch (error) {
      console.error('Failed to open ad URL:', error);
    }
  };

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderTopColor: colors.border,
        borderTopWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
      }}
    >
      {/* 광고 콘텐츠 */}
      <TouchableOpacity
        onPress={handleAdClick}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <View
          style={{
            backgroundColor: colors.primary,
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>광고</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: colors.foreground,
              fontSize: 13,
              fontWeight: '600',
              marginBottom: 2,
            }}
            numberOfLines={1}
          >
            프리미엄 구독으로 광고 제거
          </Text>
          <Text
            style={{
              color: colors.muted,
              fontSize: 11,
            }}
            numberOfLines={1}
          >
            모든 기능 무제한 이용
          </Text>
        </View>
      </TouchableOpacity>

      {/* 닫기 버튼 */}
      {onClose && (
        <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
          <MaterialIcons name="close" size={18} color={colors.muted} />
        </TouchableOpacity>
      )}
    </View>
  );
}
