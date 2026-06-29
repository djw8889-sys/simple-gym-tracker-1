import { Pressable, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Workout } from '@/lib/workout-data';
import { cn } from '@/lib/utils';

interface WorkoutCardProps {
  workout: Workout;
  onPress: () => void;
  lastRecord?: {
    date: string;
    sets: number;
    reps: number;
  };
}

export function WorkoutCard({ workout, onPress, lastRecord }: WorkoutCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={{
          borderRadius: 16,
          padding: 20,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: '#E5E7EB',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 16,
          backgroundColor: `${workout.color}10`,
        }}
      >
        {/* 아이콘 */}
        <View
          style={{
            borderRadius: 999,
            padding: 12,
            backgroundColor: `${workout.color}20`,
          }}
        >
          <MaterialIcons name={workout.icon as any} size={28} color={workout.color} />
        </View>

        {/* 텍스트 영역 */}
        <View className="flex-1">
          <Text className="text-base font-bold text-foreground">{workout.name}</Text>
          <Text className="text-xs text-muted mt-1">{workout.description}</Text>

          {/* 최근 기록 */}
          {lastRecord && (
            <View className="mt-2 flex-row items-center gap-2">
              <MaterialIcons name="history" size={12} color="#687076" />
              <Text className="text-xs text-muted">
                {lastRecord.sets}세트 × {lastRecord.reps}회 • {lastRecord.date}
              </Text>
            </View>
          )}
        </View>

        {/* 화살표 */}
        <MaterialIcons name="chevron-right" size={24} color={workout.color} />
      </View>
    </Pressable>
  );
}
