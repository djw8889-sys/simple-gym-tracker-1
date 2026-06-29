import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { getWorkoutById } from '@/lib/workout-data';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { speak, stopSpeech, announceSetComplete, announceWorkoutComplete } from '@/lib/speech-utils';
import { getCountingInterval, generateCountingSequence, getCountingCompleteMessage } from '@/lib/counting-utils';
import { useEffect, useState, useRef } from 'react';
import { useKeepAwake } from 'expo-keep-awake';
import { Text, View, TouchableOpacity, Alert } from 'react-native';

export default function WorkoutCountingScreen() {
  const router = useRouter();
  const { workoutId, sets: setsParam, reps: repsParam, restTime: restTimeParam, planId, itemIndex, setNumber } = useLocalSearchParams<{
    workoutId: string;
    sets: string;
    reps: string;
    restTime: string;
    planId?: string;
    itemIndex?: string;
    setNumber?: string;
  }>();

  useKeepAwake();

  const { settings, saveRecord } = useWorkoutStorage();
  const workout = workoutId ? getWorkoutById(workoutId) : null;

  const totalSets = parseInt(setsParam || '3');
  const totalReps = parseInt(repsParam || '10');
  const restTime = parseInt(restTimeParam || '60');

  const [currentSet, setCurrentSet] = useState(1);
  const [currentRep, setCurrentRep] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [restTimeLeft, setRestTimeLeft] = useState(0); // 초기값은 0, 휴식 시작 시 restTime으로 설정
  const [isCounting, setIsCounting] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepTimeLeft, setPrepTimeLeft] = useState(5);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime] = useState(Date.now());
  
  const countingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  if (!workout) {
    return (
      <ScreenContainer>
        <Text className="text-foreground">운동을 찾을 수 없습니다.</Text>
      </ScreenContainer>
    );
  }

  // 5초 준비 시간
  const startPreparing = async () => {
    if (isPreparing || isCounting) return;

    setIsPreparing(true);
    setPrepTimeLeft(5);

    if (settings.voiceFeedback) {
      await speak('준비하세요', { speed: settings.voiceSpeed });
    }

    prepIntervalRef.current = setInterval(async () => {
      setPrepTimeLeft((prev) => {
        const newTime = prev - 1;
        if (newTime === 0) {
          clearInterval(prepIntervalRef.current!);
          prepIntervalRef.current = null;
          setIsPreparing(false);
          // 준비 완료 후 1.5초 대기 후 카운팅 시작
          setTimeout(() => {
            startCounting();
          }, 1500);
        } else if (newTime > 0 && settings.voiceFeedback) {
          // 5부터 1까지 모든 음성 안내
          speak(newTime.toString(), { speed: settings.voiceSpeed });
        }
        return newTime;
      });
    }, 1000);
  };

  // 자동 카운팅 시작
  const startCounting = async () => {
    if (isCounting) return;

    setIsCounting(true);
    const countingSequence = generateCountingSequence(totalReps);
    const interval = getCountingInterval(settings.countingSpeed);
    let index = 0;

    // 첫 번째 카운트 즉시 실행
    if (settings.voiceFeedback && countingSequence[index]) {
      await speak(countingSequence[index], { speed: settings.voiceSpeed });
    }
    setCurrentRep(1);
    index++;

    // 나머지 카운트 반복
    countingIntervalRef.current = setInterval(async () => {
      if (index >= countingSequence.length) {
        // 카운팅 완료
        clearInterval(countingIntervalRef.current!);
        countingIntervalRef.current = null;
        setIsCounting(false);

        // 세트 완료 음성
        if (settings.voiceFeedback) {
          await announceSetComplete({ speed: settings.voiceSpeed });
        }

        // 마지막 세트 확인
        if (currentSet === totalSets) {
          // 운동 완료
          setTimeout(async () => {
            if (settings.voiceFeedback) {
              await announceWorkoutComplete({ speed: settings.voiceSpeed });
            }

            // 기록 저장
            const duration = Math.floor((Date.now() - startTime) / 1000);
            const record = {
              id: `${workoutId}-${Date.now()}`,
              workoutId,
              date: new Date().toISOString().split('T')[0],
              sets: totalSets,
              reps: totalReps,
              duration,
              setDetails: [],
            };

            await saveRecord(record);
            
            // 플랜 실행 중이면 다음 운동으로, 아니면 완료 화면으로
            if (planId && itemIndex !== undefined) {
              router.push({
                pathname: '/plan-execution',
                params: { planId, nextIndex: (parseInt(itemIndex) + 1).toString() },
              });
            } else {
              router.push('/workout-complete');
            }
          }, 1000);
        } else {
          // 다음 세트 준비 - 휴식 시간
          setCurrentSet(currentSet + 1);
          setCurrentRep(0);
          setIsResting(true);
        }
        return;
      }

      // 다음 카운트
      if (settings.voiceFeedback && countingSequence[index]) {
        await speak(countingSequence[index], { speed: settings.voiceSpeed });
      }
      setCurrentRep(index + 1);
      index++;
    }, interval);
  };

  // 휴식 타이머
  useEffect(() => {
    if (!isResting) return;

    setRestTimeLeft(restTime);

    restIntervalRef.current = setInterval(() => {
      setRestTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(restIntervalRef.current!);
          restIntervalRef.current = null;
          setIsResting(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (restIntervalRef.current) {
        clearInterval(restIntervalRef.current);
      }
    };
  }, [isResting, restTime]);

  // 정리
  useEffect(() => {
    return () => {
      if (countingIntervalRef.current) clearInterval(countingIntervalRef.current);
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
      if (prepIntervalRef.current) clearInterval(prepIntervalRef.current);
      stopSpeech();
    };
  }, []);

  const handleSkipSet = () => {
    if (currentSet === totalSets) {
      Alert.alert('완료', '마지막 세트입니다. 운동을 완료하시겠습니까?', [
        { text: '취소', onPress: () => {} },
        { text: '완료', onPress: async () => {
          const duration = Math.floor((Date.now() - startTime) / 1000);
          const record = {
            id: `${workoutId}-${Date.now()}`,
            workoutId,
            date: new Date().toISOString().split('T')[0],
            sets: totalSets,
            reps: totalReps,
            duration,
            setDetails: [],
          };
          await saveRecord(record);
          
          // 플랜 실행 중이면 다음 운동으로, 아니면 완료 화면으로
          if (planId && itemIndex !== undefined) {
            router.push({
              pathname: '/plan-execution',
              params: { planId, nextIndex: (parseInt(itemIndex) + 1).toString() },
            });
          } else {
            router.push('/workout-complete');
          }
        }},
      ]);
    } else {
      setCurrentSet(currentSet + 1);
      setCurrentRep(0);
      setIsResting(true);
    }
  };

  const handleSkipRest = () => {
    setIsResting(false);
  };

  // 일시정지/재개
  const togglePause = () => {
    if (!isCounting && !isResting) return;
    
    if (!isPaused) {
      // 일시정지 상태로 변경
      setIsPaused(true);
      if (countingIntervalRef.current) clearInterval(countingIntervalRef.current);
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
      if (settings.voiceFeedback) {
        stopSpeech();
      }
    } else {
      // 재개 상태로 변경
      setIsPaused(false);
      if (isCounting) {
        resumeCounting();
      } else if (isResting) {
        resumeResting();
      }
    }
  };

  // 카운팅 재개
  const resumeCounting = async () => {
    const countingSequence = generateCountingSequence(totalReps);
    const interval = getCountingInterval(settings.countingSpeed);
    let index = currentRep;

    countingIntervalRef.current = setInterval(async () => {
      if (isPaused) return;
      if (index >= countingSequence.length) {
        clearInterval(countingIntervalRef.current!);
        countingIntervalRef.current = null;
        setIsCounting(false);

        if (settings.voiceFeedback) {
          await announceSetComplete({ speed: settings.voiceSpeed });
        }

        if (currentSet === totalSets) {
          setTimeout(async () => {
            if (settings.voiceFeedback) {
              await announceWorkoutComplete({ speed: settings.voiceSpeed });
            }
            const duration = Math.floor((Date.now() - startTime) / 1000);
            const record = {
              id: `${workoutId}-${Date.now()}`,
              workoutId,
              date: new Date().toISOString().split('T')[0],
              sets: totalSets,
              reps: totalReps,
              duration,
              setDetails: [],
            };
            await saveRecord(record);

            if (planId && itemIndex !== undefined) {
              const nextIdx = parseInt(itemIndex) + 1;
              router.push({
                pathname: '/plan-execution',
                params: { planId, nextIndex: nextIdx.toString() },
              });
            } else {
              router.push('/workout-complete');
            }
          }, 1000);
        } else {
          setCurrentSet(currentSet + 1);
          setCurrentRep(0);
          setIsResting(true);
          setRestTimeLeft(restTime);
        }
      } else if (countingSequence[index]) {
        if (settings.voiceFeedback) {
          await speak(countingSequence[index], { speed: settings.voiceSpeed });
        }
        setCurrentRep(index + 1);
        index++;
      }
    }, interval);
  };

  // 휴식 재개
  const resumeResting = () => {
    restIntervalRef.current = setInterval(() => {
      if (isPaused) return;
      setRestTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(restIntervalRef.current!);
          restIntervalRef.current = null;
          setIsResting(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <ScreenContainer className="justify-between p-6">
      {/* 헤더 */}
      <View className="gap-2">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1">
            <Text className="text-sm font-semibold text-muted mb-1">
              {planId && setNumber ? `${setNumber}세트` : `${currentSet} / ${totalSets}`}
            </Text>
            <Text className="text-2xl font-bold text-foreground">{workout.name}</Text>
          </View>
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <MaterialIcons name="close" size={28} color="#0a7ea4" />
          </TouchableOpacity>
        </View>

        {/* 진행 바 */}
        <View className="bg-surface rounded-full h-2 overflow-hidden border border-border">
          <View
            className="bg-primary h-full"
            style={{ width: `${((currentSet - 1 + (currentRep / totalReps)) / totalSets) * 100}%` }}
          />
        </View>
      </View>

      {/* 메인 콘텐츠 */}
      {isPreparing ? (
        // 준비 시간
        <View className="items-center justify-center gap-6">
          <View className="rounded-full p-8 bg-primary bg-opacity-10">
            <MaterialIcons name="schedule" size={80} color="#0a7ea4" />
          </View>
          <View className="items-center gap-2">
            <Text className="text-base font-semibold text-muted">준비하세요</Text>
            <Text className="text-7xl font-bold text-primary">{prepTimeLeft}</Text>
          </View>
        </View>
      ) : isResting ? (
        // 휴식 시간
        <View className="items-center justify-center gap-6">
          <View className="rounded-full p-8 bg-warning bg-opacity-10">
            <MaterialIcons name="favorite" size={80} color="#F59E0B" />
          </View>
          <View className="items-center gap-2">
            <Text className="text-base font-semibold text-muted">휴식 중</Text>
            <Text className="text-7xl font-bold text-warning">{restTimeLeft}</Text>
            <Text className="text-sm text-muted mt-2">다음 세트: {currentSet + 1} / {totalSets}</Text>
          </View>
        </View>
      ) : (
        // 카운팅
        <View className="items-center justify-center gap-6">
          <View
            className="rounded-full p-8"
            style={{ backgroundColor: workout.color + '20' }}
          >
            <MaterialIcons
              name={workout.icon as any}
              size={80}
              color={workout.color}
            />
          </View>

          {/* 큰 카운팅 숫자 */}
          <View className="items-center gap-2">
            <Text className="text-base font-semibold text-muted">횟수</Text>
            <Text className="text-9xl font-bold text-primary">{currentRep}</Text>
            <Text className="text-lg text-muted">/ {totalReps}</Text>
          </View>

          {/* 정보 카드 */}
          <View className="w-full bg-surface border border-border rounded-2xl p-6">
            <View className="flex-row justify-around">
              <View className="items-center">
                <Text className="text-sm text-muted mb-1">세트</Text>
                <Text className="text-3xl font-bold text-primary">{currentSet}</Text>
              </View>
              <View className="items-center">
                <Text className="text-sm text-muted mb-1">총 세트</Text>
                <Text className="text-3xl font-bold text-primary">{totalSets}</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* 버튼 */}
      <View className="gap-3">
        {!isPreparing && !isCounting && !isResting && (
          <TouchableOpacity
            onPress={startPreparing}
            className="bg-primary rounded-2xl py-4 items-center active:opacity-80"
          >
            <Text className="text-white font-bold text-lg">운동 시작</Text>
          </TouchableOpacity>
        )}

        {(isCounting || isResting) && (
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={togglePause}
              className="flex-1 bg-warning rounded-2xl py-4 items-center active:opacity-80"
            >
              <Text className="text-white font-bold text-lg">
                {isPaused ? '재개' : '일시정지'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSkipSet}
              className="flex-1 bg-surface border border-border rounded-2xl py-4 items-center active:opacity-80"
            >
              <Text className="text-foreground font-bold text-lg">건너뛰기</Text>
            </TouchableOpacity>
          </View>
        )}

        {isResting && !isPaused && (
          <TouchableOpacity
            onPress={handleSkipRest}
            className="bg-surface border border-border rounded-2xl py-4 items-center active:opacity-80"
          >
            <Text className="text-foreground font-bold text-lg">휴식 건너뛰기</Text>
          </TouchableOpacity>
        )}

        {!isPreparing && !isCounting && !isResting && (
          <TouchableOpacity
            onPress={handleSkipSet}
            className="bg-surface border border-border rounded-2xl py-4 items-center active:opacity-80"
          >
            <Text className="text-foreground font-bold text-lg">세트 건너뛰기</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScreenContainer>
  );
}
