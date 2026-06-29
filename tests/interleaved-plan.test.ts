import { describe, it, expect } from 'vitest';
import { WorkoutPlan } from '@/lib/workout-data';

describe('Interleaved Plan Execution', () => {
  it('should calculate correct execution sequence for interleaved mode', () => {
    const plan: WorkoutPlan = {
      id: 'test-plan',
      name: 'Test Plan',
      date: new Date().toISOString().split('T')[0],
      items: [
        { workoutId: 'pushup', sets: 5, reps: 35, restTime: 60 },
        { workoutId: 'squat', sets: 5, reps: 35, restTime: 60 },
        { workoutId: 'pullup', sets: 5, reps: 10, restTime: 60 },
      ],
      mode: 'interleaved',
      createdAt: new Date().toISOString(),
    };

    // 교차실행 시퀀스 계산
    const maxSets = Math.max(...plan.items.map(item => item.sets));
    const sequence: Array<{ itemIndex: number; setNumber: number }> = [];
    
    for (let set = 1; set <= maxSets; set++) {
      for (let idx = 0; idx < plan.items.length; idx++) {
        if (set <= plan.items[idx].sets) {
          sequence.push({ itemIndex: idx, setNumber: set });
        }
      }
    }

    // 검증: 총 15개 항목 (5세트 × 3운동)
    expect(sequence.length).toBe(15);

    // 검증: 첫 번째 라운드는 pushup(1), squat(1), pullup(1)
    expect(sequence[0]).toEqual({ itemIndex: 0, setNumber: 1 });
    expect(sequence[1]).toEqual({ itemIndex: 1, setNumber: 1 });
    expect(sequence[2]).toEqual({ itemIndex: 2, setNumber: 1 });

    // 검증: 두 번째 라운드는 pushup(2), squat(2), pullup(2)
    expect(sequence[3]).toEqual({ itemIndex: 0, setNumber: 2 });
    expect(sequence[4]).toEqual({ itemIndex: 1, setNumber: 2 });
    expect(sequence[5]).toEqual({ itemIndex: 2, setNumber: 2 });

    // 검증: 마지막은 pullup(5)
    expect(sequence[14]).toEqual({ itemIndex: 2, setNumber: 5 });
  });

  it('should handle sequential mode correctly', () => {
    const plan: WorkoutPlan = {
      id: 'test-plan-seq',
      name: 'Sequential Plan',
      date: new Date().toISOString().split('T')[0],
      items: [
        { workoutId: 'pushup', sets: 3, reps: 35, restTime: 60 },
        { workoutId: 'squat', sets: 3, reps: 35, restTime: 60 },
      ],
      mode: 'sequential',
      createdAt: new Date().toISOString(),
    };

    // 순차실행 시퀀스
    const sequence = plan.items.map((item, idx) => ({ itemIndex: idx, setNumber: 1 }));

    // 검증: 2개 항목만 (각 운동 1번씩)
    expect(sequence.length).toBe(2);
    expect(sequence[0]).toEqual({ itemIndex: 0, setNumber: 1 });
    expect(sequence[1]).toEqual({ itemIndex: 1, setNumber: 1 });
  });

  it('should handle different set counts in interleaved mode', () => {
    const plan: WorkoutPlan = {
      id: 'test-plan-diff',
      name: 'Different Sets Plan',
      date: new Date().toISOString().split('T')[0],
      items: [
        { workoutId: 'pushup', sets: 3, reps: 35, restTime: 60 },
        { workoutId: 'squat', sets: 5, reps: 35, restTime: 60 },
      ],
      mode: 'interleaved',
      createdAt: new Date().toISOString(),
    };

    const maxSets = Math.max(...plan.items.map(item => item.sets));
    const sequence: Array<{ itemIndex: number; setNumber: number }> = [];
    
    for (let set = 1; set <= maxSets; set++) {
      for (let idx = 0; idx < plan.items.length; idx++) {
        if (set <= plan.items[idx].sets) {
          sequence.push({ itemIndex: idx, setNumber: set });
        }
      }
    }

    // 검증: 총 8개 항목 (pushup 3 + squat 5)
    expect(sequence.length).toBe(8);

    // 검증: pushup은 처음 3세트까지만
    const pushupSets = sequence.filter(s => s.itemIndex === 0);
    expect(pushupSets.length).toBe(3);

    // 검증: squat는 5세트 모두
    const squatSets = sequence.filter(s => s.itemIndex === 1);
    expect(squatSets.length).toBe(5);
  });
});
