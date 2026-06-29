import { ScrollView, Text, TouchableOpacity, View, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { getWorkoutById, WORKOUTS } from '@/lib/workout-data';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { useState } from 'react';

export default function WorkoutSetupScreen() {
  const router = useRouter();
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const { settings } = useWorkoutStorage();

  const workout = workoutId ? getWorkoutById(workoutId) : null;

  const [sets, setSets] = useState(settings.defaultSets.toString());
  const [reps, setReps] = useState(settings.defaultReps.toString());
  const [restTime, setRestTime] = useState(settings.defaultRestTime.toString());

  if (!workout) {
    return (
      <ScreenContainer>
        <Text className="text-foreground">운동을 찾을 수 없습니다.</Text>
      </ScreenContainer>
    );
  }

  const handleStartWorkout = () => {
    const setsNum = Math.max(1, Math.min(10, parseInt(sets) || 1));
    const repsNum = Math.max(1, Math.min(50, parseInt(reps) || 1));
    const restTimeNum = Math.max(30, Math.min(300, parseInt(restTime) || 60));

    router.push({
      pathname: '/workout-counting',
      params: {
        workoutId,
        sets: setsNum.toString(),
        reps: repsNum.toString(),
        restTime: restTimeNum.toString(),
      },
    });
  };

  const handleNumberChange = (value: string, setter: (v: string) => void, max: number) => {
    const num = parseInt(value) || 0;
    if (num <= max) {
      setter(value);
    }
  };

  const incrementValue = (value: string, setter: (v: string) => void, max: number) => {
    const num = Math.min(max, (parseInt(value) || 0) + 1);
    setter(num.toString());
  };

  const decrementValue = (value: string, setter: (v: string) => void) => {
    const num = Math.max(1, (parseInt(value) || 1) - 1);
    setter(num.toString());
  };

  const InputField = ({
    label,
    value,
    onChangeText,
    onIncrement,
    onDecrement,
    maxValue,
    suffix,
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    onIncrement: () => void;
    onDecrement: () => void;
    maxValue: number;
    suffix?: string;
  }) => (
    <View className="bg-surface rounded-2xl p-6 border border-border">
      <Text className="text-sm font-semibold text-muted mb-4">{label}</Text>
      <View className="flex-row items-center justify-between gap-4">
        <TouchableOpacity
          onPress={onDecrement}
          className="bg-primary rounded-full p-3 active:opacity-80"
        >
          <MaterialIcons name="remove" size={24} color="white" />
        </TouchableOpacity>

        <View className="flex-1 items-center">
          <TextInput
            value={value}
            onChangeText={onChangeText}
            keyboardType="number-pad"
            maxLength={3}
            className="text-5xl font-bold text-foreground text-center"
            style={{ padding: 0 }}
          />
          {suffix && <Text className="text-sm text-muted mt-1">{suffix}</Text>}
        </View>

        <TouchableOpacity
          onPress={onIncrement}
          className="bg-primary rounded-full p-3 active:opacity-80"
        >
          <MaterialIcons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>
      <Text className="text-xs text-muted text-center mt-3">최대 {maxValue}</Text>
    </View>
  );

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* 헤더 */}
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <MaterialIcons name="arrow-back" size={28} color="#0a7ea4" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-foreground flex-1 text-center">운동 설정</Text>
          <View className="w-10" />
        </View>

        {/* 운동 정보 */}
        <View className="items-center mb-8 gap-4">
          <View
            className="rounded-full p-6"
            style={{ backgroundColor: `${workout.color}20` }}
          >
            <MaterialIcons name={workout.icon as any} size={56} color={workout.color} />
          </View>
          <View className="items-center">
            <Text className="text-3xl font-bold text-foreground">{workout.name}</Text>
            <Text className="text-sm text-muted mt-2">{workout.description}</Text>
          </View>
        </View>

        {/* 설정 필드 */}
        <View className="gap-6 mb-8">
          <InputField
            label="세트 수"
            value={sets}
            onChangeText={(text) => handleNumberChange(text, setSets, 10)}
            onIncrement={() => incrementValue(sets, setSets, 10)}
            onDecrement={() => decrementValue(sets, setSets)}
            maxValue={10}
            suffix="세트"
          />

          <InputField
            label="횟수"
            value={reps}
            onChangeText={(text) => handleNumberChange(text, setReps, 50)}
            onIncrement={() => incrementValue(reps, setReps, 50)}
            onDecrement={() => decrementValue(reps, setReps)}
            maxValue={50}
            suffix="회"
          />

          <InputField
            label="세트 간 휴식 시간"
            value={restTime}
            onChangeText={(text) => handleNumberChange(text, setRestTime, 300)}
            onIncrement={() => incrementValue(restTime, setRestTime, 300)}
            onDecrement={() => decrementValue(restTime, setRestTime)}
            maxValue={300}
            suffix="초"
          />
        </View>

        {/* 운동 시작 버튼 */}
        <TouchableOpacity
          onPress={handleStartWorkout}
          className="bg-primary rounded-2xl py-5 items-center mt-auto mb-4 active:opacity-80"
        >
          <Text className="text-white font-bold text-lg">운동 시작</Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}
