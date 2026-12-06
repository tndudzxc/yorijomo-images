/** 시드가 같으면 같은 순서로 나오는 난수. 테스트와 재현을 위해 Math.random 대신 쓴다. */
export function nextRandom(state: { seed: number }): number {
  let t = (state.seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
