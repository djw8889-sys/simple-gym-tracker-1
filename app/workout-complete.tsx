import { Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';

export default function WorkoutCompleteScreen() {
  const router = useRouter();

  const handleBackHome = () => {
    router.push('/');
  };

  return (
    <ScreenContainer className="justify-center items-center p-6">
      <View className="items-center gap-8 w-full">
        {/* 축하 아이콘 */}
        <View className="bg-success rounded-full p-8">
          <MaterialIcons name="check" size={80} color="white" />
        </View>

        {/* 텍스트 */}
        <View className="items-center gap-3">
          <Text className="text-4xl font-bold text-foreground">운동 완료!</Text>
          <Text className="text-base text-muted text-center leading-relaxed">
            오늘도 수고하셨습니다.{'\n'}기록이 저장되었습니다.
          </Text>
        </View>

        {/* 버튼 */}
        <View className="gap-3 w-full mt-8">
          <TouchableOpacity
            onPress={handleBackHome}
            className="bg-primary rounded-2xl py-4 items-center active:opacity-80"
          >
            <Text className="text-white font-bold text-lg">홈으로 돌아가기</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/')}
            className="bg-surface border border-border rounded-2xl py-4 items-center active:opacity-80"
          >
            <Text className="text-foreground font-bold text-lg">다른 운동 시작</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  );
}
