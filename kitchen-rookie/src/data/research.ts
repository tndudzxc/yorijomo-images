export type ResearchKey = 'hand' | 'price' | 'eye' | 'mem' | 'idle';

export interface Research {
  key: ResearchKey;
  name: string;
  desc: string;
}

export const RESEARCH: Research[] = [
  { key: 'hand', name: '손 빠르기', desc: '모든 작업 속도 +15%' },
  { key: 'price', name: '단골 손님', desc: '메뉴 가격 +15%' },
  { key: 'eye', name: '눈치', desc: '손님 대기 시간 +15%' },
  { key: 'mem', name: '손이 기억한다', desc: '회귀 후 모든 작업 숙련 +8회로 시작' },
  { key: 'idle', name: '퇴근 후에도 장사', desc: '자리 비운 동안 수익 한도 +1시간' },
];

export const RESEARCH_MAX_LV = 10;
