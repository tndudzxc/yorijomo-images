import Phaser from 'phaser';
import { STATION_KEYS, type StationKey } from '../data/stations';
import {
  APRON, APRON_HELPER, BODY, FISH, HEAD_HELP, HEAD_ME, LEG, PAL, POT, P_BROTH, P_HALIBUT, P_NOODLE, P_RICE, P_SALMON, RICE,
  type Palette, type Rows,
} from './sprites';

/** 글자 그림을 Phaser 텍스처로 굽는다. */
function bake(scene: Phaser.Scene, key: string, rows: Rows, pal: Palette) {
  if (scene.textures.exists(key)) return;
  const w = rows[0].length;
  const h = rows.length;
  const tex = scene.textures.createCanvas(key, w, h)!;
  const ctx = tex.getContext();
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const c = rows[j][i];
      if (c === '.') continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i, j, 1, 1);
    }
  }
  tex.refresh();
}

export const TEX = {
  station: (k: StationKey) => 'st_' + k,
  head: (me: boolean) => (me ? 'head_me' : 'head_help'),
  /** rank: 직원 A의 직급(앞치마 색), helper면 -1 */
  body: (rank: number) => (rank < 0 ? 'body_help' : 'body_me_' + rank),
  leg: (frame: number) => 'leg_' + frame,
};

/** 작업대 그림의 원점 보정 (작업대 x 기준) */
export const STATION_ART: Record<StationKey, { rows: Rows; pal: Palette; dx: number; y: number }> = {
  rice: { rows: RICE, pal: P_RICE, dx: -7, y: 52 - 9 },
  salmon: { rows: FISH, pal: P_SALMON, dx: -10, y: 52 - 6 },
  halibut: { rows: FISH, pal: P_HALIBUT, dx: -10, y: 52 - 6 },
  broth: { rows: POT, pal: P_BROTH, dx: -8, y: 52 - 8 },
  noodle: { rows: POT, pal: P_NOODLE, dx: -8, y: 52 - 8 },
};

export function bakeAll(scene: Phaser.Scene) {
  for (const k of STATION_KEYS) bake(scene, TEX.station(k), STATION_ART[k].rows, STATION_ART[k].pal);
  bake(scene, TEX.head(true), HEAD_ME, PAL);
  bake(scene, TEX.head(false), HEAD_HELP, PAL);
  APRON.forEach((a, r) => bake(scene, TEX.body(r), BODY, { ...PAL, a }));
  bake(scene, TEX.body(-1), BODY, { ...PAL, a: APRON_HELPER });
  LEG.forEach((rows, f) => bake(scene, TEX.leg(f), rows, PAL));
}
