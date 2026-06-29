import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { getWorkoutById, WORKOUTS } from '@/lib/workout-data';
import { useMemo, useState } from 'react';

type Period = 'week' | 'month';

export default function StatisticsScreen() {
  const { records } = useWorkoutStorage();
  const [period, setPeriod] = useState<Period>('week');

  // 기간별 데이터 필터링
  const getDateRange = (p: Period) => {
    const today = new Date();
    const startDate = new Date();

    if (p === 'week') {
      startDate.setDate(today.getDate() - 7);
    } else {
      startDate.setMonth(today.getMonth() - 1);
    }

    return {
      start: startDate.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0],
    };
  };

  const dateRange = getDateRange(period);
  const periodRecords = useMemo(() => {
    return records.filter((r) => r.date >= dateRange.start && r.date <= dateRange.end);
  }, [records, period]);

  // 통계 계산
  const stats = useMemo(() => {
    const totalSets = periodRecords.reduce((sum, r) => sum + r.sets, 0);
    const totalReps = periodRecords.reduce((sum, r) => sum + r.reps, 0);
    const totalDuration = periodRecords.reduce((sum, r) => sum + r.duration, 0);
    const avgDuration = periodRecords.length > 0 ? Math.floor(totalDuration / periodRecords.length) : 0;

    // 운동별 통계
    const workoutStats: { [key: string]: number } = {};
    periodRecords.forEach((r) => {
      workoutStats[r.workoutId] = (workoutStats[r.workoutId] || 0) + 1;
    });

    const topWorkout = Object.entries(workoutStats).sort((a, b) => b[1] - a[1])[0];
    const topWorkoutName = topWorkout ? getWorkoutById(topWorkout[0])?.name : '없음';

    return {
      totalSets,
      totalReps,
      totalDuration,
      avgDuration,
      workoutCount: periodRecords.length,
      topWorkout: topWorkoutName,
      workoutStats,
    };
  }, [periodRecords]);

  // 일별 운동 횟수
  const dailyStats = useMemo(() => {
    const daily: { [key: string]: number } = {};
    periodRecords.forEach((r) => {
      daily[r.date] = (daily[r.date] || 0) + 1;
    });
    return daily;
  }, [periodRecords]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}시간 ${minutes}분`;
    }
    return `${minutes}분`;
  };

  const StatCard = ({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) => (
    <View className="bg-surface rounded-2xl p-5 flex-1 border border-border">
      <View className="flex-row items-center gap-2 mb-3">
        <View className="rounded-full p-2" style={{ backgroundColor: `${color}20` }}>
          <MaterialIcons name={icon as any} size={18} color={color} />
        </View>
        <Text className="text-xs text-muted font-semibold">{label}</Text>
      </View>
      <Text className="text-2xl font-bold text-foreground">{value}</Text>
    </View>
  );

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* 헤더 */}
        <Text className="text-3xl font-bold text-foreground mb-6">통계</Text>

        {/* 기간 선택 */}
        <View className="flex-row gap-3 mb-6">
          <TouchableOpacity
            onPress={() => setPeriod('week')}
            className={`flex-1 py-3 rounded-2xl ${
              period === 'week' ? 'bg-primary' : 'bg-surface border border-border'
            }`}
          >
            <Text
              className={`text-center font-bold ${
                period === 'week' ? 'text-white' : 'text-foreground'
              }`}
            >
              주간
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setPeriod('month')}
            className={`flex-1 py-3 rounded-2xl ${
              period === 'month' ? 'bg-primary' : 'bg-surface border border-border'
            }`}
          >
            <Text
              className={`text-center font-bold ${
                period === 'month' ? 'text-white' : 'text-foreground'
              }`}
            >
              월간
            </Text>
          </TouchableOpacity>
        </View>

        {/* 통계 카드 */}
        <View className="gap-3 mb-6">
          <View className="flex-row gap-3">
            <StatCard icon="fitness-center" label="총 세트" value={stats.totalSets.toString()} color="#0a7ea4" />
            <StatCard icon="repeat" label="총 횟수" value={stats.totalReps.toString()} color="#22C55E" />
          </View>
          <View className="flex-row gap-3">
            <StatCard icon="schedule" label="총 시간" value={formatDuration(stats.totalDuration)} color="#F59E0B" />
            <StatCard icon="trending-up" label="평균 시간" value={formatDuration(stats.avgDuration)} color="#8B5CF6" />
          </View>
        </View>

        {/* 운동 요약 */}
        <View className="bg-surface rounded-2xl p-5 border border-border mb-6">
          <View className="flex-row items-center gap-2 mb-4">
            <View className="rounded-full p-2 bg-primary bg-opacity-20">
              <MaterialIcons name="bar-chart" size={18} color="#0a7ea4" />
            </View>
            <Text className="text-sm font-bold text-muted">운동 요약</Text>
          </View>
          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-muted">총 운동 횟수</Text>
              <Text className="text-lg font-bold text-primary">{stats.workoutCount}</Text>
            </View>
            <View className="h-px bg-border" />
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-muted">가장 많이 한 운동</Text>
              <Text className="text-lg font-bold text-primary">{stats.topWorkout}</Text>
            </View>
          </View>
        </View>

        {/* 일별 운동 */}
        {Object.keys(dailyStats).length > 0 && (
          <View className="bg-surface rounded-2xl p-5 border border-border">
            <View className="flex-row items-center gap-2 mb-4">
              <View className="rounded-full p-2 bg-primary bg-opacity-20">
                <MaterialIcons name="calendar-today" size={18} color="#0a7ea4" />
              </View>
              <Text className="text-sm font-bold text-muted">일별 운동</Text>
            </View>
            <View className="gap-3">
              {Object.entries(dailyStats)
                .sort((a, b) => b[0].localeCompare(a[0]))
                .slice(0, 7)
                .map(([date, count]) => (
                  <View key={date} className="flex-row justify-between items-center">
                    <Text className="text-sm text-foreground font-medium">
                      {new Date(date + 'T00:00:00').toLocaleDateString('ko-KR', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                    <View className="flex-row items-center gap-2">
                      {Array(Math.min(count, 5))
                        .fill(0)
                        .map((_, i) => (
                          <View key={i} className="w-2 h-2 bg-primary rounded-full" />
                        ))}
                      <Text className="text-sm font-semibold text-foreground ml-2 w-6 text-right">{count}</Text>
                    </View>
                  </View>
                ))}
            </View>
          </View>
        )}

        {/* 빈 상태 */}
        {periodRecords.length === 0 && (
          <View className="flex-1 justify-center items-center">
            <View className="bg-surface rounded-full p-6 mb-4">
              <MaterialIcons name="show-chart" size={48} color="#687076" />
            </View>
            <Text className="text-base font-semibold text-foreground">아직 기록이 없습니다.</Text>
            <Text className="text-sm text-muted text-center mt-2">
              운동을 시작하면 통계가 표시됩니다.
            </Text>
          </View>
        )}

        <View className="h-8" />
      </ScrollView>
    </ScreenContainer>
  );
}
