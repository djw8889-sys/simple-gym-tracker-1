import { Text, TouchableOpacity, View, Alert, TextInput, ScrollView, Modal, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { WORKOUTS, InterleaveMode } from '@/lib/workout-data';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { useState, useMemo } from 'react';
import { useColors } from '@/hooks/use-colors';

interface PlanItem {
  workoutId: string;
  sets: number;
  reps: number;
  restTime: number;
}

export default function CreatePlanScreen() {
  const router = useRouter();
  const colors = useColors();
  const { savePlan, settings } = useWorkoutStorage();
  const [planItems, setPlanItems] = useState<PlanItem[]>([]);
  const [planName, setPlanName] = useState('오늘의 운동');
  const [mode, setMode] = useState<InterleaveMode>('sequential');
  const [showModeModal, setShowModeModal] = useState(false);

  const handleAddWorkout = (workoutId: string) => {
    const exists = planItems.find((item) => item.workoutId === workoutId);
    if (exists) {
      Alert.alert('알림', '이미 추가된 운동입니다.');
      return;
    }

    setPlanItems([
      ...planItems,
      {
        workoutId,
        sets: settings.defaultSets,
        reps: settings.defaultReps,
        restTime: settings.defaultRestTime,
      },
    ]);
  };

  const handleRemoveWorkout = (index: number) => {
    setPlanItems(planItems.filter((_, i) => i !== index));
  };

  const handleUpdateItem = (index: number, field: string, value: number) => {
    const updated = [...planItems];
    updated[index] = { ...updated[index], [field]: value };
    setPlanItems(updated);
  };

  const handleSavePlan = async () => {
    if (planItems.length === 0) {
      Alert.alert('알림', '최소 1개 이상의 운동을 추가해주세요.');
      return;
    }

    if (!planName.trim()) {
      Alert.alert('알림', '플랜 이름을 입력해주세요.');
      return;
    }

    const plan = {
      id: `plan-${Date.now()}`,
      name: planName,
      items: planItems,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      mode: mode,
    };

    try {
      const success = await savePlan(plan);
      if (success) {
        // 플랜 저장 후 바로 실행 화면으로 이동
        router.push({
          pathname: '/plan-execution',
          params: { planId: plan.id },
        });
      } else {
        Alert.alert('오류', '플랜 저장에 실패했습니다.');
      }
    } catch (error) {
      Alert.alert('오류', '플랜 저장 중 오류가 발생했습니다.');
    }
  };

  const getWorkoutName = (workoutId: string) => {
    return WORKOUTS.find((w) => w.id === workoutId)?.name || workoutId;
  };

  const getWorkoutIcon = (workoutId: string) => {
    return WORKOUTS.find((w) => w.id === workoutId)?.icon || 'fitness-center';
  };

  const getWorkoutColor = (workoutId: string) => {
    return WORKOUTS.find((w) => w.id === workoutId)?.color || '#0a7ea4';
  };

  // 모든 운동 (기본만)
  const allWorkouts = useMemo(() => {
    return WORKOUTS;
  }, []);

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 pt-6 pb-8">
          {/* 헤더 */}
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground">운동 플랜</Text>
              <Text className="text-sm text-muted mt-1">오늘의 운동을 계획하세요</Text>
            </View>
            <TouchableOpacity onPress={() => router.back()} className="p-2">
              <MaterialIcons name="close" size={28} color="#0a7ea4" />
            </TouchableOpacity>
          </View>

          {/* 플랜 이름 입력 */}
          <View className="mb-6">
            <Text className="text-sm font-semibold text-muted mb-2">플랜 이름</Text>
            <TextInput
              value={planName}
              onChangeText={setPlanName}
              placeholder="예: 오늘의 운동"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground font-semibold"
              placeholderTextColor="#9BA1A6"
            />
          </View>

          {/* 실행 모드 선택 */}
          <View className="mb-6">
            <Text className="text-sm font-semibold text-muted mb-2">실행 방식</Text>
            <TouchableOpacity
              onPress={() => setShowModeModal(true)}
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 8,
                paddingHorizontal: 16,
                paddingVertical: 12,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View>
                <Text className="text-base font-semibold text-foreground">
                  {mode === 'sequential' ? '순차 실행' : '교대 실행'}
                </Text>
                <Text className="text-xs text-muted mt-1">
                  {mode === 'sequential'
                    ? '각 운동을 모두 완료한 후 다음 운동 진행'
                    : '운동들을 세트별로 교대로 진행'}
                </Text>
              </View>
              <MaterialIcons name="expand-more" size={24} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          {/* 모드 선택 모달 */}
          <Modal visible={showModeModal} transparent animationType="fade">
            <Pressable
              style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
              onPress={() => setShowModeModal(false)}
            >
              <View
                style={{
                  flex: 1,
                  justifyContent: 'flex-end',
                }}
              >
                <Pressable
                  style={{
                    backgroundColor: colors.background,
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                    paddingHorizontal: 24,
                    paddingVertical: 24,
                  }}
                  onPress={(e) => e.stopPropagation()}
                >
                  <Text className="text-lg font-bold text-foreground mb-4">실행 방식 선택</Text>

                  {/* 순차 실행 */}
                  <TouchableOpacity
                    onPress={() => {
                      setMode('sequential');
                      setShowModeModal(false);
                    }}
                    style={{
                      backgroundColor: mode === 'sequential' ? colors.primary + '20' : colors.surface,
                      borderColor: mode === 'sequential' ? colors.primary : colors.border,
                      borderWidth: 2,
                      borderRadius: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 16,
                      marginBottom: 12,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <MaterialIcons
                      name={mode === 'sequential' ? 'radio-button-checked' : 'radio-button-unchecked'}
                      size={24}
                      color={mode === 'sequential' ? colors.primary : colors.muted}
                    />
                    <View className="flex-1">
                      <Text className="text-base font-bold text-foreground">순차 실행</Text>
                      <Text className="text-sm text-muted mt-1">
                        팔굽혀펴기 3세트 → 스쿼트 3세트
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {/* 교대 실행 */}
                  <TouchableOpacity
                    onPress={() => {
                      setMode('interleaved');
                      setShowModeModal(false);
                    }}
                    style={{
                      backgroundColor: mode === 'interleaved' ? colors.primary + '20' : colors.surface,
                      borderColor: mode === 'interleaved' ? colors.primary : colors.border,
                      borderWidth: 2,
                      borderRadius: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 16,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <MaterialIcons
                      name={mode === 'interleaved' ? 'radio-button-checked' : 'radio-button-unchecked'}
                      size={24}
                      color={mode === 'interleaved' ? colors.primary : colors.muted}
                    />
                    <View className="flex-1">
                      <Text className="text-base font-bold text-foreground">교대 실행</Text>
                      <Text className="text-sm text-muted mt-1">
                        팔굽혀펴기 1세트 → 스쿼트 1세트 → 팔굽혀펴기 1세트...
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setShowModeModal(false)}
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderWidth: 1,
                      borderRadius: 12,
                      paddingVertical: 12,
                      marginTop: 16,
                    }}
                  >
                    <Text className="text-base font-bold text-foreground text-center">닫기</Text>
                  </TouchableOpacity>
                </Pressable>
              </View>
            </Pressable>
          </Modal>

          {/* 현재 플랜 항목 */}
          {planItems.length > 0 && (
            <View className="mb-6">
              <Text className="text-sm font-bold text-muted mb-3">추가된 운동 ({planItems.length})</Text>
              <View className="gap-3">
                {planItems.map((item, index) => (
                  <View
                    key={index}
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderWidth: 1,
                      borderRadius: 8,
                      padding: 16,
                    }}
                  >
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-row items-center gap-2 flex-1">
                        {/* 순서 변경 버튼 */}
                        <View className="flex-col gap-1">
                          <TouchableOpacity
                            onPress={() => {
                              if (index > 0) {
                                const newItems = [...planItems];
                                [newItems[index], newItems[index - 1]] = [newItems[index - 1], newItems[index]];
                                setPlanItems(newItems);
                              }
                            }}
                            style={{ padding: 4 }}
                          >
                            <MaterialIcons name="arrow-upward" size={16} color={index > 0 ? colors.primary : colors.muted} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => {
                              if (index < planItems.length - 1) {
                                const newItems = [...planItems];
                                [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
                                setPlanItems(newItems);
                              }
                            }}
                            style={{ padding: 4 }}
                          >
                            <MaterialIcons name="arrow-downward" size={16} color={index < planItems.length - 1 ? colors.primary : colors.muted} />
                          </TouchableOpacity>
                        </View>

                        {/* 순서 번호 */}
                        <View
                          style={{
                            backgroundColor: colors.primary,
                            borderRadius: 20,
                            width: 28,
                            height: 28,
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <Text className="text-white font-bold text-sm">{index + 1}</Text>
                        </View>

                        <View
                          style={{
                            borderRadius: 999,
                            padding: 8,
                            backgroundColor: getWorkoutColor(item.workoutId) + '20',
                          }}
                        >
                          <MaterialIcons
                            name={getWorkoutIcon(item.workoutId) as any}
                            size={18}
                            color={getWorkoutColor(item.workoutId)}
                          />
                        </View>
                        <Text className="text-base font-semibold text-foreground">
                          {getWorkoutName(item.workoutId)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleRemoveWorkout(index)}
                        className="p-2"
                      >
                        <MaterialIcons name="close" size={20} color="#EF4444" />
                      </TouchableOpacity>
                    </View>

                    {/* 세트/횟수/휴식 입력 */}
                    <View className="gap-2">
                      <View className="flex-row gap-2">
                        <View className="flex-1">
                          <Text className="text-xs text-muted mb-1">세트</Text>
                          <TextInput
                            value={item.sets.toString()}
                            onChangeText={(text) => {
                              const cleanText = text.replace(/[^0-9]/g, '');
                              if (cleanText === '') {
                                handleUpdateItem(index, 'sets', 1);
                              } else {
                                const num = parseInt(cleanText);
                                if (num > 0 && num <= 99) {
                                  handleUpdateItem(index, 'sets', num);
                                }
                              }
                            }}
                            selectTextOnFocus={true}
                            keyboardType="number-pad"
                            style={{
                              backgroundColor: colors.background,
                              borderColor: colors.border,
                              borderWidth: 1,
                              borderRadius: 8,
                              paddingHorizontal: 8,
                              paddingVertical: 8,
                              color: colors.foreground,
                              fontWeight: '600',
                              textAlign: 'center',
                            }}
                          />
                        </View>
                        <View className="flex-1">
                          <Text className="text-xs text-muted mb-1">횟수</Text>
                          <TextInput
                            key={`reps-${index}`}
                            value={item.reps.toString()}
                            onChangeText={(text) => {
                              const cleanText = text.replace(/[^0-9]/g, '');
                              if (cleanText === '') {
                                handleUpdateItem(index, 'reps', 1);
                              } else {
                                const num = parseInt(cleanText);
                                if (num > 0 && num <= 99) {
                                  handleUpdateItem(index, 'reps', num);
                                }
                              }
                            }}
                            selectTextOnFocus={true}
                            keyboardType="number-pad"
                            style={{
                              backgroundColor: colors.background,
                              borderColor: colors.border,
                              borderWidth: 1,
                              borderRadius: 8,
                              paddingHorizontal: 8,
                              paddingVertical: 8,
                              color: colors.foreground,
                              fontWeight: '600',
                              textAlign: 'center',
                            }}
                          />
                        </View>
                        <View className="flex-1">
                          <Text className="text-xs text-muted mb-1">휴식(초)</Text>
                          <TextInput
                            value={item.restTime.toString()}
                            onChangeText={(text) => {
                              const cleanText = text.replace(/[^0-9]/g, '');
                              if (cleanText === '') {
                                handleUpdateItem(index, 'restTime', 30);
                              } else {
                                const num = parseInt(cleanText);
                                if (num >= 30 && num <= 999) {
                                  handleUpdateItem(index, 'restTime', num);
                                }
                              }
                            }}
                            selectTextOnFocus={true}
                            keyboardType="number-pad"
                            style={{
                              backgroundColor: colors.background,
                              borderColor: colors.border,
                              borderWidth: 1,
                              borderRadius: 8,
                              paddingHorizontal: 8,
                              paddingVertical: 8,
                              color: colors.foreground,
                              fontWeight: '600',
                              textAlign: 'center',
                            }}
                          />
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 운동 선택 */}
          <View className="mb-6">
            <Text className="text-sm font-bold text-muted mb-3">운동 추가</Text>
            <View className="gap-2">
              {allWorkouts.map((workout) => (
                <TouchableOpacity
                  key={workout.id}
                  onPress={() => handleAddWorkout(workout.id)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                    borderRadius: 8,
                    backgroundColor: planItems.find((item) => item.workoutId === workout.id)
                      ? colors.primary + '10'
                      : colors.surface,
                    borderColor: planItems.find((item) => item.workoutId === workout.id)
                      ? colors.primary
                      : colors.border,
                    borderWidth: 1,
                  }}
                >
                  <View
                    style={{
                      borderRadius: 999,
                      padding: 8,
                      backgroundColor: workout.color + '20',
                    }}
                  >
                    <MaterialIcons
                      name={workout.icon as any}
                      size={20}
                      color={workout.color}
                    />
                  </View>
                  <Text className="flex-1 font-semibold text-foreground">{workout.name}</Text>
                  {planItems.find((item) => item.workoutId === workout.id) && (
                    <MaterialIcons name="check-circle" size={20} color="#22C55E" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 저장 버튼 */}
          <View className="gap-2">
            <TouchableOpacity
              onPress={handleSavePlan}
              style={{
                backgroundColor: colors.primary,
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
              }}
            >
              <Text className="text-white font-bold text-lg">플랜 저장</Text>
            </TouchableOpacity>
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
              <Text className="text-foreground font-bold text-lg">취소</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
