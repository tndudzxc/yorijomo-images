import type { GameState } from '../core/state';
import { fmtMoney } from './format';

/** 위쪽: 직급·회차·승진 막대, 돈·다이아 */
export function renderHud(el: HTMLElement, s: GameState): void {
  el.innerHTML = `
    <div class="badge">${s.rank} · ${s.loop}회차<small>${s.nextRank}까지</small>
      <div class="bar"><i style="width:${Math.round(s.career * 100)}%"></i></div></div>
    <div class="wal">
      <div class="pill"><i class="coin"></i>${fmtMoney(s.money)}</div>
      <div class="pill"><i class="gem"></i>${fmtMoney(s.diamonds)}</div>
    </div>`;
}
