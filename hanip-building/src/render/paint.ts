/**
 * 건물 장면의 임시 그림. concept/tower.html 의 그리기 코드를 순서 그대로 옮겼다.
 * (난수 순서가 같아야 별·창문 위치가 시안과 같아진다.)
 * 사람은 여기서 그리지 않는다. 사람은 BuildingScene 이 따로 올린다.
 */
import { FLOORS, SCENE, type FloorId } from '../data/floors';

type Ctx = CanvasRenderingContext2D;

const mix = (a: string, b: string, t: number): string => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

function tools(c: Ctx) {
  const R = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  /** 체크무늬로 흩뿌린 빛 번짐 */
  const glow = (x: number, y: number, r: number, col: string, a: number) => {
    for (let yy = -r; yy <= r; yy++)
      for (let xx = -r; xx <= r; xx++) {
        const d = Math.hypot(xx, yy) / r;
        if (d > 1) continue;
        const v = (1 - d) * (1 - d) * a;
        c.globalAlpha = Math.min(1, (x + xx + y + yy) & 1 ? v : v * 0.7);
        c.fillStyle = col;
        c.fillRect(x + xx, y + yy, 1, 1);
      }
    c.globalAlpha = 1;
  };
  return { R, glow };
}

/**
 * 배경 전체: 하늘, 거리, 건물, 층마다의 가구, 승강기 통로.
 * open 에 없는 층은 잠긴 층(어두운 남색 + 자물쇠)으로 그린다.
 * 사람·접시·승강기 받침처럼 움직이는 것은 그리지 않는다.
 */
