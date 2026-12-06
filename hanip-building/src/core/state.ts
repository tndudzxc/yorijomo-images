import { BALANCE } from '../data/balance';
import { LAYOUT } from '../data/floors';
import type { Ingredient } from '../data/menus';

export type StationId = Ingredient | 'plate';
export type UpgradeKey = 'b1' | 'lift' | 'hall';

/** 걸어 다니는 것들의 공통 값. x 는 발바닥 중앙(도트), walked 는 지금까지 걸은 거리. */
export interface Mover {
  x: number;
  dir: 1 | -1;
  walked: number;
  moving: boolean;
}

export interface Hero extends Mover {
  task: StationId | null;
  working: boolean;
  /** 지금 작업의 진행 (0~1) */
  progress: number;
}

export interface Waiter extends Mover {
  carrying: boolean;
  /** 접시를 가져다줄 손님 id */
  target: number | null;
}

export type CustomerPhase = 'toQueue' | 'queue' | 'toSeat' | 'waiting' | 'eating' | 'leaving';

export interface Customer extends Mover {
  id: number;
  /** 겉모습 번호 (0~3) */
  look: number;
  phase: CustomerPhase;
  seat: number;
  /** 자리에서 기다린 시간 */
  wait: number;
  eat: number;
  /** 홀 직원이 이 손님 접시를 들고 오는 중 */
  assigned: boolean;
  /** 못 먹고 나가는 중 */
  angry: boolean;
}

export interface Lift {
  /** 0 = B1, 1 = 1F */
  pos: number;
  load: number;
  phase: 'idle' | 'loading' | 'up' | 'unloading' | 'down';
  timer: number;
}

export type GameEvent =
  | { type: 'pay'; x: number; amount: number }
  | { type: 'tap'; x: number }
  | { type: 'lost'; x: number };

export interface GameState {
  seed: number;
  time: number;
  money: number;
  /** 이번 회차에 번 돈 */
  earned: number;
  loop: number;
  levels: Record<UpgradeKey, number>;
  stock: Record<Ingredient, number>;
  /** B1 개수대 위의 완성 접시 */
  outTray: number;
  /** 1F 선반 위의 접시 */
  pass: number;
  hero: Hero;
  waiter: Waiter;
  lift: Lift;
  customers: Customer[];
  nextCustomerId: number;
  spawnTimer: number;
  lastTap: number;
  served: number;
  lost: number;
  /** 최근 상태의 이동 평균 (카드의 "막힘" 표시에 쓴다) */
  stats: { waiting: number; seatsFull: number; trayFull: number; passFull: number };
  /** 화면이 읽고 비우는 사건 목록 */
  events: GameEvent[];
}

const mover = (x: number): Mover => ({ x, dir: 1, walked: 0, moving: false });

export function newGame(seed = 1): GameState {
  return {
    seed,
    time: 0,
    money: BALANCE.startMoney,
    earned: 0,
    loop: 1,
    levels: { b1: 1, lift: 1, hall: 1 },
    stock: { rice: 0, salmon: 0 },
    outTray: 0,
    pass: 0,
    hero: { ...mover(LAYOUT.b1.heroStart), task: null, working: false, progress: 0 },
    waiter: { ...mover(LAYOUT.hall.waiterHome), carrying: false, target: null },
    lift: { pos: 0, load: 0, phase: 'idle', timer: 0 },
    customers: [],
    nextCustomerId: 1,
    spawnTimer: 1.5,
    lastTap: -1,
    served: 0,
    lost: 0,
    stats: { waiting: 0, seatsFull: 0, trayFull: 0, passFull: 0 },
    events: [],
  };
}
