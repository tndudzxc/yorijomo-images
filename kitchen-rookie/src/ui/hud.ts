import type { KitchenGame } from '../core/game';
import { MENUS, needKeys } from '../data/menus';
import { GOAL_EARNED, RANKS, RANK_EXP } from '../data/ranks';
import { won } from '../data/story';
import { $ } from './dom';

/** 주방 화면 위 HUD: 직급, 회차, 돈, 승진·해고 게이지, 주문표 */
export function updateHud(game: KitchenGame) {
  const S = game.S;
  $('#rank').textContent = RANKS[S.rank];
  $('#loop').textContent = S.loops + '회차';
  $('#money').textContent = won(S.money);
  if (S.rank < 2) {
    $('#lExp').textContent = '승진';
    $('#gExp').style.width =
      Math.min(100, ((S.exp - RANK_EXP[S.rank]) / (RANK_EXP[S.rank + 1] - RANK_EXP[S.rank])) * 100) + '%';
  } else {
    $('#lExp').textContent = '목표';
    $('#gExp').style.width = Math.min(100, (S.earned / GOAL_EARNED) * 100) + '%';
  }
  $('#gFire').style.width = Math.min(100, S.fire) + '%';

  const box = $('#tix');
  if (game.ticketsDirty) {
    box.innerHTML = S.tickets
      .map((t) => `<span class="tk" data-id="${t.id}"><b>${MENUS[t.mi].name}</b><s><i></i></s></span>`)
      .join('');
    game.ticketsDirty = false;
  }
  for (const t of S.tickets) {
    const e = box.querySelector<HTMLElement>(`[data-id="${t.id}"]`);
    if (!e) continue;
    const f = t.left / t.max;
    e.querySelector<HTMLElement>('i')!.style.width = f * 100 + '%';
    e.classList.toggle('h', f < 0.3);
    const m = MENUS[t.mi];
    e.classList.toggle('r', needKeys(m).every((k) => S.stock[k] >= m.need[k]!));
  }
}
