import { STATION_KEYS, type StationKey } from '../data/stations';
import type { ResearchKey } from '../data/research';
import { BALANCE } from '../data/balance';

export type Task = { type: 'make'; k: StationKey } | { type: 'serve'; tid: number };

export interface Worker {
  kind: 'me' | 'helper';
  /** 월드 x (도트) */
  x: number;
  task: Task | null;
  /** 현재 작업 진행 시간(초) */
  t: number;
  /** 다음 계획까지 대기(초) */
  wait: number;
  /** 바라보는 방향 1 / -1 */
  face: number;
  walk?: boolean;
}

export interface Ticket {
  id: number;
  /** MENUS 인덱스 */
  mi: number;
  /** 남은 대기(초) */
  left: number;
  max: number;
}

/** 회귀해도 남는 것 */
export interface Persistent {
  res: Record<ResearchKey, number>;
  rp: number;
  loops: number;
  cleared: boolean;
  rate: number;
  best: number;
}

/**
 * 게임 상태 전체. 저장 파일과 같은 모양이다 (프로토타입 저장 데이터와 호환).
 */
export interface State extends Persistent {
  money: number;
  /** 이번 회차 매출 */
  earned: number;
  exp: number;
  rank: number;
  /** 해고 게이지 0~100 */
  fire: number;
  /** 홍보 Lv */
  promo: number;
  /** 작업별 반복 횟수(숙련) */
  reps: Record<StationKey, number>;
  stock: Record<StationKey, number>;
  /** 도구 Lv */
  tools: Record<StationKey, number>;
  tickets: Ticket[];
  seq: number;
  /** 다음 주문까지(초) */
  spawn: number;
  workers: Worker[];
  /** 마지막 저장 시각 (ms) */
  saved: number;
}

export const freshPersistent = (): Persistent => ({
  res: { hand: 0, price: 0, eye: 0, mem: 0, idle: 0 },
  rp: 0,
  loops: 1,
  cleared: false,
  rate: 0,
  best: 0,
});

export function freshState(keep?: Persistent): State {
  const r = keep ?? freshPersistent();
  const reps = {} as Record<StationKey, number>;
  const stock = {} as Record<StationKey, number>;
  const tools = {} as Record<StationKey, number>;
  for (const k of STATION_KEYS) {
    reps[k] = r.res.mem * BALANCE.memRepsPerLv;
    stock[k] = 0;
    tools[k] = 0;
  }
  return {
    res: r.res,
    rp: r.rp,
    loops: r.loops,
    cleared: r.cleared,
    rate: r.rate || 0,
    best: r.best || 0,
    money: 0,
    earned: 0,
    exp: 0,
    rank: 0,
    fire: 0,
    promo: 0,
    reps,
    stock,
    tools,
    tickets: [],
    seq: 0,
    spawn: BALANCE.firstSpawn,
    workers: [{ kind: 'me', x: 50, task: null, t: 0, wait: 0, face: 1 }],
    saved: Date.now(),
  };
}
