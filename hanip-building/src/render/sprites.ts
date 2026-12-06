/**
 * 임시 캐릭터 그림 (12×14). concept/tower.html 의 FRONT, BACK 에서 시작했다.
 * 진짜 그림으로 바꿀 때는 ART_GUIDE.md 를 따른다: 같은 배율, 발바닥 중앙 기준점, 거리 기준 걷기.
 */
import { ART } from '../data/art';

export type Palette = Record<string, string>;

const mirror = (half: string[]): string[] => half.map((r) => r + [...r].reverse().join(''));

const FRONT = mirror(['..oooo', '.orrrr', 'orrrrr', 'ohhhhh', 'ohssss', 'ossess', 'ocssss', '.oosss', '.occcr', 'occaaa', 'oscaaa', '.oaaaa', '.odd..', '.ooo..']);
const BACK = mirror(['..oooo', '.orrrr', 'orrrrr', 'ohhhhh', 'ohhhhh', 'ohhhhh', 'ohhhss', '.oohhh', '.occcc', 'occccc', 'oscccc', '.occcc', '.odd..', '.ooo..']);
/** 한쪽 발을 든 걷기 자세 (임시: 두 자세 + 선 자세) */
const withFeet = (rows: string[], feet: string): string[] => [...rows.slice(0, 13), feet];

/** 프레임 이름 → 그림. 모든 프레임은 같은 크기, 같은 기준점이다. */
export const FRAMES = {
  front: FRONT,
  walkA: withFeet(FRONT, '.ooo........'),
  walkB: withFeet(FRONT, '........ooo.'),
  back: BACK,
} satisfies Record<string, string[]>;
export type FrameName = keyof typeof FRAMES;
export const FRAME_NAMES = Object.keys(FRAMES) as FrameName[];
/** 걷기 순서. 걸은 거리 ÷ ART.stepDistance 로 넘긴다. */
export const WALK_CYCLE: FrameName[] = ['walkA', 'front', 'walkB', 'front'];

/** r 두건, a 앞치마, c 옷, h 머리 */
const pal = (r: string, a: string, c = '#f4f0e6', h = '#3a2418'): Palette => ({ o: ART.outline, r, h, s: '#f6c8a0', e: ART.outline, c, a, d: '#3a3a52' });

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

/** 한 팔레트의 모든 프레임을 가로로 늘어놓은 시트를 그린다. */
export function drawSheet(c: CanvasRenderingContext2D, palette: Palette): void {
  FRAME_NAMES.forEach((name, f) =>
    FRAMES[name].forEach((row, j) =>
      [...row].forEach((ch, i) => {
        const col = palette[ch];
        if (ch !== '.' && col) {
          c.fillStyle = col;
          c.fillRect(f * ART.charW + i, j, 1, 1);
        }
      }),
    ),
  );
}
