/**
 * 임시 도트 그림 (프로토타입 그대로). 글자 하나가 도트 한 칸, '.'은 투명.
 * 정식 도트(32~64칸 높이)가 나오면 assets/sprites/ 의 스프라이트시트로 교체한다.
 */
export type Rows = string[];
export type Palette = Record<string, string>;

export const HEAD_ME: Rows = ['...wwwwww...', '..wwwwwwww..', '..wwwwwwww..', '...gggggg...', '..hhhhhhhh..', '..hssssssh..', '..skssssks..', '..spssssps..', '...ssssss...'];
export const HEAD_HELP: Rows = ['............', '............', '..rrrrrrrr..', '.rrrrrrrrrr.', '..hhhhhhhh..', '..hssssssh..', '..skssssks..', '..spssssps..', '...ssssss...'];
export const BODY: Rows = ['..wwwwwwww..', '.swwaaaawws.', '.swaaaaaaws.', '..waaaaaaw..', '..waaaaaaw..'];
export const LEG: Rows[] = [
  ['...dd..dd...', '...dd..dd...', '..bbb..bbb..'],
  ['..dd....dd..', '..dd....dd..', '.bbb....bbb.'],
];
export const RICE: Rows = ['..gggggggggg..', '.gwwwwwwwwwwg.', '.gggggggggggg.', '.wwwwwwwwwwww.', '.wwwwkkkkwwww.', '.wwwwkrrkwwww.', '.wwwwkkkkwwww.', '.wwwwwwwwwwww.', '..wwwwwwwwww..'];
export const FISH: Rows = ['....oooooooo........', '..ooOoooOoooOoo.....', '.oooOoooOoooOooooo..', '..ooooooooooooooo...', 'nnnnnnnnnnnnnnnnnnnn', 'NNNNNNNNNNNNNNNNNNNN'];
export const POT: Rows = ['.yyyyyyyyyyyyyy.', 'mmyyyyyyyyyyyymm', '.gggggggggggggg.', '.gggggggggggggg.', '.GGGGGGGGGGGGGG.', '.gggggggggggggg.', '.gggggggggggggg.', '..gggggggggggg..'];
export const LANTERN: Rows = ['..k..', '.rrr.', 'rrrrr', 'rwwwr', 'rrrrr', '.rrr.', '..y..'];
export const BELL: Rows = ['..y..', '.yyy.', 'yyyyy'];

export const PAL: Palette = { w: '#fffdf6', g: '#d9dde3', s: '#f6cfa6', h: '#4a3326', k: '#2a2320', p: '#f59a8c', d: '#2f3544', b: '#6b4426', r: '#ff6f4a', y: '#e8b62c' };
export const P_RICE: Palette = { g: '#c9ccd2', w: '#f4f4f2', k: '#2d3340', r: '#ff5a4a' };
export const P_SALMON: Palette = { o: '#ff7448', O: '#ffd7c4', n: '#e0bd85', N: '#b88b4d' };
export const P_HALIBUT: Palette = { o: '#f8efe8', O: '#f0a690', n: '#e0bd85', N: '#b88b4d' };
export const P_BROTH: Palette = { y: '#d79a3a', m: '#545b67', g: '#7b8290', G: '#646b78' };
export const P_NOODLE: Palette = { y: '#f4e3b8', m: '#2f4a75', g: '#4b6fa5', G: '#3d5d8f' };
export const P_LANTERN: Palette = { k: '#2a2320', r: '#d8322a', w: '#fff3d6', y: '#e8b62c' };
/** 직급별 앞치마 색 (직원 A) */
export const APRON = ['#2b4a9a', '#3d8a3a', '#2a2a2a'];
/** 도우미 앞치마 색 */
export const APRON_HELPER = '#b0763a';
