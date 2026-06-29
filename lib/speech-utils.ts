import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

export interface SpeechOptions {
  speed?: 'slow' | 'normal' | 'fast';
  language?: string;
}

// 음성 속도 매핑
const SPEED_MAP = {
  slow: 0.7,
  normal: 1.0,
  fast: 1.3,
};

/**
 * 텍스트를 음성으로 변환하여 재생 (네이티브 플랫폼만 지원)
 */
export async function speak(text: string, options: SpeechOptions = {}) {
  // 웹 환경에서는 음성 기능 비활성화
  if (Platform.OS === 'web') {
    console.log('[TTS] Web platform - skipping speech:', text);
    return;
  }

  try {
    const { speed = 'normal', language = 'ko-KR' } = options;

    await Speech.speak(text, {
      language,
      rate: SPEED_MAP[speed],
      pitch: 1.0,
      volume: 1.0,
    });
  } catch (error) {
    console.error('Speech error:', error);
  }
}

/**
 * 숫자를 음성으로 읽어주기
 */
export async function speakNumber(num: number, options: SpeechOptions = {}) {
  await speak(num.toString(), options);
}

/**
 * 음성 재생 중지
 */
export async function stopSpeech() {
  if (Platform.OS === 'web') return;

  try {
    await Speech.stop();
  } catch (error) {
    console.error('Stop speech error:', error);
  }
}

/**
 * 음성 재생 가능 여부 확인
 */
export async function isSpeechAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    return await Speech.isSpeakingAsync();
  } catch (error) {
    console.error('Check speech error:', error);
    return false;
  }
}

/**
 * 세트 완료 음성 알림
 */
export async function announceSetComplete(options: SpeechOptions = {}) {
  await speak('세트 완료!', options);
}

/**
 * 운동 완료 음성 알림
 */
export async function announceWorkoutComplete(options: SpeechOptions = {}) {
  await speak('운동 완료! 수고하셨습니다.', options);
}

/**
 * 휴식 시간 시작 알림
 */
export async function announceRestTime(seconds: number, options: SpeechOptions = {}) {
  await speak(`${seconds}초 휴식 시간입니다.`, options);
}

/**
 * 휴식 시간 종료 알림
 */
export async function announceRestEnd(options: SpeechOptions = {}) {
  await speak('휴식 시간이 끝났습니다. 다음 세트를 시작하세요.', options);
}
