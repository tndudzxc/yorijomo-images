import type { GameState } from '../core/state';
import { FLOORS } from '../data/floors';
import { fmtMoney } from './format';

/** 장면 위에 얹는 글자: 네온 간판, 층 이름표, 떠오르는 돈 */
export function renderOverlay(el: HTMLElement, s: GameState): void {
  const chips = FLOORS.map((f) => {
    const st = s.floors[f.id];
    const tail = st.locked ? ' · 잠김' : ` Lv.${st.level}${st.auto ? ' · 자동' : ''}`;
    return `<div class="chip" style="top:${f.chipTop}px">${f.label} ${f.name}${tail}</div>`;
  }).join('');
  const pops = s.pops.map((p) => `<div class="pop${p.small ? ' small' : ''}" style="left:${p.x}px;top:${p.y}px">+${fmtMoney(p.amount)}</div>`).join('');
  el.innerHTML = `<div class="neon">한입</div>${chips}${pops}`;
}
