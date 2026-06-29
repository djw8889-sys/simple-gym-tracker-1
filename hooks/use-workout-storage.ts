import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { WorkoutRecord, WorkoutSession, WorkoutPlan, CustomWorkout } from '@/lib/workout-data';
import {
  OBFUSCATED_STORAGE_KEY,
  generatePremiumToken,
  isValidPremiumToken,
  migrateOldSubscriptionFormat,
} from '@/lib/subscription-security';

const STORAGE_KEYS = {
  RECORDS: 'gym_records',
  SETTINGS: 'gym_settings',
  PLANS: 'gym_plans',
  CUSTOM_WORKOUTS: 'gym_custom_workouts',
  SUBSCRIPTION: 'gym_subscription', // 기존 형식 (마이그레이션용)
  SUBSCRIPTION_TOKEN: OBFUSCATED_STORAGE_KEY, // 새로운 난독화 형식
};

export interface WorkoutSettings {
  defaultSets: number;
  defaultReps: number;
  defaultRestTime: number; // in seconds
  voiceFeedback: boolean;
  voiceSpeed: 'slow' | 'normal' | 'fast';
  countingSpeed: 'verySlow' | 'slow' | 'normal' | 'fast' | 'veryFast'; // 자동 카운팅 속도 (5단계)
  darkMode: boolean;
}

const DEFAULT_SETTINGS: WorkoutSettings = {
  defaultSets: 3,
  defaultReps: 10,
  defaultRestTime: 60,
  voiceFeedback: true,
  voiceSpeed: 'normal',
  countingSpeed: 'normal',
  darkMode: false,
};

/**
 * 운동 기록 저장 및 조회 훅
 */
export interface SubscriptionInfo {
  isPremium: boolean;
  purchasedAt?: string;
  paymentKey?: string;
  orderId?: string;
}

const DEFAULT_SUBSCRIPTION: SubscriptionInfo = {
  isPremium: false,
};

