/** 사람들의 판단과 움직임: 주인공(B1), 홀 직원(1F), 손님 */
import { BALANCE as B } from '../data/balance';
import { LAYOUT } from '../data/floors';
import { MENU, b1Speed, dishesInPipeline, heroWalkSpeed, patience, platePrice, waitingCustomers, waiterSpeed } from './formulas';
import type { Customer, GameState, Mover, StationId } from './state';

/** 목표 x 로 걷는다. 도착하면 true. */
export function walkTo(m: Mover, target: number, speed: number, dt: number): boolean {
  const d = target - m.x;
  const step = speed * dt;
  if (Math.abs(d) <= step) {
    m.walked += Math.abs(d);
    m.x = target;
    m.moving = false;
    return true;
  }
  m.dir = d > 0 ? 1 : -1;
  m.x += m.dir * step;
  m.walked += step;
  m.moving = true;
  return false;
}

/* ---------- 주인공 (B1 손질실) ---------- */

/**
 * 할 일 고르기.
 * 1. 기다리는 손님보다 완성 접시가 모자라면(여유분 1개 포함) 덮밥을 담는다. 재료가 없으면 모자란 재료부터 만든다.
 * 2. 할 일이 없으면 재료를 한도까지 미리 만들어 둔다.
 */
function chooseTask(s: GameState): StationId | null {
  const wantDish = dishesInPipeline(s) < waitingCustomers(s) + 1 && s.outTray < B.outTrayCap;
  if (wantDish) {
    if (s.stock.rice < MENU.needs.rice) return 'rice';
    if (s.stock.salmon < MENU.needs.salmon) return 'salmon';
    return 'plate';
  }
  if (s.stock.rice < B.stockCap && s.stock.rice <= s.stock.salmon * 2) return 'rice';
  if (s.stock.salmon < B.stockCap) return 'salmon';
  if (s.stock.rice < B.stockCap) return 'rice';
  return null;
}

function finishTask(s: GameState, task: StationId): void {
  if (task === 'plate') {
    s.stock.rice -= MENU.needs.rice;
    s.stock.salmon -= MENU.needs.salmon;
    s.outTray++;
  } else {
    s.stock[task]++;
  }
}

export function updateHero(s: GameState, dt: number): void {
  const h = s.hero;
  if (!h.task) {
    h.task = chooseTask(s);
    h.progress = 0;
    h.working = false;
    if (!h.task) {
      h.moving = false;
      return;
    }
  }
  if (!h.working) {
    if (!walkTo(h, LAYOUT.b1.stations[h.task], heroWalkSpeed(s), dt)) return;
    h.working = true;
  }
  h.progress += (dt * b1Speed(s)) / B.workTime[h.task];
  if (h.progress >= 1) {
    finishTask(s, h.task);
    h.task = null;
    h.working = false;
    h.progress = 0;
  }
}

/* ---------- 홀 직원 (1F) ---------- */

const longestWaiting = (s: GameState): Customer | undefined =>
  s.customers.filter((c) => c.phase === 'waiting' && !c.assigned).sort((a, b) => b.wait - a.wait)[0];

export function updateWaiter(s: GameState, dt: number): void {
  const w = s.waiter;
  const speed = waiterSpeed(s);
  if (w.carrying) {
    let c = s.customers.find((x) => x.id === w.target && x.phase === 'waiting');
    if (!c) {
      /* 가져다줄 손님이 나가 버렸다: 다른 손님에게, 없으면 선반에 도로 놓는다 */
      c = longestWaiting(s);
      if (c) {
        c.assigned = true;
        w.target = c.id;
      } else {
        if (walkTo(w, LAYOUT.hall.passX, speed, dt)) {
          w.carrying = false;
          w.target = null;
          s.pass++;
        }
        return;
      }
    }
    const seat = LAYOUT.hall.seats[c.seat];
    if (walkTo(w, seat.x + 10, speed, dt)) {
      w.carrying = false;
      w.target = null;
      c.phase = 'eating';
      c.eat = B.hall.eatTime;
    }
    return;
  }
  const next = s.pass > 0 ? longestWaiting(s) : undefined;
  if (next) {
    if (walkTo(w, LAYOUT.hall.passX, speed, dt)) {
      s.pass--;
      w.carrying = true;
      w.target = next.id;
      next.assigned = true;
    }
    return;
  }
  walkTo(w, LAYOUT.hall.waiterHome, speed, dt);
}

/* ---------- 손님 ---------- */

function freeSeat(s: GameState): number {
  const used = new Set(s.customers.filter((c) => c.seat >= 0 && c.phase !== 'leaving').map((c) => c.seat));
  return LAYOUT.hall.seats.findIndex((_, i) => !used.has(i));
}

export function spawnCustomer(s: GameState, look: number): void {
  s.customers.push({
    id: s.nextCustomerId++,
    look,
    phase: 'toQueue',
    seat: -1,
    wait: 0,
    eat: 0,
    assigned: false,
    angry: false,
    x: LAYOUT.street.spawnX,
    dir: 1,
    walked: 0,
    moving: true,
  });
}

export const queuedCount = (s: GameState): number => s.customers.filter((c) => c.phase === 'toQueue' || c.phase === 'queue').length;

export function updateCustomers(s: GameState, dt: number): void {
  const speed = B.customerWalkSpeed;
  let slot = 0;
  for (const c of s.customers) {
    if (c.phase === 'toQueue' || c.phase === 'queue') {
      const mySlot = slot++;
      const arrived = walkTo(c, LAYOUT.street.queue[mySlot], speed, dt);
      c.phase = arrived ? 'queue' : 'toQueue';
      if (arrived && mySlot === 0) {
        const seat = freeSeat(s);
        if (seat >= 0) {
          c.seat = seat;
          c.phase = 'toSeat';
          slot--;
        }
      }
    } else if (c.phase === 'toSeat') {
      if (walkTo(c, LAYOUT.hall.seats[c.seat].x, speed, dt)) {
        c.phase = 'waiting';
        c.wait = 0;
      }
    } else if (c.phase === 'waiting') {
      c.wait += dt;
      if (c.wait > patience() && !c.assigned) {
        c.phase = 'leaving';
        c.angry = true;
        s.lost++;
        s.events.push({ type: 'lost', x: c.x });
      }
    } else if (c.phase === 'eating') {
      c.eat -= dt;
      if (c.eat <= 0) {
        const amount = platePrice(s);
        s.money += amount;
        s.earned += amount;
        s.served++;
        s.events.push({ type: 'pay', x: c.x, amount });
        c.phase = 'leaving';
      }
    } else if (walkTo(c, LAYOUT.street.exitX, speed, dt)) {
      c.seat = -2;
    }
  }
  s.customers = s.customers.filter((c) => !(c.phase === 'leaving' && c.seat === -2));
}
