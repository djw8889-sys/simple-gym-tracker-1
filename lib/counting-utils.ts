/**
 * 카운팅 속도에 따른 간격 계산 (밀리초)
 * 5단계: 느림(2.5초), 약간느림(2.25초), 보통(2초), 약간빠름(1.75초), 빠름(1.5초)
 */
export function getCountingInterval(speed: 'verySlow' | 'slow' | 'normal' | 'fast' | 'veryFast'): number {
  const intervals = {
    verySlow: 2500,   // 2.5초 간격
    slow: 2250,       // 2.25초 간격
    normal: 2000,     // 2초 간격
    fast: 1750,       // 1.75초 간격
    veryFast: 1500,   // 1.5초 간격
  };
  return intervals[speed];
}

/**
 * 숫자를 한글로 변환
 */
export function numberToKorean(num: number): string {
  const koreanNumbers = [
    '영', '하나', '둘', '셋', '넷', '다섯',
    '여섯', '일곱', '여덟', '아홉', '열',
    '열하나', '열둘', '열셋', '열넷', '열다섯',
    '열여섯', '열일곱', '열여덟', '열아홉', '스물'
  ];
  
  if (num >= 0 && num <= 20) {
    return koreanNumbers[num];
  }
  
  // 20 이상은 숫자로 표현
  return num.toString();
}

/**
 * 카운팅 시퀀스 생성
 */
export function generateCountingSequence(totalReps: number): string[] {
  const sequence: string[] = [];
  
  for (let i = 1; i <= totalReps; i++) {
    sequence.push(numberToKorean(i));
  }
  
  return sequence;
}

/**
 * 카운팅 완료 메시지
 */
export function getCountingCompleteMessage(): string {
  return '세트 완료!';
}
