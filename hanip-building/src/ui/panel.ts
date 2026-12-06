import type { GameState } from '../core/state';
import { floorById } from '../data/floors';
import { paintFloorIcon } from '../render/paint';
import { fmtMoney } from './format';

/** 아래 패널: 탭, 층 카드, 승진 시험 버튼, 하단 메뉴 */
export function renderPanel(el: HTMLElement, s: GameState): void {
  const cards = s.cardOrder
    .map((id) => {
      const f = floorById(id);
      const st = s.floors[id];
      const btn = st.auto
        ? `<button class="btn auto" type="button">자동<small>숙련 MAX</small></button>`
        : `<button class="btn" type="button">강화<small>${fmtMoney(st.upgradeCost)}</small></button>`;
      return `<div class="card"><canvas data-icon="${id}" width="23" height="23"></canvas>
        <div><div class="nm">${f.label} ${f.name} <b>Lv.${st.level}</b></div><div class="sub">${st.note}</div>
        <div class="lv"><i style="width:${Math.round(st.progress * 100)}%"></i></div></div>${btn}</div>`;
    })
    .join('');
  el.innerHTML = `
    <div class="tabs"><span class="on">층 강화</span><span>메뉴</span><span>직원</span></div>
    ${cards}
    <button class="cta" type="button">승진 시험 보기<small>${s.examHint}</small></button>
    <div class="nav"><span class="on"><i></i>가게</span><span><i></i>직원</span><span><i></i>연구</span><span><i></i>상점</span></div>`;
  el.querySelectorAll<HTMLCanvasElement>('canvas[data-icon]').forEach((cv) => paintFloorIcon(cv.getContext('2d')!, cv.dataset.icon!));
}
