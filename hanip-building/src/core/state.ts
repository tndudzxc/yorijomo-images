import type { FloorId } from '../data/floors';

/** 화면이 그리는 데 필요한 게임 상태. M1에서는 고정된 예시 값만 쓴다. */
export interface FloorState {
  id: FloorId;
  level: number;
  locked: boolean;
  /** 숙련이 가득 차서 혼자 돌아가는 층 */
  auto: boolean;
  /** 카드 둘째 줄 설명 */
  note: string;
  /** 카드 막대 (0~1) */
  progress: number;
  /** 다음 강화 비용 */
  upgradeCost: number;
}

export interface MoneyPop {
  /** 화면 좌표 (CSS px) */
  x: number;
  y: number;
  amount: number;
  small?: boolean;
}

export interface GameState {
  rank: string;
  nextRank: string;
  loop: number;
  /** 승진까지 경력 (0~1) */
  career: number;
  money: number;
  diamonds: number;
  floors: Record<FloorId, FloorState>;
  /** 카드 목록에 보이는 층 순서 */
  cardOrder: FloorId[];
  examHint: string;
  pops: MoneyPop[];
}

/** concept/tower.png 와 같은 장면 */
export function mockState(): GameState {
  return {
    rank: '중간급',
    nextRank: '헤드 셰프',
    loop: 3,
    career: 0.62,
    money: 184200,
    diamonds: 1250,
    floors: {
      '4f': { id: '4f', level: 0, locked: true, auto: false, note: '', progress: 0, upgradeCost: 0 },
      '3f': { id: '3f', level: 8, locked: false, auto: false, note: '접시당 1,600 · 도우미 근무 중', progress: 0.4, upgradeCost: 7200 },
      '2f': { id: '2f', level: 12, locked: false, auto: false, note: '접시당 1,200 · 직원 A 숙련 Lv.6', progress: 0.7, upgradeCost: 4800 },
      '1f': { id: '1f', level: 15, locked: false, auto: false, note: '', progress: 0, upgradeCost: 0 },
      b1: { id: 'b1', level: 20, locked: false, auto: true, note: '손이 기억했다 · 혼자서도 돌아간다', progress: 1, upgradeCost: 0 },
    },
    cardOrder: ['2f', '3f', 'b1'],
    examHint: '합격하면 4F 헤드 셰프 층이 열린다',
    pops: [
      { x: 262, y: 262, amount: 1200 },
      { x: 150, y: 340, amount: 3600, small: true },
    ],
  };
}
