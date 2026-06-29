import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/screen-container';
import { useWorkoutStorage } from '@/hooks/use-workout-storage';
import { getWorkoutById } from '@/lib/workout-data';
import { useMemo, useState } from 'react';

export default function HistoryScreen() {
  const { records, deleteRecord } = useWorkoutStorage();
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    if (!selectedFilter) return records;
    return records.filter((r) => r.workoutId === selectedFilter);
  }, [records, selectedFilter]);

  const groupedByDate = useMemo(() => {
    const grouped: { [key: string]: typeof records } = {};
    filteredRecords.forEach((record) => {
      if (!grouped[record.date]) {
        grouped[record.date] = [];
      }
      grouped[record.date].push(record);
    });
    return Object.entries(grouped).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredRecords]);

  const handleDeleteRecord = async (recordId: string) => {
    await deleteRecord(recordId);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}분 ${secs}초`;
  };

  const renderRecord = ({ item }: { item: (typeof records)[0] }) => {
    const workout = getWorkoutById(item.workoutId);
    if (!workout) return null;

    return (
      <View className="bg-surface rounded-2xl p-4 mb-2 flex-row justify-between items-center border border-border">
        <View className="flex-1 flex-row items-center gap-3">
          <View
            className="rounded-full p-2"
            style={{ backgroundColor: `${workout.color}20` }}
          >
            <MaterialIcons name={workout.icon as any} size={20} color={workout.color} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">{workout.name}</Text>
            <Text className="text-sm text-muted mt-1">
              {item.sets}세트 × {item.reps}회 • {formatDuration(item.duration)}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => handleDeleteRecord(item.id)} className="p-2">
          <MaterialIcons name="delete" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderDateGroup = ({ item }: { item: [string, typeof records] }) => {
    const [date, dateRecords] = item;
    return (
      <View className="mb-6">
        <Text className="text-sm font-bold text-muted mb-3">{formatDate(date)}</Text>
        {dateRecords.map((record) => (
          <View key={record.id}>{renderRecord({ item: record })}</View>
        ))}
      </View>
    );
  };

  return (
    <ScreenContainer className="p-6">
      {/* 헤더 */}
      <Text className="text-3xl font-bold text-foreground mb-6">운동 기록</Text>

      {/* 기록 리스트 */}
      {groupedByDate.length > 0 ? (
        <FlatList
          data={groupedByDate}
          renderItem={renderDateGroup}
          keyExtractor={(item) => item[0]}
          scrollEnabled={false}
          contentContainerStyle={{ flexGrow: 1 }}
        />
      ) : (
        <View className="flex-1 justify-center items-center">
          <View className="bg-surface rounded-full p-6 mb-4">
            <MaterialIcons name="history" size={48} color="#687076" />
          </View>
          <Text className="text-base font-semibold text-foreground">기록이 없습니다.</Text>
          <Text className="text-sm text-muted text-center mt-2">
            운동을 시작하면 기록이 저장됩니다.
          </Text>
        </View>
      )}
    </ScreenContainer>
  );
}
