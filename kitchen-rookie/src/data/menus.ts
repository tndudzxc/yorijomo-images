import type { StationKey } from './stations';

export interface Menu {
  name: string;
  need: Partial<Record<StationKey, number>>;
  price: number;
  /** 열리는 직급 */
  rank: number;
}

export const MENUS: Menu[] = [
  { name: '연어초밥', need: { rice: 1, salmon: 1 }, price: 1200, rank: 0 },
  { name: '연어덮밥', need: { rice: 2, salmon: 1 }, price: 1800, rank: 0 },
  { name: '광어초밥', need: { rice: 1, halibut: 1 }, price: 1500, rank: 1 },
  { name: '우동', need: { broth: 1, noodle: 1 }, price: 1600, rank: 1 },
  { name: '모둠초밥', need: { rice: 2, salmon: 1, halibut: 1 }, price: 3600, rank: 2 },
];

export const needKeys = (m: Menu) => Object.keys(m.need) as StationKey[];
