/**
 * 운동 데이터 및 타입 정의
 */

export interface Workout {
  id: string;
  name: string;
  icon: string; // Material Icons name
  color: string; // Hex color
  category: 'upper' | 'lower' | 'core' | 'cardio';
  description?: string;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  date: string; // ISO date string
  sets: number;
  reps: number;
  completedSets: number;
  totalDuration: number; // in seconds
  createdAt: string;
}

export interface WorkoutRecord {
  id: string;
  workoutId: string;
  date: string;
  sets: number;
  reps: number;
  duration: number; // in seconds
  setDetails: SetDetail[];
}

export interface SetDetail {
  setNumber: number;
  reps: number;
  duration: number; // in seconds
}

export interface WorkoutPlanItem {
  workoutId: string;
  sets: number;
  reps: number;
  restTime: number; // in seconds
  order?: number; // 실행 순서 (인터리브 모드용)
}

// 인터리브 배치 옵션
export type InterleaveMode = 'sequential' | 'interleaved';

export interface WorkoutPlanConfig {
  mode: InterleaveMode; // 'sequential': 운동별로 모든 세트 완료, 'interleaved': 세트별로 교대로 실행
}

export interface WorkoutPlan {
  id: string;
  name: string; // e.g., "오늘의 운동"
  items: WorkoutPlanItem[];
  date: string; // ISO date string
  createdAt: string;
  completedAt?: string;
  mode?: InterleaveMode; // 'sequential' 또는 'interleaved' (기본값: sequential)
}

// 사용자 정의 커스터 운동
export interface CustomWorkout extends Workout {
  isCustom: true;
  createdAt: string;
}

// 기본 운동 목록
export const WORKOUTS: Workout[] = [
  {
    id: 'pushup',
    name: '팔굽혀펴기',
    icon: 'fitness-center',
    color: '#0a7ea4',
    category: 'upper',
    description: '상체 강화 운동',
  },
  {
    id: 'squat',
    name: '스쿼트',
    icon: 'emoji-people',
    color: '#22C55E',
    category: 'lower',
    description: '하체 강화 운동',
  },
  {
    id: 'plank',
    name: '플랭크',
    icon: 'horizontal-rule',
    color: '#F59E0B',
    category: 'core',
    description: '코어 강화 운동',
  },
  {
    id: 'situp',
    name: '윗몸일으키기',
    icon: 'trending-up',
    color: '#EF4444',
    category: 'core',
    description: '복부 강화 운동',
  },
  {
    id: 'lunge',
    name: '런지',
    icon: 'directions-walk',
    color: '#8B5CF6',
    category: 'lower',
    description: '다리 강화 운동',
  },
  {
    id: 'pullup',
    name: '풀업',
    icon: 'trending-up',
    color: '#06B6D4',
    category: 'upper',
    description: '등/팔 강화 운동',
  },
  {
    id: 'dumbbell-curl',
    name: '덤벨 컬',
    icon: 'pan-tool',
    color: '#EC4899',
    category: 'upper',
    description: '팔 운동',
  },
  {
    id: 'leg-press',
    name: '레그 프레스',
    icon: 'directions-run',
    color: '#14B8A6',
    category: 'lower',
    description: '하체 운동',
  },
  {
    id: 'deadlift',
    name: '데드리프트',
    icon: 'height',
    color: '#F97316',
    category: 'lower',
    description: '전신 운동',
  },
  {
    id: 'burpee',
    name: '버피',
    icon: 'sports-gymnastics',
    color: '#06B6D4',
    category: 'cardio',
    description: '전신 유산소 운동',
  },
  {
    id: 'jumping-jack',
    name: '점핑 잭',
    icon: 'sports-gymnastics',
    color: '#10B981',
    category: 'cardio',
    description: '유산소 운동',
  },
  {
    id: 'mountain-climber',
    name: '마운틴 클라이머',
    icon: 'trending-up',
    color: '#6366F1',
    category: 'cardio',
    description: '전신 유산소 운동',
  },
];

// 운동 카테고리
export const WORKOUT_CATEGORIES = {
  upper: '상체',
  lower: '하체',
  core: '코어',
  cardio: '유산소',
};

// 운동 ID로 운동 객체 찾기
export function getWorkoutById(id: string): Workout | undefined {
  return WORKOUTS.find((w) => w.id === id);
}

// 카테고리별 운동 필터링
export function getWorkoutsByCategory(category: Workout['category']): Workout[] {
  return WORKOUTS.filter((w) => w.category === category);
}
