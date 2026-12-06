import { BALANCE as B } from '../data/balance';
import { MENUS, needKeys } from '../data/menus';
import { RANK_EXP, GOAL_EARNED } from '../data/ranks';
import { RESEARCH_MAX_LV, type ResearchKey } from '../data/research';
import { STATIONS, PASS_X, type StationKey } from '../data/stations';
import { won } from '../data/story';
import { Emitter } from './events';
import {
  masteryLv,
  menuPrice,
  offlineCap,
  promoCost,
  regressGain,
  researchCost,
  speed,
  toolCost,
} from './formulas';
import { freshState, type State, type Worker } from './state';
import { plan } from './worker';

/**
 * 게임 시뮬레이션. 화면과 분리되어 있어서 dt만 주면 돌아간다.
 */
export class KitchenGame extends Emitter {
  S: State;
  /** 주문표 목록이 바뀌었는지 (HUD 다시 그리기용) */
  ticketsDirty = true;
  /** 평균 수익 계산용 누적 */
  private acc = 0;
  private accT = 0;

  constructor(state?: State | null) {
    super();
    this.S = state ?? freshState();
  }

  // ---------- 시뮬레이션 ----------

  private addTicket() {
    const S = this.S;
    const pool = MENUS.map((m, i) => [m, i] as const).filter(([m]) => m.rank <= S.rank);
    const [m, mi] = pool[Math.floor(Math.random() * pool.length)];
    const n = Object.values(m.need).reduce((a, b) => a + b, 0);
    const max = (B.waitBase + n * B.waitPerItem) * (1 + B.researchPerLv * S.res.eye);
    S.tickets.push({ id: ++S.seq, mi, left: max, max });
    this.ticketsDirty = true;
  }

  private stepWorker(w: Worker, dt: number) {
    const S = this.S;
    if (!w.task) {
      w.wait -= dt;
      if (w.wait > 0) return;
      w.task = plan(S, w);
      w.wait = 0.35;
      w.t = 0;
      if (!w.task) return;
    }
    const tx = w.task.type === 'make' ? STATIONS[w.task.k].x + (w.kind === 'me' ? 0 : 6) : PASS_X;
    const d = tx - w.x;
    if (Math.abs(d) > 1) {
      const v = (w.kind === 'me' ? B.walkMe : B.walkHelper) * dt;
      w.x += Math.sign(d) * Math.min(v, Math.abs(d));
      w.face = Math.sign(d);
      w.walk = true;
      return;
    }
    w.walk = false;

    if (w.task.type === 'make') {
      const k = w.task.k;
      w.t += dt;
      if (w.t >= STATIONS[k].baseTime / speed(S, k, w)) {
        S.stock[k]++;
        this.emit('float', STATIONS[k].x, 34, '+1 ' + STATIONS[k].short, 'make');
        if (w.kind === 'me') {
          const before = masteryLv(S, k);
          S.reps[k]++;
          if (masteryLv(S, k) > before) this.emit('toast', `손이 기억했다: ${STATIONS[k].name} 숙련 Lv${masteryLv(S, k)}`);
        }
        w.task = null;
        w.wait = 0.1;
      }
    } else {
      const tid = w.task.tid;
      const i = S.tickets.findIndex((t) => t.id === tid);
      if (i >= 0) {
        const t = S.tickets[i];
        const m = MENUS[t.mi];
        const keys = needKeys(m);
        if (keys.every((k) => S.stock[k] >= m.need[k]!)) {
          for (const k of keys) S.stock[k] -= m.need[k]!;
          const pr = menuPrice(S, m);
          S.money += pr;
          S.earned += pr;
          this.acc += pr;
          S.exp += B.expBase + Math.round((B.expFast * t.left) / t.max);
          S.fire = Math.max(0, S.fire - B.fireOnServe);
          S.tickets.splice(i, 1);
          this.ticketsDirty = true;
          this.emit('float', PASS_X, 30, '+' + won(pr), 'money');
          this.emit('served');
        }
      }
      w.task = null;
      w.wait = 0.15;
    }
  }

