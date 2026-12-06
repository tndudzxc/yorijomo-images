import Phaser from 'phaser';
import { PASS_X } from '../data/stations';
import { px, sprG } from './pixel';
import { BELL, LANTERN, P_LANTERN } from './sprites';

export interface View {
  /** 화면 왼쪽 끝 월드 x (정수) */
  camL: number;
  /** 화면 위쪽 끝 = 월드 y -offY */
  offY: number;
  /** 보이는 폭·높이 (도트) */
  bw: number;
  bh: number;
}

/** 벽 타일, 노렌, 패스 창, 선반, 카운터, 바닥. */
export function drawBackground(g: Phaser.GameObjects.Graphics, v: View) {
  const { camL, offY, bw, bh } = v;
  const top = -offY;
  px(g, camL, top, bw, bh, '#e9eef0');
  // 타일 줄눈 (화면 기준 격자)
  const wallH = Math.round(52 + offY);
  for (let gx = ((-camL % 8) + 8) % 8; gx < bw; gx += 8) px(g, camL + gx, top, 1, wallH, '#d6dfe2');
  for (let gy = wallH - 8; gy >= 0; gy -= 8) px(g, camL, top + gy, bw, 1, '#d6dfe2');
  // 노렌
  px(g, camL, 0, bw, 12, '#22356a');
  px(g, camL, 12, bw, 1, '#1a2a55');
  for (let x = Math.floor(camL / 8) * 8; x < camL + bw; x += 8) {
    px(g, x + 1, 13, 6, 1, '#22356a');
    px(g, x + 2, 14, 4, 1, '#22356a');
  }
  for (let x = Math.floor(camL / 64) * 64 + 32; x < camL + bw; x += 64) px(g, x, 0, 1, 12, '#ffffff22');
  // 패스 창
  px(g, PASS_X - 18, 18, 36, 34, '#5a3c24');
  px(g, PASS_X - 16, 20, 32, 32, '#2a2f3b');
  px(g, PASS_X - 16, 24, 32, 1, '#9aa0a8');
  for (let i = 0; i < 3; i++) px(g, PASS_X - 12 + i * 9, 25, 6, 7, i === 1 ? '#fffdf6' : '#f3ead8');
  sprG(g, LANTERN, P_LANTERN, PASS_X - 32, 20);
  // 위 선반 (화면이 길 때만 보인다)
  px(g, camL, -9, bw, 2, '#8a6436');
  for (let x = Math.floor(camL / 40) * 40; x < camL + bw; x += 40) {
    px(g, x + 6, -17, 3, 8, '#3d8a3a');
    px(g, x + 7, -19, 1, 2, '#3d8a3a');
    px(g, x + 12, -15, 4, 6, '#fffdf6');
    px(g, x + 12, -13, 4, 1, '#2b4a9a');
    px(g, x + 20, -16, 5, 7, '#c2410c');
    px(g, x + 21, -18, 3, 2, '#c2410c');
    px(g, x + 28, -13, 6, 4, '#e9c792');
  }
  // 메뉴판
  px(g, PASS_X - 60, -44, 36, 22, '#3b2a1c');
  px(g, PASS_X - 58, -42, 32, 18, '#2d3a2f');
  for (let i = 0; i < 4; i++) px(g, PASS_X - 55, -39 + i * 4, i % 2 ? 18 : 24, 1, '#e9eef0');
  sprG(g, LANTERN, P_LANTERN, PASS_X + 28, 20);
  // 카운터와 바닥
  px(g, camL, 52, bw, 2, '#e9c792');
  px(g, camL, 54, bw, 6, '#c9a067');
  px(g, camL, 59, bw, 1, '#a37a40');
  px(g, camL, 60, bw, bh, '#b88b4d');
  for (let yy = 66; yy < 100; yy += 7) px(g, camL, yy, bw, 1, '#a37a40');
  for (let xx = Math.floor(camL / 24) * 24; xx < camL + bw; xx += 24)
    for (let yy = 60; yy < 100; yy += 14) px(g, xx + ((yy / 7) % 2 ? 12 : 0), yy, 1, 7, '#a37a40');
}

/** 패스 종. ding이 남아 있으면 반짝인다. */
export function drawBell(g: Phaser.GameObjects.Graphics, ding: number, now: number) {
  sprG(g, BELL, P_LANTERN, PASS_X + 10, 52 - 3);
  if (ding > 0 && Math.floor(now * 12) % 2) {
    px(g, PASS_X + 8, 45, 1, 1, '#e8b62c');
    px(g, PASS_X + 16, 45, 1, 1, '#e8b62c');
  }
}
