import { ScrollView, Text, TouchableOpacity, View, Switch, TextInput, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const { settings, saveSettings, clearAllRecords, exportRecordsAsCSV, subscription } = useWorkoutStorage();
  const colorScheme = useColorScheme();
  const [localSettings, setLocalSettings] = useState(settings);
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleToggleVoice = async () => {
    const newValue = !localSettings.voiceFeedback;
    setLocalSettings({ ...localSettings, voiceFeedback: newValue });
    await saveSettings({ voiceFeedback: newValue });
  };

  const handleVoiceSpeedChange = async (speed: 'slow' | 'normal' | 'fast') => {
    setLocalSettings({ ...localSettings, voiceSpeed: speed });
    await saveSettings({ voiceSpeed: speed });
  };

  const handleCountingSpeedChange = async (speed: 'verySlow' | 'slow' | 'normal' | 'fast' | 'veryFast') => {
    setLocalSettings({ ...localSettings, countingSpeed: speed });
    await saveSettings({ countingSpeed: speed });
  };

  const handleDefaultSetsChange = async (value: string) => {
    const num = Math.max(1, Math.min(10, parseInt(value) || 1));
    setLocalSettings({ ...localSettings, defaultSets: num });
    await saveSettings({ defaultSets: num });
  };

  const handleDefaultRepsChange = async (value: string) => {
    const num = Math.max(1, Math.min(50, parseInt(value) || 1));
    setLocalSettings({ ...localSettings, defaultReps: num });
    await saveSettings({ defaultReps: num });
  };

  const handleDefaultRestTimeChange = async (value: string) => {
    const num = Math.max(30, Math.min(300, parseInt(value) || 60));
    setLocalSettings({ ...localSettings, defaultRestTime: num });
    await saveSettings({ defaultRestTime: num });
  };

  const handleExportRecords = () => {
    const csv = exportRecordsAsCSV();
    if (csv) {
      Alert.alert('내보내기 완료', 'CSV 형식으로 준비되었습니다.');
    } else {
      Alert.alert('내보내기 실패', '기록이 없습니다.');
    }
  };

  const handleClearRecords = () => {
    Alert.alert('모든 기록 삭제', '정말 모든 운동 기록을 삭제하시겠습니까?', [
      { text: '취소', onPress: () => {} },
      {
        text: '삭제',
        onPress: async () => {
          await clearAllRecords();
          Alert.alert('완료', '모든 기록이 삭제되었습니다.');
        },
        style: 'destructive',
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('로그아웃', '정말 로그아웃하시겠습니까?', [
      { text: '취소', onPress: () => {} },
      {
        text: '로그아웃',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
        style: 'destructive',
      },
    ]);
  };

  const SettingSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View className="mb-6">
      <Text className="text-sm font-bold text-muted mb-3">{title}</Text>
      <View className="bg-surface rounded-2xl border border-border overflow-hidden">{children}</View>
    </View>
  );

  const SettingRow = ({
    icon,
    label,
    children,
    divider = true,
  }: {
    icon: string;
    label: string;
    children: React.ReactNode;
    divider?: boolean;
  }) => (
    <View className={divider ? 'border-b border-border' : ''}>
      <View className="flex-row items-center justify-between py-4 px-4 gap-3">
        <View className="flex-row items-center gap-3 flex-1">
          <View className="rounded-full p-2 bg-primary bg-opacity-20">
            <MaterialIcons name={icon as any} size={18} color="#0a7ea4" />
          </View>
          <Text className="text-base font-semibold text-foreground">{label}</Text>
        </View>
        {children}
      </View>
    </View>
  );

  const getCountingIntervalText = (speed: 'verySlow' | 'slow' | 'normal' | 'fast' | 'veryFast') => {
    switch (speed) {
      case 'verySlow':
        return '2.5초 간격';
      case 'slow':
        return '2.25초 간격';
      case 'normal':
        return '2초 간격';
      case 'fast':
        return '1.75초 간격';
      case 'veryFast':
        return '1.5초 간격';
    }
  };

  const getCountingSpeedLabel = (speed: 'verySlow' | 'slow' | 'normal' | 'fast' | 'veryFast') => {
    switch (speed) {
      case 'verySlow':
        return '느림';
      case 'slow':
        return '약간느림';
      case 'normal':
        return '보통';
      case 'fast':
        return '약간빠른';
      case 'veryFast':
        return '빠른';
    }
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* 헤더 */}
        <Text className="text-3xl font-bold text-foreground mb-6">설정</Text>

        {/* 앱 설정 섹션 */}
        <SettingSection title="음성 설정">
          <SettingRow icon="volume-up" label="음성 피드백" divider={localSettings.voiceFeedback}>
            <Switch
              value={localSettings.voiceFeedback}
              onValueChange={handleToggleVoice}
              trackColor={{ false: '#E5E7EB', true: '#0a7ea4' }}
            />
          </SettingRow>

          {localSettings.voiceFeedback && (
            <View className="px-4 py-4 border-t border-border">
              <Text className="text-sm font-semibold text-muted mb-3">음성 속도 (알림음)</Text>
              <View className="flex-row gap-2">
                {(['slow', 'normal', 'fast'] as const).map((speed) => (
                  <TouchableOpacity
                    key={speed}
                    onPress={() => handleVoiceSpeedChange(speed)}
                    className={`flex-1 py-2 rounded-lg ${
                      localSettings.voiceSpeed === speed ? 'bg-primary' : 'bg-background border border-border'
                    }`}
                  >
                    <Text
                      className={`text-center text-xs font-bold ${
                        localSettings.voiceSpeed === speed ? 'text-white' : 'text-foreground'
                      }`}
                    >
                      {speed === 'slow' ? '느림' : speed === 'normal' ? '보통' : '빠름'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </SettingSection>

        {/* 카운팅 설정 섹션 */}
        <SettingSection title="카운팅 설정">
          <View className="px-4 py-4">
            <Text className="text-sm font-semibold text-muted mb-3">자동 카운팅 속도</Text>
            <Text className="text-xs text-muted mb-3">
              운동 중 자동으로 세어주는 음성의 속도를 조절합니다.
            </Text>
            <View className="gap-2">
              {(['verySlow', 'slow', 'normal', 'fast', 'veryFast'] as const).map((speed) => (
                <TouchableOpacity
                  key={speed}
                  onPress={() => handleCountingSpeedChange(speed)}
                  className={`py-3 px-4 rounded-lg border ${
                    localSettings.countingSpeed === speed
                      ? 'bg-primary border-primary'
                      : 'bg-background border-border'
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text
                      className={`text-sm font-semibold ${
                        localSettings.countingSpeed === speed ? 'text-white' : 'text-foreground'
                      }`}
                    >
                      {getCountingSpeedLabel(speed)}
                    </Text>
                    <Text
                      className={`text-xs ${
                        localSettings.countingSpeed === speed ? 'text-white text-opacity-80' : 'text-muted'
                      }`}
                    >
                      {getCountingIntervalText(speed)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </SettingSection>

        {/* 운동 설정 섹션 */}
        <SettingSection title="운동 설정">
          <View className="px-4 py-4 border-b border-border">
            <Text className="text-sm font-semibold text-muted mb-2">기본 세트 수</Text>
            <TextInput
              value={localSettings.defaultSets.toString()}
              onChangeText={handleDefaultSetsChange}
              keyboardType="number-pad"
              maxLength={2}
              className="bg-background border border-border rounded-lg px-3 py-2 text-foreground font-semibold"
            />
          </View>

          <View className="px-4 py-4 border-b border-border">
            <Text className="text-sm font-semibold text-muted mb-2">기본 횟수</Text>
            <TextInput
              value={localSettings.defaultReps.toString()}
              onChangeText={handleDefaultRepsChange}
              keyboardType="number-pad"
              maxLength={2}
              className="bg-background border border-border rounded-lg px-3 py-2 text-foreground font-semibold"
            />
          </View>

          <View className="px-4 py-4">
            <Text className="text-sm font-semibold text-muted mb-2">기본 휴식 시간 (초)</Text>
            <TextInput
              value={localSettings.defaultRestTime.toString()}
              onChangeText={handleDefaultRestTimeChange}
              keyboardType="number-pad"
              maxLength={3}
              className="bg-background border border-border rounded-lg px-3 py-2 text-foreground font-semibold"
            />
          </View>
        </SettingSection>

        {/* 결제 섹션 */}
        <SettingSection title="프리미엄">
          <TouchableOpacity
            onPress={() => router.push('/payment')}
            className="px-4 py-4 flex-row items-center justify-between"
          >
            <View className="flex-row items-center gap-3 flex-1">
              <View className="rounded-full p-2 bg-primary bg-opacity-20">
                <MaterialIcons name="star" size={18} color="#0a7ea4" />
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">평생이용권</Text>
                <Text className="text-xs text-muted mt-1">
                  {subscription.isPremium ? '구매 완료' : '4,900원'}
                </Text>
              </View>
            </View>
            {subscription.isPremium ? (
              <MaterialIcons name="check-circle" size={20} color="#22C55E" />
            ) : (
              <MaterialIcons name="chevron-right" size={20} color="#687076" />
            )}
          </TouchableOpacity>
        </SettingSection>

        {/* 데이터 섹션 */}
        <SettingSection title="데이터">
          <SettingRow icon="download" label="기록 내보내기" divider>
            <MaterialIcons name="chevron-right" size={20} color="#687076" />
          </SettingRow>

          <TouchableOpacity onPress={handleExportRecords} className="px-4 py-4">
            <Text className="text-sm text-muted">CSV 형식으로 내보내기</Text>
          </TouchableOpacity>

          <View className="border-t border-border" />

          <SettingRow icon="delete" label="모든 기록 삭제" divider={false}>
            <MaterialIcons name="chevron-right" size={20} color="#EF4444" />
          </SettingRow>

          <TouchableOpacity onPress={handleClearRecords} className="px-4 py-4">
            <Text className="text-sm text-error">모든 운동 기록을 삭제합니다</Text>
          </TouchableOpacity>
        </SettingSection>

        {/* 계정 섹션 */}
        {user && (
          <SettingSection title="계정">
            <View className="px-4 py-4 border-b border-border">
              <Text className="text-sm font-semibold text-muted mb-2">이름</Text>
              <Text className="text-base text-foreground">{user.name || '미설정'}</Text>
            </View>
            <View className="px-4 py-4 border-b border-border">
              <Text className="text-sm font-semibold text-muted mb-2">이메일</Text>
              <Text className="text-base text-foreground">{user.email || '미설정'}</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} className="px-4 py-4 bg-error bg-opacity-10">
              <Text className="text-base font-semibold text-error text-center">로그아웃</Text>
            </TouchableOpacity>
          </SettingSection>
        )}

        {/* 정보 섹션 */}
        <SettingSection title="정보">
          <View className="px-4 py-4 border-b border-border flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="rounded-full p-2 bg-primary bg-opacity-20">
                <MaterialIcons name="info" size={18} color="#0a7ea4" />
              </View>
              <Text className="text-base font-semibold text-foreground">앱 버전</Text>
            </View>
            <Text className="text-base font-semibold text-muted">1.0.0</Text>
          </View>

          <TouchableOpacity className="px-4 py-4 flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="rounded-full p-2 bg-primary bg-opacity-20">
                <MaterialIcons name="feedback" size={18} color="#0a7ea4" />
              </View>
              <Text className="text-base font-semibold text-foreground">피드백 보내기</Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color="#687076" />
          </TouchableOpacity>
        </SettingSection>

        <View className="h-8" />
      </ScrollView>
    </ScreenContainer>
  );
}
