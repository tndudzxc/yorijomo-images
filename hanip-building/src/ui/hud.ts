import type { GameState } from '../core/state';
import { fmtMoney } from './format';

/** 위쪽: 직급·회차·승진 막대, 돈·다이아 */
export function mountHud(el: HTMLElement): (s: GameState) => void {
  el.innerHTML = `
    <div class="badge"><span data-k="rank"></span><small>중간급까지</small>
      <div class="bar"><i data-k="career"></i></div></div>
    <div class="wal">
      <div class="pill"><i class="coin"></i><span data-k="money"></span></div>
      <div class="pill"><i class="gem"></i><span data-k="gem">0</span></div>
    </div>`;
  const q = (k: string) => el.querySelector<HTMLElement>(`[data-k="${k}"]`)!;
  const rank = q('rank');
  const money = q('money');
  const career = q('career');
  let last = '';
  return (s) => {
    const text = fmtMoney(s.money);
    if (text !== last) money.textContent = last = text;
    rank.textContent = `막내 · ${s.loop}회차`;
    career.style.width = '0%';
  };
}
