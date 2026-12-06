import { BALANCE as B } from '../data/balance';
import { LAYOUT, type FloorId } from '../data/floors';
import { MENUS, ingredientCount } from '../data/menus';
import type { GameState, UpgradeKey } from './state';

export const MENU = MENUS.salmonDon;

export const b1Speed = (s: GameState): number => 1 + B.b1SpeedPerLevel * (s.levels.b1 - 1);
export const heroWalkSpeed = (s: GameState): number => B.walkSpeed * (1 + B.b1WalkPerLevel * (s.levels.b1 - 1));
export const platePrice = (s: GameState): number => Math.round(MENU.price * (1 + B.pricePerLevel * (s.levels.b1 - 1)));
export const liftSpeed = (s: GameState): number => 1 + B.lift.speedPerLevel * (s.levels.lift - 1);
export const liftCapacity = (s: GameState): number => 1 + Math.floor(s.levels.lift / B.lift.capacityEvery);
export const arrivalInterval = (s: GameState): number => B.hall.arrivalBase / (1 + B.hall.arrivalPerLevel * (s.levels.hall - 1));
export const waiterSpeed = (s: GameState): number => B.walkSpeed * (1 + B.hall.waiterSpeedPerLevel * (s.levels.hall - 1));
export const patience = (): number => B.hall.patienceBase + ingredientCount(MENU) * B.hall.patiencePerIngredient;
export const seatCount = (): number => LAYOUT.hall.seats.length;

export const upgradeCost = (s: GameState, key: UpgradeKey): number => Math.round(B.upgrade.base[key] * Math.pow(B.upgrade.growth, s.levels[key] - 1));
export const canUpgrade = (s: GameState, key: UpgradeKey): boolean => s.levels[key] < B.upgrade.maxLevel && s.money >= upgradeCost(s, key);

/** 지금 흐름이 막힌 곳. 카드에 "막힘" 표시를 붙이는 데 쓴다. */
export function bottleneck(s: GameState): UpgradeKey {
  if (s.stats.waiting < 1.2) return 'hall';
  if (s.stats.passFull > 0.4) return 'hall';
  if (s.stats.trayFull > 0.4) return 'lift';
  return 'b1';
}

/** 아직 손님에게 닿지 않은 완성 접시 수 */
export const dishesInPipeline = (s: GameState): number => s.outTray + s.lift.load + s.pass + (s.waiter.carrying ? 1 : 0);
export const waitingCustomers = (s: GameState): number => s.customers.filter((c) => c.phase === 'waiting').length;

/** 지금 열려 있는 층. 승진하면 늘어난다(M3). */
const OPEN_AT_START: ReadonlySet<FloorId> = new Set<FloorId>(['1f', 'b1']);
export const openFloors = (_s: GameState): ReadonlySet<FloorId> => OPEN_AT_START;
