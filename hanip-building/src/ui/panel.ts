import { MENU, arrivalInterval, b1Speed, bottleneck, canUpgrade, liftCapacity, liftSpeed, platePrice, seatCount, upgradeCost } from '../core/formulas';
import type { GameState, UpgradeKey } from '../core/state';
import { upgrade } from '../core/tick';
import { BALANCE } from '../data/balance';
import { paintFloorIcon } from '../render/paint';
import { fmtMoney } from './format';

const CARDS: { key: UpgradeKey; title: string }[] = [
  { key: 'b1', title: 'B1 손질실' },
  { key: 'lift', title: '승강기' },
  { key: 'hall', title: '1F 홀' },
];

const x = (n: number): string => '×' + (Math.round(n * 100) / 100).toString();

function note(s: GameState, key: UpgradeKey): string {
  if (key === 'b1') return `${MENU.name} 접시당 ${fmtMoney(platePrice(s))} · 손 속도 ${x(b1Speed(s))}`;
  if (key === 'lift') return `한 번에 접시 ${liftCapacity(s)}개 · 속도 ${x(liftSpeed(s))}`;
  return `손님 ${arrivalInterval(s).toFixed(1)}초마다 · 자리 ${seatCount()}석`;
}

/** 흐름이 막힌 카드에 붙는 한마디 */
function stuck(s: GameState, key: UpgradeKey): string {
  if (bottleneck(s) !== key) return '';
  if (key === 'b1') return '주문이 밀린다';
  if (key === 'lift') return '접시가 쌓인다';
  return s.stats.passFull > 0.4 ? '홀 직원이 바쁘다' : '손님이 모자란다';
}

/** 아래 패널: 탭, 강화 카드, 승진 시험 버튼, 하단 메뉴 */
export function mountPanel(el: HTMLElement, state: GameState): (s: GameState) => void {
  el.innerHTML = `
    <div class="tabs"><span class="on">층 강화</span><span class="off">메뉴</span><span class="off">직원</span></div>
    <div class="cards">${CARDS.map(
      (c) => `<div class="card" data-card="${c.key}"><canvas data-icon="${c.key}" width="23" height="23"></canvas>
        <div><div class="nm">${c.title} <b></b><em></em></div><div class="sub"></div></div>
        <button class="btn" type="button" data-up="${c.key}">강화<small></small></button></div>`,
    ).join('')}</div>
    <button class="cta" type="button" disabled>승진 시험 보기<small>아직 준비 중 (다음 단계에서 열린다)</small></button>
    <div class="nav"><span class="on"><i></i>가게</span><span><i></i>연구</span><span><i></i>회귀</span><span><i></i>상점</span></div>`;
  el.querySelectorAll<HTMLCanvasElement>('canvas[data-icon]').forEach((cv) => paintFloorIcon(cv.getContext('2d')!, cv.dataset.icon!));

  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-up]');
    if (b && upgrade(state, b.dataset.up as UpgradeKey)) {
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
    }
  });

  const rows = CARDS.map((c) => {
    const card = el.querySelector<HTMLElement>(`[data-card="${c.key}"]`)!;
    return { key: c.key, card, lv: card.querySelector('b')!, tag: card.querySelector('em')!, sub: card.querySelector<HTMLElement>('.sub')!, btn: card.querySelector<HTMLButtonElement>('button')!, cost: card.querySelector('small')! };
  });
  const set = (n: Element, t: string) => {
    if (n.textContent !== t) n.textContent = t;
  };
  return (s) => {
    for (const r of rows) {
      const max = s.levels[r.key] >= BALANCE.upgrade.maxLevel;
      set(r.lv, 'Lv.' + s.levels[r.key]);
      set(r.tag, stuck(s, r.key));
      set(r.sub, note(s, r.key));
      set(r.cost, max ? '최대' : fmtMoney(upgradeCost(s, r.key)));
      r.btn.disabled = !canUpgrade(s, r.key);
      r.card.classList.toggle('stuck', !!r.tag.textContent);
    }
  };
}
