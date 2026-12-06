import { describe, expect, it } from 'vitest';
import { newGame } from './state';
import { advance, tap, upgrade } from './tick';

describe('돌아가는 건물', () => {
  it('가만히 둬도 돈이 오른다', () => {
    const s = newGame(7);
    advance(s, 120);
    expect(s.served).toBeGreaterThan(0);
    expect(s.money).toBeGreaterThan(0);
  });

  it('같은 시드면 결과가 같다', () => {
    const a = newGame(3);
    const b = newGame(3);
    advance(a, 200);
    advance(b, 200);
    expect(a.money).toBe(b.money);
    expect(a.served).toBe(b.served);
  });

  it('B1 을 강화하면 같은 시간에 더 많이 번다', () => {
    const base = newGame(5);
    const strong = newGame(5);
    strong.levels.b1 = 6;
    advance(base, 600);
    advance(strong, 600);
    expect(strong.earned).toBeGreaterThan(base.earned * 1.3);
  });

  it('접시는 정해진 한도를 넘어 쌓이지 않는다', () => {
    const s = newGame(9);
    s.levels.b1 = 20;
    for (let i = 0; i < 6000; i++) {
      advance(s, 0.05);
      expect(s.outTray).toBeLessThanOrEqual(2);
      expect(s.pass).toBeLessThanOrEqual(2);
      expect(s.stock.rice).toBeGreaterThanOrEqual(0);
      expect(s.stock.salmon).toBeGreaterThanOrEqual(0);
    }
  });

  it('탭하면 작업이 앞당겨지고, 돈이 모자라면 강화되지 않는다', () => {
    const s = newGame(1);
    advance(s, 3);
    expect(s.hero.working).toBe(true);
    const before = s.hero.progress;
    expect(tap(s)).toBe(true);
    expect(s.hero.progress).toBeGreaterThan(before);
    s.money = 0;
    expect(upgrade(s, 'b1')).toBe(false);
    s.money = 1e9;
    expect(upgrade(s, 'b1')).toBe(true);
    expect(s.levels.b1).toBe(2);
  });
});
