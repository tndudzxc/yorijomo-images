/**
 * 빌지 멘붕 연출: 주문이 밀리면 벽 프린터에서 주문표가 휴지처럼 쏟아진다.
 */
import Phaser from 'phaser';
import { FLOOR_Y } from '../data/stations';
import type { State } from '../core/state';
import { px } from './pixel';

/** 지금 주방이 얼마나 밀렸는지 0~1 */
export const panicLevel = (S: State) =>
  Math.min(1, Math.max(0, ((S.tickets.length - 3) / 3) * 0.6 + ((S.fire - 35) / 65) * 0.7));

/** 쏟아진 주문표 길이(도트). 이 값으로 직원 A 멘붕 여부도 정한다. */
export function easePaper(paper: number, pan: number) {
  return paper + (pan * 110 - paper) * 0.04;
}

export function drawPrinter(g: Phaser.GameObjects.Graphics, pan: number, paper: number, now: number) {
  px(g, 84, 24, 13, 9, '#3a4152');
  px(g, 85, 25, 11, 2, '#5a6274');
  px(g, 86, 31, 9, 1, '#11151e');
  px(g, 94, 27, 1, 1, pan > 0.5 && Math.floor(now * 6) % 2 ? '#ff3b30' : '#6fae2f');
  const L = Math.round(paper);
  for (let i = 0; i < L; i++) {
    if (i < 52) {
      const wob = i > 20 ? Math.round(Math.sin(i / 6 + now * 2) * 1) : 0;
      px(g, 88 + wob, 32 + i, 4, 1, '#fffdf6');
      px(g, 91 + wob, 32 + i, 1, 1, '#d9d4c6');
      if (i % 3 === 0) px(g, 89 + wob, 32 + i, 2, 1, '#b9b4a8');
    } else {
      const j = i - 52;
      const y = FLOOR_Y + 1 + Math.round(Math.sin(j / 4) * 1.5);
      px(g, 90 + j, y, 1, 4, '#fffdf6');
      px(g, 90 + j, y + 3, 1, 1, '#d9d4c6');
      if (j % 3 === 0) px(g, 90 + j, y + 1, 1, 2, '#b9b4a8');
    }
  }
  if (L > 52) {
    const ex = 90 + L - 52;
    px(g, ex, FLOOR_Y - 1, 3, 3, '#fffdf6');
    px(g, ex + 1, FLOOR_Y, 1, 1, '#b9b4a8');
  }
}
