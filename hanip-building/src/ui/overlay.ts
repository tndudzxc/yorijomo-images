import { openFloors } from '../core/formulas';
import type { GameState } from '../core/state';
import { FLOORS, type FloorId } from '../data/floors';

const levelOf = (s: GameState, id: FloorId): number | null => (id === 'b1' ? s.levels.b1 : id === '1f' ? s.levels.hall : null);

/** 장면 위에 얹는 층 이름표 */
export function mountOverlay(el: HTMLElement): (s: GameState) => void {
  let last = '';
  return (s) => {
    const open = openFloors(s);
    const html = FLOORS.map((f) => {
      const lv = levelOf(s, f.id);
      const tail = !open.has(f.id) ? ' · 잠김' : lv ? ` Lv.${lv}` : '';
      return `<div class="chip" style="top:${f.chipTop}px">${f.label} ${f.name}${tail}</div>`;
    }).join('');
    if (html !== last) el.innerHTML = last = html;
  };
}
