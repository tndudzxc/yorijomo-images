import type { KitchenGame } from '../core/game';
import { masteryLv, nextReps, promoCost, regressGain, researchCost, toolCost, visible, workTime } from '../core/formulas';
import { RANKS } from '../data/ranks';
import { RESEARCH, RESEARCH_MAX_LV, type ResearchKey } from '../data/research';
import { STATIONS, STATION_KEYS, type StationKey } from '../data/stations';
import { won } from '../data/story';
import { loadPanel, savePanel } from '../save/save';
import { $ } from './dom';

type Tab = 'kitchen' | 'lab' | 'loop';

/** 아래 상태창: 주방·연구·회귀 탭과 크기 손잡이 */
export class Panel {
  tab: Tab = 'kitchen';
  /** 회귀 버튼 두 번 누르기 확인 */
  armed = false;
  private frac = loadPanel() ?? 0.5;
  private tabT = 0;

  constructor(private game: KitchenGame) {
    $('#tabc').addEventListener('click', (e) => this.onClick(e));
    $('.tabs').addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-tab]');
      if (!b) return;
      this.tab = b.dataset.tab as Tab;
      this.armed = false;
      this.build();
    });
    this.initHandle();
    this.apply();
  }

  private get S() {
    return this.game.S;
  }

  /** 탭 내용을 새로 만든다 (탭 전환, 승진, 회귀 때) */
  build() {
    const S = this.S;
    document
      .querySelectorAll('.tabs button')
      .forEach((b) => b.setAttribute('aria-selected', String((b as HTMLElement).dataset.tab === this.tab)));
    const c = $('#tabc');
    if (this.tab === 'kitchen') {
      c.innerHTML =
        `<p class="lead">같은 일을 반복하면 손이 기억해 빨라진다. 돈으로는 도구를 바꾼다.</p>` +
        STATION_KEYS.map((k) =>
          visible(S, k)
            ? `<div class="row"><span class="ico" style="background:${STATIONS[k].color}">${STATIONS[k].short}</span><span><span class="nm">${STATIONS[k].name}</span><span class="sub" data-sk="${k}"></span><span class="mb"><i data-sb="${k}"></i></span></span><button class="buy" data-buy="${k}"></button></div>`
            : `<div class="row lock"><span class="ico" style="background:#999">?</span><span><span class="nm">???</span><span class="sub">${RANKS[STATIONS[k].rank]}이 되면 보인다</span></span><span></span></div>`,
        ).join('') +
        `<div class="row"><span class="ico" style="background:#22356a">홍보</span><span><span class="nm">동네 홍보</span><span class="sub" id="promoS"></span></span><button class="buy" data-buy="promo"></button></div>`;
    } else if (this.tab === 'lab') {
      c.innerHTML =
        `<div class="rp"><span>연구 포인트 (회귀해도 남는다)</span><b id="rpv"></b></div>` +
        RESEARCH.map(
          (r) =>
            `<div class="row"><span class="ico" style="background:#6fae2f">연</span><span><span class="nm">${r.name} <span class="sub" style="display:inline" data-rl="${r.key}"></span></span><span class="sub">${r.desc}</span></span><button class="buy" data-res="${r.key}"></button></div>`,
        ).join('');
    } else {
      c.innerHTML = `<p class="story">해고되면 자동으로 첫 출근날로 돌아간다. 벽에 막혔다면 스스로 돌아갈 수도 있다.</p><div class="rp"><span>지금 회귀하면</span><b id="gain"></b></div><div class="cols"><div class="box"><h3>처음으로</h3><ul><li>돈, 경력, 직급</li><li>도구 강화, 홍보</li><li>작업 숙련</li></ul></div><div class="box"><h3>남는 것</h3><ul><li>연구 포인트</li><li>연구한 영구 능력</li><li>회차 기록</li></ul></div></div><button id="regBtn" class="big"></button><p class="lead" id="best"></p>`;
    }
    this.update();
  }

  /** 숫자만 갱신 (0.25초마다) */
  update() {
    const S = this.S;
    const c = $('#tabc');
    if (this.tab === 'kitchen') {
      for (const k of STATION_KEYS) {
        if (!visible(S, k)) continue;
        const sk = c.querySelector<HTMLElement>(`[data-sk="${k}"]`);
        const sb = c.querySelector<HTMLElement>(`[data-sb="${k}"]`);
        const b = c.querySelector<HTMLButtonElement>(`[data-buy="${k}"]`);
        if (!sk || !sb || !b) continue;
        const l = masteryLv(S, k);
        const lo = 2 * l * l;
        const hi = nextReps(S, k);
        sk.textContent = `숙련 Lv${l} · 도구 Lv${S.tools[k]} · 1개 ${workTime(S, k, { kind: 'me' }).toFixed(1)}초 · 재고 ${S.stock[k]}`;
        sb.style.width = ((S.reps[k] - lo) / (hi - lo)) * 100 + '%';
        const cost = toolCost(S, k);
        b.textContent = '도구 ' + won(cost);
        b.disabled = S.money < cost;
      }
      $('#promoS').textContent = `Lv${S.promo} · 손님이 더 자주 온다`;
      const pb = c.querySelector<HTMLButtonElement>('[data-buy="promo"]')!;
      pb.textContent = won(promoCost(S));
      pb.disabled = S.money < promoCost(S);
    } else if (this.tab === 'lab') {
      $('#rpv').textContent = S.rp + '점';
      for (const r of RESEARCH) {
        const l = S.res[r.key];
        const b = c.querySelector<HTMLButtonElement>(`[data-res="${r.key}"]`)!;
        c.querySelector<HTMLElement>(`[data-rl="${r.key}"]`)!.textContent = 'Lv' + l;
        b.textContent = l >= RESEARCH_MAX_LV ? '최대' : researchCost(l) + '점';
        b.disabled = l >= RESEARCH_MAX_LV || S.rp < researchCost(l);
      }
    } else {
      const g = regressGain(S);
      $('#gain').textContent = '+' + g + '점';
      const b = $<HTMLButtonElement>('#regBtn');
      b.disabled = g < 1;
      b.classList.toggle('arm', this.armed);
      b.textContent = g < 1 ? '아직 손에 남을 게 없다' : this.armed ? '한 번 더 누르면 회귀' : '회귀하기';
      $('#best').textContent = `${S.loops}회차 · 이번 회차 매출 ${won(S.earned)} · 최고 ${won(Math.max(S.best, S.earned))}`;
    }
  }

  step(dt: number) {
    this.tabT += dt;
    if (this.tabT > 0.25) {
      this.tabT = 0;
      this.update();
    }
  }

  private onClick(e: Event) {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || b.disabled) return;
    const g = this.game;
    if (b.dataset.buy) {
      const k = b.dataset.buy;
      if (k === 'promo') g.buyPromo();
      else g.buyTool(k as StationKey);
    } else if (b.dataset.res) {
      g.buyResearch(b.dataset.res as ResearchKey);
    } else if (b.id === 'regBtn') {
      if (this.armed) g.regress(false);
      else {
        this.armed = true;
        setTimeout(() => (this.armed = false), 3000);
      }
    }
    this.update();
  }

  // ---------- 크기 손잡이: 1/3, 1/2, 2/3 로 맞춰진다 ----------

  private apply() {
    $('#scene').style.height = (1 - this.frac) * 100 + '%';
    savePanel(this.frac);
  }

  private initHandle() {
    const SN = [1 / 3, 1 / 2, 2 / 3];
    const near = () => SN.reduce((a, b) => (Math.abs(b - this.frac) < Math.abs(a - this.frac) ? b : a));
    const h = $('#handle');
    let y0: number | null = null;
    let moved = false;
    let f0 = 0;
    h.addEventListener('pointerdown', (e) => {
      y0 = e.clientY;
      f0 = this.frac;
      moved = false;
      h.setPointerCapture(e.pointerId);
    });
    h.addEventListener('pointermove', (e) => {
      if (y0 === null) return;
      const H = $('.app').clientHeight;
      const dy = e.clientY - y0;
      if (Math.abs(dy) > 6) moved = true;
      if (moved) {
        this.frac = Math.min(0.7, Math.max(0.3, f0 - dy / H));
        this.apply();
      }
    });
    h.addEventListener('pointerup', () => {
      if (y0 === null) return;
      if (!moved) this.frac = SN[(SN.indexOf(near()) + 1) % 3];
      else this.frac = near();
      y0 = null;
      this.apply();
    });
    h.addEventListener('keydown', (e) => {
      const i = SN.indexOf(near());
      if (e.key === 'ArrowUp') {
        this.frac = SN[Math.min(2, i + 1)];
        this.apply();
      }
      if (e.key === 'ArrowDown') {
        this.frac = SN[Math.max(0, i - 1)];
        this.apply();
      }
    });
  }
}
