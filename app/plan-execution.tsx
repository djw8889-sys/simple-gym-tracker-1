import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { WORKOUTS, WorkoutPlan, InterleaveMode } from '@/lib/workout-data';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { useEffect, useState, useMemo } from 'react';
import { useKeepAwake } from 'expo-keep-awake';
import { Text, TouchableOpacity, View, Alert, ActivityIndicator } from 'react-native';
import { useColors } from '@/hooks/use-colors';

export default function PlanExecutionScreen() {
  const router = useRouter();
  const colors = useColors();
  const { planId, nextIndex } = useLocalSearchParams<{ planId: string; nextIndex?: string }>();
  const { plans, saveRecord, deletePlan } = useWorkoutStorage();
  
  useKeepAwake();

  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [currentIndex, setCurrentIndex] = useState(nextIndex ? parseInt(nextIndex) : 0);
  const [isLoading, setIsLoading] = useState(true);

  // 인터리브 모드에서 실행 순서 계산
  const executionSequence = useMemo(() => {
    if (!plan) return [];
    
    const mode = plan.mode || 'sequential';
    
    if (mode === 'sequential') {
      // 순차 실행: 각 운동별로 모든 세트 완료
      // 각 운동의 모든 세트를 실행하는 단일 스테단으로
      return plan.items.map((item, idx) => ({
        item,
        itemIndex: idx,
        setNumber: 1, // 순차 모드에서는 단일 스테단으로 모든 세트를 실행
        totalSets: item.sets, // 단, 총 세트 수는 전달
      }));
    } else {
      // 인터리브 실행: 세트별로 교대로 진행
      const sequence: Array<{ item: any; itemIndex: number; setNumber: number }> = [];
      const maxSets = Math.max(...plan.items.map(item => item.sets));
      
      for (let set = 1; set <= maxSets; set++) {
        for (let idx = 0; idx < plan.items.length; idx++) {
          if (set <= plan.items[idx].sets) {
            sequence.push({ item: plan.items[idx], itemIndex: idx, setNumber: set });
          }
        }
      }
      
      return sequence;
    }
  }, [plan]);

  useEffect(() => {
    console.log('PlanExecutionScreen - planId:', planId);
    console.log('PlanExecutionScreen - plans:', plans);
    
    if (planId && plans.length > 0) {
      const foundPlan = plans.find((p) => p.id === planId);
      console.log('PlanExecutionScreen - foundPlan:', foundPlan);
      setPlan(foundPlan || null);
    }
    setIsLoading(false);
  }, [planId, plans]);

  // currentIndex가 변경되면 완료 체크
  useEffect(() => {
    if (plan && executionSequence.length > 0 && currentIndex >= executionSequence.length) {
      console.log('Plan completed! currentIndex:', currentIndex, 'sequenceLength:', executionSequence.length);
      handleCompletePlan();
    }
  }, [currentIndex, executionSequence, plan]);

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color="#0a7ea4" />
      </ScreenContainer>
    );
  }

  if (!plan) {
    return (
      <ScreenContainer className="items-center justify-center gap-4">
        <MaterialIcons name="error-outline" size={48} color="#EF4444" />
        <Text className="text-lg font-semibold text-foreground">플랜을 찾을 수 없습니다</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            backgroundColor: colors.primary,
            borderRadius: 8,
            paddingHorizontal: 24,
            paddingVertical: 12,
            marginTop: 16,
          }}
        >
          <Text className="text-white font-semibold">돌아가기</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  const currentSequence = executionSequence[currentIndex];
  const currentItem = currentSequence?.item;
  const currentWorkout = WORKOUTS.find((w) => w.id === currentItem?.workoutId);
  
  // 스케듈 모드에 따른 세트 정보 결정
  const mode = plan?.mode || 'sequential';
  const displaySetNumber = mode === 'sequential' ? currentSequence?.setNumber || 1 : currentSequence?.setNumber || 1;
  const displayTotalSets = mode === 'sequential' ? currentItem?.sets || 1 : currentItem?.sets || 1;

  const handleStartWorkout = () => {
    console.log('handleStartWorkout - currentWorkout:', currentWorkout);
    if (!currentWorkout) {
      Alert.alert('오류', '운동을 찾을 수 없슥니다.');
      return;
    }

    // 스케듈 모드에 따른 세트 수 결정
    const mode = plan.mode || 'sequential';
    const setsToRun = mode === 'sequential' ? currentItem.sets : 1;

    router.push({
      pathname: '/workout-counting',
      params: {
        workoutId: currentWorkout.id,
        sets: setsToRun.toString(),
        reps: currentItem.reps.toString(),
        restTime: currentItem.restTime.toString(),
        planId: plan.id,
        itemIndex: currentIndex.toString(),
        setNumber: currentSequence.setNumber.toString(),
      },
    });
  };

  const handleSkipWorkout = () => {
    setCurrentIndex(currentIndex + 1);
  };

  const handleCompletePlan = async () => {
    try {
      // 모든 운동 기록 저장
      for (const item of plan.items) {
        await saveRecord({
          id: `record-${Date.now()}-${Math.random()}`,
          workoutId: item.workoutId,
          sets: item.sets,
          reps: item.reps,
          date: new Date().toISOString().split('T')[0],
          duration: item.restTime * item.sets,
          setDetails: Array.from({ length: item.sets }, (_, i) => ({
            setNumber: i + 1,
            reps: item.reps,
            duration: item.restTime,
          })),
        });
      }

      // 플랜 삭제
      await deletePlan(plan.id);

      Alert.alert('완료', '오늘의 운동 플랜을 완료했습니다!', [
        { text: '확인', onPress: () => router.push('/(tabs)') },
      ]);
    } catch (error) {
      console.error('Error completing plan:', error);
      Alert.alert('오류', '플랜 완료 처리 중 오류가 발생했습니다.');
    }
  };

  const handleCancelPlan = () => {
    Alert.alert('취소', '플랜 실행을 취소하시겠습니까?', [
      { text: '계속', onPress: () => {} },
      { 
        text: '취소', 
        onPress: async () => {
          await deletePlan(plan.id);
          router.back();
        }, 
        style: 'destructive' 
      },
    ]);
  };

  return (
    <ScreenContainer style={{ justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 24 }}>
      {/* 헤더 */}
      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-sm font-semibold text-muted mb-1">
              {currentIndex + 1} / {executionSequence.length}
            </Text>
            <Text className="text-2xl font-bold text-foreground">{plan.name}</Text>
            {plan.mode === 'interleaved' && (
              <Text className="text-xs text-muted mt-1">교대 실행 모드</Text>
            )}
          </View>
          <TouchableOpacity onPress={handleCancelPlan} className="p-2">
            <MaterialIcons name="close" size={28} color="#0a7ea4" />
          </TouchableOpacity>
        </View>

        {/* 진행 바 */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 999,
            height: 8,
            overflow: 'hidden',
            borderColor: colors.border,
            borderWidth: 1,
            marginTop: 16,
          }}
        >
          <View
            style={{
              backgroundColor: colors.primary,
              height: '100%',
              width: `${((currentIndex + 1) / executionSequence.length) * 100}%`,
            }}
          />
        </View>
      </View>

      {/* 현재 운동 정보 */}
      {currentWorkout && (
        <View style={{ alignItems: 'center', gap: 24 }}>
          {/* 운동 아이콘 */}
          <View
            style={{
              borderRadius: 999,
              padding: 24,
              backgroundColor: currentWorkout.color + '20',
            }}
          >
            <MaterialIcons
              name={currentWorkout.icon as any}
              size={80}
              color={currentWorkout.color}
            />
          </View>

          {/* 운동명 */}
          <View style={{ alignItems: 'center', gap: 8 }}>
            <Text className="text-base font-semibold text-muted">현재 운동</Text>
            <Text className="text-4xl font-bold text-foreground">{currentWorkout.name}</Text>
            {plan.mode === 'interleaved' && (
              <Text className="text-sm text-muted mt-1">
                {currentSequence.setNumber} / {currentItem.sets} 세트
              </Text>
            )}
          </View>

          {/* 운동 정보 카드 */}
          <View
            style={{
              width: '100%',
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 16,
              paddingHorizontal: 24,
              paddingVertical: 24,
              gap: 16,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              <View style={{ alignItems: 'center' }}>
                <Text className="text-sm text-muted mb-1">세트</Text>
                <Text style={{ fontSize: 32, fontWeight: 'bold', color: colors.primary }}>
                  {currentItem.sets}
                </Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text className="text-sm text-muted mb-1">횟수</Text>
                <Text style={{ fontSize: 32, fontWeight: 'bold', color: colors.primary }}>
                  {currentItem.reps}
                </Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text className="text-sm text-muted mb-1">휴식(초)</Text>
                <Text style={{ fontSize: 32, fontWeight: 'bold', color: colors.primary }}>
                  {currentItem.restTime}
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* 버튼 */}
      <View className="gap-3">
        <TouchableOpacity
          onPress={handleStartWorkout}
          style={{
            backgroundColor: colors.primary,
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: 'center',
          }}
        >
          <Text className="text-white font-bold text-lg">운동 시작</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSkipWorkout}
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: 'center',
          }}
        >
          <Text className="text-foreground font-bold text-lg">건너뛰기</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
