/** 12×14 캐릭터. concept/tower.html 의 FRONT, BACK 을 그대로 옮겼다. */
export type Palette = Record<string, string>;

const mirror = (half: string[]): string[] => half.map((r) => r + [...r].reverse().join(''));

export const FRONT = mirror(['..oooo', '.orrrr', 'orrrrr', 'ohhhhh', 'ohssss', 'ossess', 'ocssss', '.oosss', '.occcr', 'occaaa', 'oscaaa', '.oaaaa', '.odd..', '.ooo..']);
export const BACK = mirror(['..oooo', '.orrrr', 'orrrrr', 'ohhhhh', 'ohhhhh', 'ohhhhh', 'ohhhss', '.oohhh', '.occcc', 'occccc', 'oscccc', '.occcc', '.odd..', '.ooo..']);

/** r 두건, a 앞치마, c 옷, h 머리 */
const pal = (r: string, a: string, c = '#f4f0e6', h = '#3a2418'): Palette => ({ o: '#1a1226', r, h, s: '#f6c8a0', e: '#1a1226', c, a, d: '#3a3a52' });

export const PALETTES = {
  /** 주인공 직원 A: 빨간 두건 */
  hero: pal('#e0483a', '#3a5ab0'),
  /** 도우미: 파란 두건 */
  helper: pal('#3a8ad8', '#e8a03a', '#f4f0e6', '#6a3a22'),
  /** 자동화된 층의 직원: 흰 두건 */
  auto: pal('#f4f0e6', '#5fba7a'),
  /** 홀 직원: 초록 두건 */
  waiter: pal('#5fba7a', '#2a2450', '#f4f0e6', '#2a1a16'),
  cust0: pal('#f2c23a', '#c84a6a', '#c84a6a', '#f2c23a'),
  cust1: pal('#3a2418', '#4a8ac8', '#4a8ac8'),
  cust2: pal('#8a4a2a', '#6aba6a', '#6aba6a', '#8a4a2a'),
  cust3: pal('#d8d0e0', '#8a6ad8', '#8a6ad8', '#d8d0e0'),
} satisfies Record<string, Palette>;

export type PaletteKey = keyof typeof PALETTES;
export type Pose = 'front' | 'back';

export const CHAR_W = 12;
export const CHAR_H = 14;

export function drawChar(c: CanvasRenderingContext2D, pose: Pose, palette: Palette, x = 0, y = 0): void {
  const rows = pose === 'front' ? FRONT : BACK;
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const col = palette[ch];
      if (ch !== '.' && col) {
        c.fillStyle = col;
        c.fillRect(x + i, y + j, 1, 1);
      }
    }),
  );
}

export interface Actor {
  pose: Pose;
  palette: PaletteKey;
  x: number;
  y: number;
}

/** tower.png 에 서 있는 사람들 (도트 좌표, 왼쪽 위 기준) */
export const MOCK_ACTORS: Actor[] = [
  { pose: 'front', palette: 'helper', x: 128, y: 98 },
  { pose: 'front', palette: 'hero', x: 104, y: 126 },
  { pose: 'back', palette: 'cust1', x: 58, y: 182 },
  { pose: 'front', palette: 'cust2', x: 78, y: 180 },
  { pose: 'back', palette: 'cust3', x: 102, y: 182 },
  { pose: 'front', palette: 'waiter', x: 140, y: 182 },
  { pose: 'front', palette: 'auto', x: 128, y: 228 },
  { pose: 'front', palette: 'cust0', x: 6, y: 182 },
  { pose: 'front', palette: 'cust3', x: 20, y: 183 },
  { pose: 'back', palette: 'cust2', x: 33, y: 182 },
];