export function paintBackground(c: Ctx, open: ReadonlySet<FloorId>): void {
  c.clearRect(0, 0, SCENE.width, SCENE.height);
  const { R, glow } = tools(c);
  const BW = SCENE.width;
  const X0 = SCENE.left;
  const X1 = SCENE.right;
  const FL = FLOORS.map((f) => [f.top, f.bottom] as const);
  let sd = 5;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  /* 하늘 */
  for (let y = 0; y < 200; y++) {
    const t = Math.pow(y / 200, 1.5);
    let col = mix('#1e2458', '#f48a5c', t);
    if (y > 150) col = mix(col, '#ffc27a', (y - 150) / 90);
    R(0, y, BW, 1, col);
    if (y % 2) for (let x = y % 4 ? 0 : 2; x < BW; x += 4) R(x, y, 1, 1, mix(col, '#1e2458', 0.12));
  }
  for (let i = 0; i < 40; i++) {
    const x = (rnd() * BW) | 0;
    const y = (rnd() * 90) | 0;
    R(x, y, 1, 1, rnd() < 0.3 ? '#ffffff' : '#c8c8ff');
  }
  c.fillStyle = '#fff2c8';
  c.beginPath();
  c.arc(24, 58, 9, 0, 7);
  c.fill();
  glow(24, 58, 22, '#fff2c8', 0.35);
  R(20, 54, 3, 2, '#e8d8a8');
  R(26, 60, 2, 2, '#e8d8a8');
  R(22, 62, 2, 1, '#e8d8a8');
  for (const [x, y, w, h] of [[0, 96, 40, 5], [8, 104, 34, 3], [2, 128, 24, 4]]) {
    R(x, y, w, h, '#f8a88a');
    R(x + 3, y - 2, w - 10, 2, '#f8a88a');
    R(x, y + h - 1, w, 1, '#e88a78');
  }
  /* 먼 건물 */
  [[0, 150, 14], [12, 138, 10], [20, 158, 12], [30, 144, 12], [40, 162, 12]].forEach(([x, y, w], i) => {
    R(x, y, w, 200 - y, i % 2 ? '#3a3068' : '#44387a');
    for (let yy = y + 3; yy < 194; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) if (rnd() < 0.45) R(xx, yy, 2, 2, rnd() < 0.7 ? '#ffd27a' : '#ff9a8a');
  });

  /* 땅과 땅속 */
  R(0, 196, BW, 4, '#4a4460');
  R(0, 196, BW, 1, '#6a6488');
  R(0, 200, BW, 50, '#5c3c2c');
  for (let i = 0; i < 160; i++) {
    const x = (rnd() * BW) | 0;
    const y = (201 + rnd() * 49) | 0;
    R(x, y, 2 + ((rnd() * 3) | 0), 1, rnd() < 0.5 ? '#4a2e20' : '#6e4a36');
  }
  for (const [x, y] of [[8, 214], [30, 232], [18, 244], [38, 208]]) {
    R(x, y, 5, 3, '#8a8a96');
    R(x, y, 5, 1, '#a8a8b4');
  }
  R(12, 226, 8, 2, '#e8e0d0');
  R(11, 225, 2, 4, '#e8e0d0');
  R(19, 225, 2, 4, '#e8e0d0');

  /* 건물 뼈대 */
  R(X0 - 2, 32, X1 - X0 + 4, 214, '#2a2038');
  FLOORS.forEach((f) => {
    R(X0 + 2, f.top, X1 - X0 - 4, f.bottom - f.top, f.wall);
    R(X0 + 2, f.bottom, X1 - X0 - 4, 4, '#7a4e34');
    R(X0 + 2, f.bottom, X1 - X0 - 4, 1, '#a8724a');
  });
  R(X0, 196, X1 - X0, 8, '#3a3048');
  /* 옥상 */
  R(X0 - 4, 30, X1 - X0 + 8, 4, '#7a4e34');
  R(X0 - 4, 30, X1 - X0 + 8, 1, '#a8724a');
  R(X0 - 4, 26, 3, 5, '#7a4e34');
  R(X1 + 1, 26, 3, 5, '#7a4e34');
  R(152, 10, 22, 18, '#3a9aa8');
  R(152, 10, 22, 2, '#6ad0d8');
  R(152, 18, 22, 1, '#2a7a88');
  R(172, 10, 2, 18, '#2a7a88');
  R(155, 28, 2, 3, '#2a2038');
  R(169, 28, 2, 3, '#2a2038');
  R(160, 6, 6, 4, '#3a9aa8');
  R(68, 22, 16, 8, '#c8c8d4');
  R(68, 22, 16, 1, '#ececf4');
  for (let i = 0; i < 4; i++) R(70 + i * 3, 24, 2, 4, '#7a7a8a');
  R(92, 8, 54, 22, '#1a1226');
  R(94, 10, 50, 18, '#2a1a3a');
  R(94, 10, 50, 1, '#ff5a8a');
  R(94, 27, 50, 1, '#ff5a8a');
  R(94, 10, 1, 18, '#ff5a8a');
  R(143, 10, 1, 18, '#ff5a8a');
  glow(119, 19, 34, '#ff5a8a', 0.45);
  paintNeonText(R);
  R(100, 30, 2, 2, '#1a1226');
  R(136, 30, 2, 2, '#1a1226');
  /* 옥상에서 가로등까지 꼬마전구 */
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const x = X0 - 2 - t * 36;
    const y = 34 + t * 108 + Math.sin(t * Math.PI) * 14;
    R(x, y, 1, 1, '#1a1226');
    if (i % 3 === 1) {
      const col = ['#ffd27a', '#ff7a8a', '#7ad8ff', '#a8f08a'][i % 4];
      R(x - 1, y + 1, 2, 3, col);
      glow(Math.round(x), Math.round(y + 2), 6, col, 0.6);
    }
  }

  /* 잠긴 층 */
  const lockedFloor = (t: number, bm: number) => {
    R(X0 + 2, t, X1 - X0 - 4, bm - t, '#1c1e38');
    for (let y = t; y < bm; y++) for (let x = X0 + 2; x < X1 - 2; x++) if ((x + y) % 2 === 0) R(x, y, 1, 1, '#14162c');
    R(70, t + 8, 40, 6, '#2a2c50');
    R(76, t + 14, 28, 4, '#2a2c50');
    R(64, bm - 14, 52, 14, '#2a2c50');
    R(124, bm - 20, 22, 20, '#2a2c50');
    R(128, bm - 26, 14, 6, '#2a2c50');
    const lx = 104;
    const ly = t + 12;
    R(lx, ly + 5, 12, 10, '#e8b62c');
    R(lx, ly + 5, 12, 1, '#ffe07a');
    R(lx + 11, ly + 5, 1, 10, '#b8861a');
    R(lx + 2, ly, 8, 6, '#c8c8d4');
    R(lx + 4, ly + 2, 4, 4, '#1c1e38');
    R(lx + 5, ly + 8, 2, 4, '#3a2408');
    glow(lx + 6, ly + 8, 16, '#ffe07a', 0.3);
  };
  FLOORS.forEach((f) => {
    if (!open.has(f.id)) lockedFloor(f.top, f.bottom);
  });

  /* 3F: 우동 화로 */
  if (open.has('3f')) {
    const [t, bm] = FL[1];
    for (let y = t + 2; y < bm; y += 6)
      for (let x = X0 + 2 + (((y / 6) | 0) % 2 ? 0 : 5); x < X1 - 2; x += 10) {
        R(x, y, 9, 5, '#c2603f');
        R(x, y, 9, 1, '#d87858');
      }
    R(56, t + 16, 14, 14, '#2a2038');
    c.fillStyle = '#f48a5c';
    c.beginPath();
    c.arc(63, t + 23, 5, 0, 7);
    c.fill();
    R(62, t + 18, 1, 10, '#2a2038');
    R(58, t + 22, 10, 1, '#2a2038');
    R(78, t + 14, 44, 2, '#5a3020');
    [80, 88, 96, 104, 112].forEach((x, i) => {
      R(x, t + 8, 6, 6, i % 2 ? '#f4f0e6' : '#3a6ab0');
      R(x, t + 8, 6, 1, '#ffffff');
    });
    for (let i = 0; i < 5; i++) R(126 + i * 4, t + 4, 1, 14 + (i % 2) * 3, '#f4e3b8');
    R(124, t + 3, 22, 2, '#5a3020');
    R(82, bm - 8, 40, 8, '#3a3048');
    R(82, bm - 8, 40, 1, '#5a5070');
    glow(102, bm - 9, 12, '#ff8a3a', 0.9);
    R(92, bm - 10, 20, 2, '#ff9a3a');
    R(96, bm - 11, 12, 1, '#ffe07a');
    R(88, bm - 26, 28, 16, '#6a6a7c');
    R(88, bm - 26, 28, 2, '#f4d68a');
    R(88, bm - 26, 1, 16, '#9a9aac');
    R(115, bm - 26, 1, 16, '#4a4a5c');
    R(85, bm - 22, 3, 3, '#4a4a5c');
    R(116, bm - 22, 3, 3, '#4a4a5c');
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 12; i++)
        if ((i + k) % 2) {
          c.globalAlpha = 0.6 * (1 - i / 12);
          R(94 + k * 8 + Math.round(Math.sin(i / 2 + k) * 1.5), bm - 28 - i, 2, 1, '#ffffff');
          c.globalAlpha = 1;
        }
    glow(63, t + 23, 10, '#ffc27a', 0.3);
  }

  /* 2F: 초밥 카운터 */
  if (open.has('2f')) {
    const [t, bm] = FL[2];
    for (let y = t + 3; y < bm - 4; y += 6)
      for (let x = X0 + 4 + (((y / 6) | 0) % 2 ? 3 : 0); x < X1 - 2; x += 6) {
        R(x, y, 4, 1, '#3a8090');
        R(x + 1, y - 1, 2, 1, '#3a8090');
      }
    [72, 82, 92, 102].forEach((x, i) => {
      R(x, t + 12, 7, 13, i === 2 ? '#f8b8a8' : '#f4e4b8');
      R(x, t + 12, 7, 1, '#ffffff');
      for (let k = 0; k < 3; k++) R(x + 3, t + 14 + k * 3, 1, 2, '#2a2038');
      R(x + 2, t + 22, 3, 2, '#c83a2a');
    });
    R(118, t + 3, 1, 5, '#1a1226');
    R(113, t + 8, 11, 13, '#e8483a');
    R(112, t + 10, 13, 9, '#e8483a');
    for (let k = 0; k < 3; k++) R(112, t + 11 + k * 3, 13, 1, '#b82e24');
    R(116, t + 11, 5, 7, '#ffc27a');
    R(114, t + 7, 9, 2, '#1a1226');
    R(114, t + 21, 9, 2, '#1a1226');
    glow(118, t + 14, 20, '#ffb060', 0.6);
    R(64, bm - 12, 84, 3, '#f4dca8');
    R(64, bm - 12, 84, 1, '#fff4d0');
    R(66, bm - 9, 80, 9, '#a86a3a');
    for (let x = 66; x < 146; x += 10) R(x, bm - 9, 1, 9, '#7a4a26');
    R(70, bm - 19, 26, 7, '#d8f4ff40');
    R(70, bm - 19, 26, 1, '#ecfcff');
    R(70, bm - 19, 1, 7, '#ecfcffa0');
    for (const [x, col] of [[72, '#ff7448'], [78, '#e83a3a'], [84, '#f6efe8'], [90, '#ffb84a']] as const) {
      R(x, bm - 15, 5, 3, col);
      R(x, bm - 15, 5, 1, mix(col, '#ffffff', 0.5));
    }
    R(126, bm - 14, 18, 2, '#c8a068');
    R(128, bm - 17, 12, 3, '#ff7448');
    R(128, bm - 17, 12, 1, '#ffa888');
    for (let i = 0; i < 3; i++) R(130 + i * 4, bm - 16, 1, 2, '#ffd0b8');
  }

  /* 1F: 홀 */
  if (open.has('1f')) {
    const [t, bm] = FL[3];
    for (let x = X0 + 2; x < X1 - 2; x += 7) {
      R(x, t, 7, bm - t, ((x / 7) | 0) % 2 ? '#c88a4a' : '#bc8044');
      R(x, t, 1, bm - t, '#a06a34');
    }
    R(X0 - 2, bm - 30, 4, 30, '#f48a5c');
    R(X0 - 2, bm - 30, 4, 1, '#7a4e34');
    for (let i = 0; i < 3; i++) {
      R(X0 - 6 + i * 5, bm - 31, 4, 12, '#2a3a8a');
      R(X0 - 6 + i * 5, bm - 31, 1, 12, '#4a5ab0');
    }
    R(X0 - 8, bm - 33, 18, 2, '#7a4e34');
    R(88, t + 3, 1, 5, '#1a1226');
    R(83, t + 8, 11, 13, '#e8483a');
    R(82, t + 10, 13, 9, '#e8483a');
    for (let k = 0; k < 3; k++) R(82, t + 11 + k * 3, 13, 1, '#b82e24');
    R(86, t + 11, 5, 7, '#ffc27a');
    R(84, t + 7, 9, 2, '#1a1226');
    R(84, t + 21, 9, 2, '#1a1226');
    glow(88, t + 14, 22, '#ffb060', 0.6);
    R(62, bm - 9, 24, 2, '#f4dca8');
    R(72, bm - 7, 3, 7, '#7a4a26');
    R(104, bm - 10, 30, 2, '#f4dca8');
    R(116, bm - 8, 3, 8, '#7a4a26');
    /* 승강기 옆 선반: 올라온 접시를 잠깐 올려 둔다 */
    R(151, bm - 12, 12, 2, '#c8a068');
    R(151, bm - 12, 12, 1, '#e8c890');
    R(161, bm - 10, 2, 10, '#7a4a26');
  }

  /* B1: 손질실 */
  if (open.has('b1')) {
    const [t, bm] = FL[4];
    for (let y = t; y < bm; y += 8)
      for (let x = X0 + 2; x < X1 - 2; x += 8) {
        R(x, y, 8, 8, ((x / 8 + y / 8) | 0) % 2 ? '#4a5468' : '#505a70');
        R(x, y, 8, 1, '#3a4254');
        R(x, y, 1, 8, '#3a4254');
      }
    R(X0 + 2, t + 3, X1 - X0 - 24, 2, '#8a8a9c');
    R(X0 + 2, t + 3, X1 - X0 - 24, 1, '#b4b4c4');
    for (const x of [70, 110, 140]) R(x, t + 2, 3, 4, '#6a6a7c');
    const tx = 58;
    const ty = t + 10;
    R(tx - 1, ty - 1, 38, 22, '#1a1226');
    for (let y = 0; y < 20; y++) R(tx, ty + y, 36, 1, mix('#6ad8f0', '#1a5a88', y / 20));
    for (let x = 0; x < 36; x += 2) R(tx + x, ty + 18 - (x % 4 ? 0 : 1), 2, 2, '#d8c48a');
    for (const [x, y, col] of [[tx + 5, ty + 5, '#ff8a4a'], [tx + 20, ty + 9, '#e8e8f4'], [tx + 12, ty + 13, '#ffb840']] as const) {
      R(x, y, 5, 3, col);
      R(x - 2, y, 2, 3, col);
      R(x + 3, y, 1, 1, '#101018');
      R(x, y, 5, 1, mix(col, '#ffffff', 0.4));
    }
    R(tx, ty, 36, 1, '#d8f8ff');
    glow(tx + 18, ty + 10, 26, '#6ad8f0', 0.35);
    R(tx - 1, ty + 21, 38, bm - ty - 21, '#3a4254');
    for (const [x, y] of [[102, bm - 10], [112, bm - 10], [107, bm - 18]]) {
      R(x, y, 10, 9, '#e8dcc0');
      R(x, y, 10, 1, '#fff4d8');
      R(x + 3, y + 3, 4, 3, '#c83a2a');
      R(x + 9, y, 1, 9, '#c8b89a');
    }
    R(146, bm - 14, 20, 3, '#b4b4c4');
    R(148, bm - 11, 16, 11, '#6a6a7c');
    R(154, bm - 20, 2, 6, '#b4b4c4');
    R(152, bm - 21, 6, 2, '#b4b4c4');
    R(155, bm - 14, 1, 3, '#6ad8f0');
  }

  /* 승강기 통로와 접시 */
  R(170, 36, 16, 206, '#221a30');
  R(170, 36, 1, 206, '#4a3e60');
  R(185, 36, 1, 206, '#4a3e60');
  for (let y = 40; y < 240; y += 6) R(177, y, 2, 3, '#3a3048');
  FL.forEach(([, bm]) => R(170, bm, 16, 4, '#3a3048'));

  /* 거리: 가로등, 말풍선, 고양이, 옆 건물 */
  R(13, 142, 2, 54, '#2a2038');
  R(9, 140, 10, 3, '#2a2038');
  R(11, 143, 6, 5, '#ffe9a8');
  glow(14, 146, 22, '#ffd27a', 0.55);
  R(0, 188, 5, 8, '#2a2038');
  R(1, 184, 3, 4, '#2a2038');
  R(0, 183, 1, 2, '#2a2038');
  R(4, 183, 1, 2, '#2a2038');
  R(1, 186, 1, 1, '#ffe07a');
  R(3, 186, 1, 1, '#ffe07a');
  R(191, 60, 4, 136, '#2a2450');
  for (let y = 66; y < 190; y += 9) R(192, y, 2, 4, rnd() < 0.6 ? '#ffd27a' : '#1a1226');
}