  /** 시뮬레이션 한 스텝. dt는 초. */
  tick(dt: number) {
    const S = this.S;
    S.spawn -= dt;
    if (S.spawn <= 0) {
      if (S.tickets.length < B.maxTickets) this.addTicket();
      S.spawn =
        (B.spawnInterval[S.rank] / (1 + B.promoSpawnPerLv * S.promo)) * (B.spawnRandMin + Math.random() * B.spawnRandSpan);
    }
    for (let i = S.tickets.length - 1; i >= 0; i--) {
      const t = S.tickets[i];
      t.left -= dt;
      if (t.left <= 0) {
        S.tickets.splice(i, 1);
        this.ticketsDirty = true;
        S.fire += B.fireOnMiss;
        this.emit('toast', `${MENUS[t.mi].name} 손님이 기다리다 나갔다`);
      }
    }
    S.workers.forEach((w) => this.stepWorker(w, dt));
    S.fire = Math.max(0, S.fire - B.fireDecay * dt);

    this.accT += dt;
    if (this.accT >= 1) {
      S.rate = S.rate * 0.94 + (this.acc / this.accT) * 0.06;
      this.acc = 0;
      this.accT = 0;
    }

    if (S.fire >= 100) return this.regress(true);
    if (S.rank < 2 && S.exp >= RANK_EXP[S.rank + 1]) return this.promote();
    if (S.rank === 2 && !S.cleared && S.earned >= GOAL_EARNED) {
      S.cleared = true;
      this.emit('cleared');
    }
  }

  private promote() {
    const S = this.S;
    S.rank++;
    S.workers.push({ kind: 'helper', x: PASS_X, task: null, t: 0, wait: 1, face: -1 });
    this.emit('promoted', S.rank);
  }

  /** 회귀. forced면 해고. */
  regress(forced: boolean) {
    const S = this.S;
    const gain = regressGain(S);
    S.rp += gain;
    S.best = Math.max(S.best, S.earned);
    this.S = freshState({ res: S.res, rp: S.rp, loops: S.loops + 1, cleared: S.cleared, rate: S.rate, best: S.best });
    this.ticketsDirty = true;
    this.emit('regressed', forced, gain);
  }

  // ---------- 플레이어 행동 ----------

  /** 화면 탭 = 손 보태기 */
  tapHelp() {
    const S = this.S;
    const me = S.workers[0];
    if (me.task && me.task.type === 'make' && !me.walk) {
      const k = me.task.k;
      me.t += (B.tapBoost * STATIONS[k].baseTime) / speed(S, k, me);
      this.emit('float', me.x, 58, '탁!', 'tap');
    } else {
      S.spawn -= B.tapSpawn;
      this.emit('float', me.x, 58, '어서 오세요!', 'call');
    }
  }

  buyTool(k: StationKey) {
    const S = this.S;
    const c = toolCost(S, k);
    if (S.money < c) return false;
    S.money -= c;
    S.tools[k]++;
    this.emit('toast', `${STATIONS[k].name} 도구 Lv${S.tools[k]}`);
    return true;
  }

  buyPromo() {
    const S = this.S;
    const c = promoCost(S);
    if (S.money < c) return false;
    S.money -= c;
    S.promo++;
    return true;
  }

  buyResearch(k: ResearchKey) {
    const S = this.S;
    const c = researchCost(S.res[k]);
    if (S.rp < c || S.res[k] >= RESEARCH_MAX_LV) return false;
    S.rp -= c;
    S.res[k]++;
    return true;
  }

  /**
   * 불러온 직후 자리 비운 동안 수익을 계산한다.
   * @returns 번 돈과 실제로 비운 시간(초)
   */
  applyOffline(nowMs = Date.now()) {
    const S = this.S;
    const el = (nowMs - (S.saved || nowMs)) / 1000;
    let off = 0;
    if (el > B.offlineMinSec && S.rate > 0) {
      off = Math.min(el, offlineCap(S)) * S.rate * B.offlineRate;
      S.money += off;
      S.earned += off;
    }
    S.workers.forEach((w) => {
      w.task = null;
      w.wait = 0.3;
    });
    S.tickets.forEach((t) => (t.left = Math.max(t.left, t.max * 0.5)));
    return { off, elapsed: Math.min(el, offlineCap(S)) };
  }
}
