import { Alert, Modal, Pressable, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { WORKOUTS } from '@/lib/workout-data';
import { ScreenContainer } from '@/components/screen-container';
import { WorkoutCard } from '@/components/workout-card';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { useColors } from '@/hooks/use-colors';
import { useMemo, useState } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { records, getTodayPlan, subscription, addCustomWorkout, customWorkouts } = useWorkoutStorage();
  const todayPlan = getTodayPlan();
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showAddWorkoutModal, setShowAddWorkoutModal] = useState(false);
  const [showPWATip, setShowPWATip] = useState(true);
  const [newWorkoutName, setNewWorkoutName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#FF6B6B');
  const [selectedIcon, setSelectedIcon] = useState('fitness-center');

  // 각 운동별 최근 기록 찾기
  const lastRecordsByWorkout = useMemo(() => {
    const map = new Map();
    records.forEach((record) => {
      if (!map.has(record.workoutId)) {
        map.set(record.workoutId, record);
      }
    });
    return map;
  }, [records]);

  const handleStartWorkout = () => {
    if (todayPlan) {
      router.push('/plan-execution');
    } else {
      router.push('/create-plan');
    }
  };

  const handleAddWorkout = () => {
    if (!subscription.isPremium) {
      setShowPremiumModal(true);
    } else {
      setShowAddWorkoutModal(true);
    }
  };

  const handleSaveCustomWorkout = async () => {
    if (!newWorkoutName.trim()) {
      Alert.alert('알림', '운동 이름을 입력하세요.');
      return;
    }

    const success = await addCustomWorkout({
      name: newWorkoutName,
      color: selectedColor,
      icon: selectedIcon,
    });

    if (success) {
      setNewWorkoutName('');
      setSelectedColor('#FF6B6B');
      setSelectedIcon('fitness-center');
      setShowAddWorkoutModal(false);
      Alert.alert('성공', '운동이 추가되었습니다.');
    } else {
      Alert.alert('오류', '운동 추가에 실패했습니다.');
    }
  };

  // 모든 운동 (기본 + 커스텀)
  const allWorkouts = useMemo(() => {
    return [...WORKOUTS, ...customWorkouts];
  }, [customWorkouts]);

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* 헤더 */}
        <View
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 24,
            paddingTop: 24,
            paddingBottom: 32,
          }}
        >
          <Text className="text-4xl font-bold text-white mb-2">Simple Gym Tracker</Text>
          <Text className="text-base text-white opacity-90">자동 음성 카운팅으로 운동에만 집중하세요</Text>
        </View>

        {/* PWA 안내 툴팁 */}
        {showPWATip && (
          <View
            style={{
              backgroundColor: '#E0F2FE',
              borderLeftColor: colors.primary,
              borderLeftWidth: 4,
              marginHorizontal: 24,
              marginTop: 16,
              marginBottom: 8,
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 12,
              gap: 8,
            }}
          >
            <View className="flex-row items-start justify-between gap-2">
              <View className="flex-row items-start gap-2 flex-1">
                <Text style={{ fontSize: 16, marginTop: 2 }}>💡</Text>
                <View className="flex-1">
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.foreground, marginBottom: 4 }}>
                    PWA 설치 가능
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.muted, lineHeight: 18 }}>
                    브라우저 메뉴에서 "홈 화면에 추가"를 누르시면 진짜 앱처럼 편리하게 쓸 수 있습니다!
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setShowPWATip(false)} style={{ padding: 4 }}>
                <MaterialIcons name="close" size={16} color={colors.muted} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* 오늘의 플랜 섹션 */}
        <View className="px-6 py-6 gap-4">
          {todayPlan ? (
            <>
              <View>
                <Text className="text-lg font-bold text-foreground mb-3">오늘의 운동 플랜</Text>
                <TouchableOpacity
                  onPress={handleStartWorkout}
                  style={{
                    backgroundColor: colors.primary,
                    borderRadius: 12,
                    paddingVertical: 16,
                    paddingHorizontal: 16,
                    alignItems: 'center',
                  }}
                >
                  <Text className="text-base font-bold text-white">운동 시작</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/create-plan')}
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  alignItems: 'center',
                }}
              >
                <Text className="text-base font-bold text-foreground">다시 운동하기</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={handleStartWorkout}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 12,
                paddingVertical: 16,
                paddingHorizontal: 16,
                alignItems: 'center',
              }}
            >
              <Text className="text-base font-bold text-white">운동 플랜 만들기</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 운동 목록 */}
        <View className="px-6 pb-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-foreground">운동 목록</Text>
            <TouchableOpacity onPress={handleAddWorkout}>
              <View
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 20,
                  width: 40,
                  height: 40,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <MaterialIcons name="add" size={24} color="white" />
              </View>
            </TouchableOpacity>
          </View>

          <View className="gap-3">
            {allWorkouts.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                lastRecord={lastRecordsByWorkout.get(workout.id)}
                onPress={() => router.push(`/workout-counting?workoutId=${workout.id}`)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* 프리미엄 결제 모달 */}
      <Modal
        visible={showPremiumModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPremiumModal(false)}
      >
        <Pressable
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            paddingHorizontal: 24,
          }}
          onPress={() => setShowPremiumModal(false)}
        >
          <Pressable
            style={{
              backgroundColor: colors.background,
              borderRadius: 20,
              paddingHorizontal: 24,
              paddingVertical: 32,
              width: '100%',
              gap: 16,
            }}
            onPress={(e) => e.stopPropagation()}
          >
            <View className="items-center mb-4">
              <MaterialIcons name="lock" size={48} color={colors.primary} />
            </View>

            <Text className="text-2xl font-bold text-foreground text-center">프리미엄 기능</Text>
            <Text className="text-base text-muted text-center mt-2">
              4,900원으로 모든 운동을 카운팅하세요
            </Text>
            <Text className="text-sm text-muted text-center mt-4">
              프리미엄 플랜으로 업그레이드하면 커스텀 운동 추가, 광고 제거 등의 기능을 사용할 수 있습니다.
            </Text>

            <View className="flex-row gap-2 mt-6">
              <TouchableOpacity
                onPress={() => setShowPremiumModal(false)}
                style={{
                  flex: 1,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text className="text-base font-bold text-foreground">취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setShowPremiumModal(false);
                  router.push('/payment');
                }}
                style={{
                  flex: 1,
                  backgroundColor: colors.primary,
                  borderRadius: 12,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text className="text-base font-bold text-white">결제하기</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* 운동 추가 모달 (프리미엄 사용자용) */}
      <Modal
        visible={showAddWorkoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddWorkoutModal(false)}
      >
        <Pressable
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            paddingHorizontal: 24,
          }}
          onPress={() => setShowAddWorkoutModal(false)}
        >
          <Pressable
            style={{
              backgroundColor: colors.background,
              borderRadius: 20,
              paddingHorizontal: 24,
              paddingVertical: 24,
              width: '100%',
              gap: 16,
            }}
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="text-xl font-bold text-foreground">운동 추가</Text>

            <TextInput
              placeholder="운동 이름을 입력하세요"
              value={newWorkoutName}
              onChangeText={setNewWorkoutName}
              placeholderTextColor={colors.muted}
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                color: colors.foreground,
                fontSize: 16,
                fontWeight: '600',
              }}
            />

            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setShowAddWorkoutModal(false)}
                style={{
                  flex: 1,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 8,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text className="text-base font-bold text-foreground">취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSaveCustomWorkout}
                style={{
                  flex: 1,
                  backgroundColor: colors.primary,
                  borderRadius: 8,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text className="text-base font-bold text-white">추가</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}
