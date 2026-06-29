import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";
import { startOAuthLogin } from "@/constants/oauth";

export default function LoginScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  const colors = useColors();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, user]);

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await startOAuthLogin();
    } catch (error) {
      console.error("Login failed:", error);
      alert("로그인 실패. 다시 시도해주세요.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSkip = () => {
    // 로그인 없이 로컬 모드로 진행
    router.replace("/(tabs)");
  };

  if (loading) {
    return (
      <ScreenContainer className="flex items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-6 py-12 gap-8">
          {/* 로고 섹션 */}
          <View className="items-center gap-4 pt-8">
            <View className="w-20 h-20 rounded-full bg-primary/20 items-center justify-center">
              <Text className="text-5xl">💪</Text>
            </View>
            <Text className="text-3xl font-bold text-foreground text-center">
              Simple Gym Tracker
            </Text>
            <Text className="text-sm text-muted text-center">
              자동 음성 카운팅으로 운동에만 집중하세요
            </Text>
          </View>

          {/* 기능 소개 */}
          <View className="gap-3">
            <View className="bg-surface rounded-xl p-4 flex-row gap-3">
              <Text className="text-2xl">🎯</Text>
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">자동 음성 카운팅</Text>
                <Text className="text-xs text-muted mt-1">버튼 없이 음성만으로 자동 카운팅</Text>
              </View>
            </View>

            <View className="bg-surface rounded-xl p-4 flex-row gap-3">
              <Text className="text-2xl">📊</Text>
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">운동 통계</Text>
                <Text className="text-xs text-muted mt-1">주간/월간 기록을 그래프로 확인</Text>
              </View>
            </View>

            <View className="bg-surface rounded-xl p-4 flex-row gap-3">
              <Text className="text-2xl">☁️</Text>
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">클라우드 저장</Text>
                <Text className="text-xs text-muted mt-1">모든 기기에서 동기화</Text>
              </View>
            </View>

            <View className="bg-surface rounded-xl p-4 flex-row gap-3">
              <Text className="text-2xl">🎁</Text>
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">평생이용권</Text>
                <Text className="text-xs text-muted mt-1">4,900원으로 평생 사용 가능</Text>
              </View>
            </View>
          </View>

          {/* 로그인 버튼 */}
          <View className="gap-3 pt-4">
            <Pressable
              onPress={handleLogin}
              disabled={isLoggingIn}
              style={({ pressed }) => ({
                backgroundColor: colors.primary,
                opacity: pressed ? 0.9 : 1,
                width: '100%',
                paddingVertical: 16,
                borderRadius: 8,
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              {isLoggingIn ? (
                <ActivityIndicator color={colors.background} />
              ) : (
                <Text className="text-base font-bold text-background">
                  로그인 / 회원가입
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={handleSkip}
              style={({ pressed }) => ({
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.7 : 1,
                width: '100%',
                paddingVertical: 16,
                borderRadius: 8,
                alignItems: 'center',
                justifyContent: 'center',
              })}
            >
              <Text className="text-base font-semibold text-foreground">
                스킵 (로컬 모드)
              </Text>
            </Pressable>

            <Text className="text-xs text-muted text-center leading-relaxed">
              로그인하면 서비스 약관과 개인정보 처리방침에 동의합니다
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
