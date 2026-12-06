/** 게임 한 걸음. 화면과 무관하게 돌아간다. */
import { BALANCE as B } from '../data/balance';
import { arrivalInterval, canUpgrade, liftCapacity, liftSpeed, seatCount, upgradeCost, waitingCustomers } from './formulas';
import { nextRandom } from './rng';
import type { GameState, UpgradeKey } from './state';
import { queuedCount, spawnCustomer, updateCustomers, updateHero, updateWaiter } from './workers';

function updateSpawn(s: GameState, dt: number): void {
  s.spawnTimer -= dt;
  if (s.spawnTimer > 0) return;
  const [lo, hi] = B.hall.arrivalJitter;
  s.spawnTimer = arrivalInterval(s) * (lo + nextRandom(s) * (hi - lo));
  const look = Math.floor(nextRandom(s) * 4);
  if (queuedCount(s) < B.hall.queueMax) spawnCustomer(s, look);
}

/** 승강기: B1 개수대의 접시를 싣고 올라가 1F 선반에 내려놓고 돌아온다. */
function updateLift(s: GameState, dt: number): void {
  const l = s.lift;
  const v = (dt * liftSpeed(s)) / B.lift.travelTime;
  if (l.phase === 'idle') {
    if (s.outTray > 0) {
      l.phase = 'loading';
      l.timer = B.lift.loadTime;
    }
  } else if (l.phase === 'loading') {
    l.timer -= dt;
    if (l.timer <= 0) {
      const n = Math.min(liftCapacity(s), s.outTray);
      s.outTray -= n;
      l.load = n;
      l.phase = n > 0 ? 'up' : 'idle';
    }
  } else if (l.phase === 'up') {
    l.pos = Math.min(1, l.pos + v);
    if (l.pos >= 1) l.phase = 'unloading';
  } else if (l.phase === 'unloading') {
    while (l.load > 0 && s.pass < B.passCap) {
      l.load--;
      s.pass++;
    }
    if (l.load === 0) l.phase = 'down';
  } else {
    l.pos = Math.max(0, l.pos - v);
    if (l.pos <= 0) l.phase = 'idle';
  }
}

function updateStats(s: GameState, dt: number): void {
  const k = Math.min(1, dt / 8);
  const ema = (old: number, now: number) => old + (now - old) * k;
  s.stats.passFull = ema(s.stats.passFull, s.pass >= B.passCap ? 1 : 0);
  s.stats.trayFull = ema(s.stats.trayFull, s.outTray >= B.outTrayCap ? 1 : 0);
  s.stats.waiting = ema(s.stats.waiting, waitingCustomers(s));
  const seated = s.customers.filter((c) => c.seat >= 0 && c.phase !== 'leaving').length;
  s.stats.seatsFull = ema(s.stats.seatsFull, seated >= seatCount() ? 1 : 0);
}

export function step(s: GameState, dt: number): void {
  s.time += dt;
  updateSpawn(s, dt);
  updateCustomers(s, dt);
  updateHero(s, dt);
  updateLift(s, dt);
  updateWaiter(s, dt);
  updateStats(s, dt);
}

/** 긴 시간을 잘게 나눠 진행한다. */
export function advance(s: GameState, seconds: number, maxStep = 0.05): void {
  let left = seconds;
  while (left > 1e-9) {
    const dt = Math.min(maxStep, left);
    step(s, dt);
    left -= dt;
  }
}

/** 화면을 탭: 주인공이 하던 작업이 조금 앞당겨진다. */
export function tap(s: GameState): boolean {
  if (s.time - s.lastTap < B.tapMinInterval) return false;
  s.lastTap = s.time;
  if (!s.hero.working) return false;
  s.hero.progress = Math.min(1, s.hero.progress + B.tapBoost);
  s.events.push({ type: 'tap', x: s.hero.x });
  return true;
}

export function upgrade(s: GameState, key: UpgradeKey): boolean {
  if (!canUpgrade(s, key)) return false;
  s.money -= upgradeCost(s, key);
  s.levels[key]++;
  return true;
}
