import { BALANCE as B } from '../data/balance';
import { STATIONS, type StationKey } from '../data/stations';
import type { Menu } from '../data/menus';
import type { State, Worker } from './state';

/** 숙련Lv = floor(√(반복횟수 / 2)) */
export const masteryLv = (S: State, k: StationKey) => Math.floor(Math.sqrt(S.reps[k] / 2));
/** 다음 숙련 Lv에 필요한 반복 횟수 */
export const nextReps = (S: State, k: StationKey) => 2 * (masteryLv(S, k) + 1) ** 2;
/** 지금 직급에서 보이는(열린) 작업대인가 */
export const visible = (S: State, k: StationKey) => STATIONS[k].rank <= S.rank;

/** 작업 속도 = (1 + 0.25×도구Lv) × (1 + 0.06×숙련Lv) × (1 + 0.15×손빠르기) × (도우미면 0.6) */
export const speed = (S: State, k: StationKey, w: Pick<Worker, 'kind'>) =>
  (1 + B.toolSpeedPerLv * S.tools[k]) *
  (1 + B.masterySpeedPerLv * masteryLv(S, k)) *
  (1 + B.researchPerLv * S.res.hand) *
  (w.kind === 'me' ? 1 : B.helperSpeed);

/** 1개 만드는 데 걸리는 시간(초) */
export const workTime = (S: State, k: StationKey, w: Pick<Worker, 'kind'>) => STATIONS[k].baseTime / speed(S, k, w);

export const menuPrice = (S: State, m: Menu) => m.price * (1 + B.researchPerLv * S.res.price);
export const toolCost = (S: State, k: StationKey) => Math.round(STATIONS[k].toolCost * B.toolCostGrowth ** S.tools[k]);
export const promoCost = (S: State) => Math.round(B.promoBase * B.promoGrowth ** S.promo);
export const researchCost = (lv: number) => Math.round(B.researchCostBase * B.researchCostGrowth ** lv);
/** 지금 회귀하면 받는 연구 포인트 */
export const regressGain = (S: State) => Math.floor(Math.sqrt(S.earned / B.rpDivisor));
/** 오프라인 수익 한도(초) */
export const offlineCap = (S: State) => B.offlineCapSec * (1 + S.res.idle);
