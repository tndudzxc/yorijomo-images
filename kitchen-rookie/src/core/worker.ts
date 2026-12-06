/**
 * 직원(워커) AI.
 * 1. 재료가 다 갖춰진 주문이 있으면 → 내보내는 곳으로 가서 서빙
 * 2. 주문표를 오래된 순으로 훑어 부족한 재료 → 그 작업대로 가서 만들기 (다른 직원이 쓰는 작업대는 건너뜀)
 * 3. 할 일이 없으면 재고 2개 미만인 작업대를 미리 준비
 * 4. 그래도 없으면 대기
 */
import { MENUS, needKeys } from '../data/menus';
import { STATION_KEYS, type StationKey } from '../data/stations';
import { BALANCE } from '../data/balance';
import { visible } from './formulas';
import type { State, Task, Worker } from './state';

export function plan(S: State, w: Worker): Task | null {
  const others = S.workers.filter((o) => o !== w && o.task);
  const busy = new Set<StationKey>();
  const serving = new Set<number>();
  for (const o of others) {
    if (o.task!.type === 'make') busy.add(o.task!.k);
    else serving.add(o.task!.tid);
  }

  // 다른 직원이 서빙하러 가는 주문의 재료는 이미 쓴 것으로 친다
  const avail = { ...S.stock };
  for (const t of S.tickets) {
    if (!serving.has(t.id)) continue;
    const nd = MENUS[t.mi].need;
    for (const k of needKeys(MENUS[t.mi])) avail[k] -= nd[k]!;
  }
  const open = S.tickets.filter((t) => !serving.has(t.id));

  // 1. 서빙
  for (const t of open) {
    const m = MENUS[t.mi];
    if (needKeys(m).every((k) => avail[k] >= m.need[k]!)) return { type: 'serve', tid: t.id };
  }

  // 2. 오래된 주문부터 부족한 재료 만들기
  const have = { ...avail };
  busy.forEach((k) => have[k]++);
  const cum: Partial<Record<StationKey, number>> = {};
  for (const t of open) {
    const m = MENUS[t.mi];
    for (const k of needKeys(m)) {
      cum[k] = (cum[k] || 0) + m.need[k]!;
      if (cum[k]! > have[k] && !busy.has(k) && visible(S, k)) return { type: 'make', k };
    }
  }

  // 3. 미리 준비
  const prep = STATION_KEYS.filter((k) => visible(S, k) && !busy.has(k) && S.stock[k] < BALANCE.prepStock).sort(
    (a, b) => S.stock[a] - S.stock[b],
  );
  return prep.length ? { type: 'make', k: prep[0] } : null;
}
