/** 작업(스테이션). 월드 좌표는 도트 단위. 수치는 전부 프로토타입 임시값. */
export type StationKey = 'rice' | 'salmon' | 'halibut' | 'broth' | 'noodle';

export interface Station {
  /** 이름 */
  name: string;
  /** 짧은 이름 (재고·아이콘 표기) */
  short: string;
  /** 작업대 월드 x 좌표 */
  x: number;
  /** 기본 작업 시간(초) */
  baseTime: number;
  /** 열리는 직급 (0 막내, 1 중간급, 2 헤드 셰프) */
  rank: number;
  /** 도구 첫 비용 */
  toolCost: number;
  /** 상태창 아이콘 색 */
  color: string;
}

export const STATIONS: Record<StationKey, Station> = {
  rice: { name: '초대리 밥', short: '밥', x: 28, baseTime: 2.4, rank: 0, toolCost: 300, color: '#8a8f99' },
  salmon: { name: '연어 손질', short: '연어', x: 76, baseTime: 3, rank: 0, toolCost: 450, color: '#ff7448' },
  halibut: { name: '광어 손질', short: '광어', x: 188, baseTime: 3, rank: 1, toolCost: 1400, color: '#e8a08c' },
  broth: { name: '우동 육수', short: '육수', x: 232, baseTime: 4, rank: 1, toolCost: 2200, color: '#d79a3a' },
  noodle: { name: '면 삶기', short: '면', x: 276, baseTime: 2.4, rank: 1, toolCost: 1600, color: '#1f4f8f' },
};

export const STATION_KEYS = Object.keys(STATIONS) as StationKey[];

/** 내보내는 곳(패스) x 좌표 */
export const PASS_X = 128;
/** 바닥 y 좌표 */
export const FLOOR_Y = 84;
