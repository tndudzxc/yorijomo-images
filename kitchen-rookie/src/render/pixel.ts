import Phaser from 'phaser';
import type { Palette, Rows } from './sprites';

const cache = new Map<string, [number, number]>();
/** '#rrggbb' / '#rrggbbaa' → [색, 알파] */
export function rgba(hex: string): [number, number] {
  let v = cache.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1, 7), 16);
    const a = hex.length > 7 ? parseInt(hex.slice(7, 9), 16) / 255 : 1;
    v = [n, a];
    cache.set(hex, v);
  }
  return v;
}

/** 월드(도트) 좌표에 사각형을 찍는 도우미. 좌표는 반올림해서 도트에 맞춘다. */
export function px(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, c: string) {
  const [n, a] = rgba(c);
  g.fillStyle(n, a);
  g.fillRect(Math.round(x), Math.round(y), w, h);
}

/** 작은 글자 그림을 그래픽스에 바로 찍는다 (텍스처로 굽기엔 작은 배경 소품용). */
export function sprG(g: Phaser.GameObjects.Graphics, rows: Rows, pal: Palette, x: number, y: number) {
  const X0 = Math.round(x);
  const Y0 = Math.round(y);
  for (let j = 0; j < rows.length; j++) {
    const r = rows[j];
    for (let i = 0; i < r.length; i++) {
      const c = r[i];
      if (c === '.') continue;
      px(g, X0 + i, Y0 + j, 1, 1, pal[c]);
    }
  }
}