/** 층 카드의 23×23 아이콘 */
export function paintFloorIcon(c: Ctx, id: string): void {
  const r = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  if (id === 'lift') {
    r(0, 0, 23, 23, '#221a30');
    r(3, 0, 1, 23, '#4a3e60');
    r(19, 0, 1, 23, '#4a3e60');
    r(11, 2, 1, 8, '#3a3048');
    r(5, 15, 13, 2, '#c8c8d4');
    r(7, 12, 9, 3, '#f4f0e6');
    r(8, 11, 7, 1, '#ff7448');
    r(10, 19, 3, 1, '#ffe07a');
    r(11, 20, 1, 1, '#ffe07a');
  } else if (id === 'hall') {
    r(0, 0, 23, 23, '#c88a4a');
    for (let i = 0; i < 23; i += 6) r(i, 0, 1, 23, '#a06a34');
    r(3, 14, 17, 2, '#f4dca8');
    r(10, 16, 3, 7, '#7a4a26');
    r(6, 11, 8, 3, '#f4f0e6');
    r(7, 10, 6, 1, '#ff7448');
    r(9, 2, 5, 6, '#e8483a');
    r(10, 3, 3, 4, '#ffc27a');
  } else if (id === '2f') {
    r(0, 0, 23, 23, '#2e6a78');
    r(3, 13, 17, 3, '#3a2418');
    r(4, 10, 6, 3, '#f4f0e6');
    r(4, 8, 6, 2, '#ff7448');
    r(4, 8, 6, 1, '#ffb098');
    r(13, 10, 6, 3, '#f4f0e6');
    r(13, 8, 6, 2, '#e83a3a');
    r(13, 8, 6, 1, '#ff8a80');
  } else if (id === '3f') {
    r(0, 0, 23, 23, '#b8583e');
    r(4, 9, 15, 9, '#6a6a7c');
    r(4, 9, 15, 2, '#f4d68a');
    r(2, 11, 2, 2, '#4a4a5c');
    r(19, 11, 2, 2, '#4a4a5c');
    r(7, 19, 9, 1, '#ff9a3a');
    r(7, 4, 1, 4, '#ffffffa0');
    r(11, 2, 1, 5, '#ffffffa0');
    r(15, 4, 1, 4, '#ffffffa0');
  } else {
    r(0, 0, 23, 23, '#4a5468');
    for (let y = 0; y < 13; y++) r(3, 5 + y, 17, 1, mix('#6ad8f0', '#1a5a88', y / 13));
    r(3, 16, 17, 2, '#d8c48a');
    r(7, 9, 5, 3, '#ff8a4a');
    r(5, 9, 2, 3, '#ff8a4a');
    r(13, 12, 4, 2, '#e8e8f4');
    r(3, 5, 17, 1, '#d8f8ff');
  }
}

/** 네온 간판 글자 "한입". 장면과 같은 크기의 도트로 찍는다. */
const NEON = [
  ['...#.....#.', '.#####...#.', '.........#.', '..###....##', '.#...#...#.', '..###....#.', '.........#.', '.#.........', '.#.........', '.#########.'],
  ['..###....#.', '.#...#...#.', '.#...#...#.', '..###....#.', '.........#.', '...........', '.#......#..', '.########..', '.#......#..', '.########..'],
];
function paintNeonText(R: (x: number, y: number, w: number, h: number, col: string) => void): void {
  NEON.forEach((glyph, g) => {
    const ox = 105 + g * 17;
    glyph.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch !== '#') return;
        R(ox + i, 15 + j, 1, 1, '#ff8ab0');
        R(ox + i, 14 + j, 1, 1, '#ffffff');
      }),
    );
  });
}