export function useWorkoutStorage() {
  const [records, setRecords] = useState<WorkoutRecord[]>([]);
  const [settings, setSettings] = useState<WorkoutSettings>(DEFAULT_SETTINGS);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [customWorkouts, setCustomWorkouts] = useState<CustomWorkout[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionInfo>(DEFAULT_SUBSCRIPTION);
  const [isLoading, setIsLoading] = useState(true);

  // 초기 로드
  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [recordsData, settingsData, plansData, customWorkoutsData, subscriptionData, tokenData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.RECORDS),
        AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
        AsyncStorage.getItem(STORAGE_KEYS.PLANS),
        AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_WORKOUTS),
        AsyncStorage.getItem(STORAGE_KEYS.SUBSCRIPTION),
        AsyncStorage.getItem(STORAGE_KEYS.SUBSCRIPTION_TOKEN),
      ]);

      if (recordsData) {
        setRecords(JSON.parse(recordsData));
      }
      if (settingsData) {
        setSettings(JSON.parse(settingsData));
      }
      if (plansData) {
        setPlans(JSON.parse(plansData));
      }
      if (customWorkoutsData) {
        setCustomWorkouts(JSON.parse(customWorkoutsData));
      }

      // 새로운 토큰 형식 확인
      if (tokenData && isValidPremiumToken(tokenData)) {
        setSubscription({ isPremium: true });
      }
      // 기존 형식 마이그레이션
      else if (subscriptionData) {
        const oldData = JSON.parse(subscriptionData);
        const migratedToken = migrateOldSubscriptionFormat(oldData);
        if (migratedToken) {
          // 기존 데이터가 있으면 새 토큰으로 마이그레이션
          await AsyncStorage.setItem(STORAGE_KEYS.SUBSCRIPTION_TOKEN, migratedToken);
          await AsyncStorage.removeItem(STORAGE_KEYS.SUBSCRIPTION);
          setSubscription({ isPremium: true });
        } else {
          setSubscription(DEFAULT_SUBSCRIPTION);
        }
      } else {
        setSubscription(DEFAULT_SUBSCRIPTION);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      setSubscription(DEFAULT_SUBSCRIPTION);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 운동 기록 저장
  const saveRecord = useCallback(
    async (record: WorkoutRecord) => {
      try {
        const updatedRecords = [record, ...records];
        setRecords(updatedRecords);
        await AsyncStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(updatedRecords));
        return true;
      } catch (error) {
        console.error('Failed to save record:', error);
        return false;
      }
    },
    [records]
  );

  // 운동 기록 삭제
  const deleteRecord = useCallback(
    async (recordId: string) => {
      try {
        const updatedRecords = records.filter((r) => r.id !== recordId);
        setRecords(updatedRecords);
        await AsyncStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(updatedRecords));
        return true;
      } catch (error) {
        console.error('Failed to delete record:', error);
        return false;
      }
    },
    [records]
  );

  // 설정 저장
  const saveSettings = useCallback(async (newSettings: Partial<WorkoutSettings>) => {
    try {
      const updatedSettings = { ...settings, ...newSettings };
      setSettings(updatedSettings);
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
      return true;
    } catch (error) {
      console.error('Failed to save settings:', error);
      return false;
    }
  }, [settings]);

  // 운동 플랜 저장
  const savePlan = useCallback(
    async (plan: WorkoutPlan) => {
      try {
        const updatedPlans = [plan, ...plans.filter((p) => p.id !== plan.id)];
        setPlans(updatedPlans);
        await AsyncStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(updatedPlans));
        return true;
      } catch (error) {
        console.error('Failed to save plan:', error);
        return false;
      }
    },
    [plans]
  );

  // 운동 플랜 삭제
  const deletePlan = useCallback(
    async (planId: string) => {
      try {
        const updatedPlans = plans.filter((p) => p.id !== planId);
        setPlans(updatedPlans);
        await AsyncStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(updatedPlans));
        return true;
      } catch (error) {
        console.error('Failed to delete plan:', error);
        return false;
      }
    },
    [plans]
  );

  // 오늘의 플랜 조회
  const getTodayPlan = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return plans.find((p) => p.date === today && !p.completedAt);
  }, [plans]);

  // 모든 플랜 조회
  const getAllPlans = useCallback(() => {
    return plans;
  }, [plans]);

  // 날짜별 기록 조회
  const getRecordsByDate = useCallback(
    (date: string) => {
      return records.filter((r) => r.date === date);
    },
    [records]
  );

  // 운동별 기록 조회
  const getRecordsByWorkout = useCallback(
    (workoutId: string) => {
      return records.filter((r) => r.workoutId === workoutId);
    },
    [records]
  );

  // 날짜 범위별 기록 조회
  const getRecordsByDateRange = useCallback(
    (startDate: string, endDate: string) => {
      return records.filter((r) => r.date >= startDate && r.date <= endDate);
    },
    [records]
  );

  // 모든 기록 삭제
  const clearAllRecords = useCallback(async () => {
    try {
      setRecords([]);
      await AsyncStorage.removeItem(STORAGE_KEYS.RECORDS);
      return true;
    } catch (error) {
      console.error('Failed to clear records:', error);
      return false;
    }
  }, []);

  // 커스텀 운동 추가
  const addCustomWorkout = useCallback(
    async (workoutData: { name: string; color?: string; icon?: string } | string) => {
      try {
        const data = typeof workoutData === 'string' ? { name: workoutData } : workoutData;
        const customWorkout: CustomWorkout = {
          id: `custom-${Date.now()}`,
          name: data.name,
          icon: data.icon || 'fitness-center',
          color: data.color || '#' + Math.floor(Math.random() * 16777215).toString(16),
          category: 'cardio',
          isCustom: true,
          createdAt: new Date().toISOString(),
        };
        const updatedWorkouts = [customWorkout, ...customWorkouts];
        setCustomWorkouts(updatedWorkouts);
        await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_WORKOUTS, JSON.stringify(updatedWorkouts));
        return true;
      } catch (error) {
        console.error('Failed to add custom workout:', error);
        return false;
      }
    },
    [customWorkouts]
  );

  // 커스텀 운동 삭제
  const deleteCustomWorkout = useCallback(
    async (workoutId: string) => {
      try {
        const updatedWorkouts = customWorkouts.filter((w) => w.id !== workoutId);
        setCustomWorkouts(updatedWorkouts);
        await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_WORKOUTS, JSON.stringify(updatedWorkouts));
        return true;
      } catch (error) {
        console.error('Failed to delete custom workout:', error);
        return false;
      }
    },
    [customWorkouts]
  );

  // 구독 상태 저장 (새로운 토큰 형식)
  const saveSubscription = useCallback(
    async (newSubscription: SubscriptionInfo) => {
      try {
        if (newSubscription.isPremium) {
          // 프리미엄 상태면 난독화된 토큰 생성
          const token = generatePremiumToken();
          await AsyncStorage.setItem(STORAGE_KEYS.SUBSCRIPTION_TOKEN, token);
          // 기존 형식 제거
          await AsyncStorage.removeItem(STORAGE_KEYS.SUBSCRIPTION);
          setSubscription({ isPremium: true });
        } else {
          // 프리미엄 아니면 토큰 제거
          await AsyncStorage.removeItem(STORAGE_KEYS.SUBSCRIPTION_TOKEN);
          await AsyncStorage.removeItem(STORAGE_KEYS.SUBSCRIPTION);
          setSubscription({ isPremium: false });
        }
        return true;
      } catch (error) {
        console.error('Failed to save subscription:', error);
        return false;
      }
    },
    []
  );

  // 기록 내보내기 (CSV 형식)
  const exportRecordsAsCSV = useCallback(() => {
    if (records.length === 0) return '';

    const headers = ['날짜', '운동명', '세트', '횟수', '소요시간(초)'];
    const rows = records.map((r) => [r.date, r.workoutId, r.sets, r.reps, r.duration]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    return csv;
  }, [records]);

  return {
    records,
    settings,
    plans,
    customWorkouts,
    subscription,
    isLoading,
    saveRecord,
    deleteRecord,
    saveSettings,
    savePlan,
    deletePlan,
    getTodayPlan,
    getAllPlans,
    getRecordsByDate,
    getRecordsByWorkout,
    getRecordsByDateRange,
    clearAllRecords,
    exportRecordsAsCSV,
    loadData,
    addCustomWorkout,
    deleteCustomWorkout,
    saveSubscription,
  };
}
