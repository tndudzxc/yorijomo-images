import Phaser from 'phaser';
import { openFloors, patience } from '../core/formulas';
import type { Customer, GameState, Mover } from '../core/state';
import { advance, tap } from '../core/tick';
import { ART } from '../data/art';
import { LAYOUT, SCENE, floorById } from '../data/floors';
import { fmtMoney } from '../ui/format';
import { POP_LIFE, POP_RISE, SPARK_LIFE, paintFrontProps, type MoneyPop, type Spark } from './effects';
import { paintBackground } from './paint';
import { drawText, textWidth } from './pixelfont';
import { FRAME_NAMES, PALETTES, WALK_CYCLE, drawSheet, type FrameName, type PaletteKey } from './sprites';

const B1 = floorById('b1');
const HALL = floorById('1f');
const hex = (c: string): number => parseInt(c.slice(1), 16);

/**
 * 건물 단면 장면. 논리 해상도 그대로 그리고 정수 배율로만 확대한다.
 * 레이어: 배경 → 뒤쪽 사물(접시·승강기) → 사람 → 든 물건 → 앞쪽 사물 → 효과.
 */
export class BuildingScene extends Phaser.Scene {
  private back!: Phaser.GameObjects.Graphics;
  private carry!: Phaser.GameObjects.Graphics;
  private fx!: Phaser.GameObjects.Graphics;
  private people = new Map<string, Phaser.GameObjects.Image>();
  private pops: MoneyPop[] = [];
  private sparks: Spark[] = [];
  private openKey = '';
  private fxSeed = 12345;

  constructor(private readonly state: GameState) {
    super('building');
  }

  create(): void {
    // 장면 폭(195)이 홀수라서, 카메라 기준점이 가운데면 반올림 때문에 전체가 한 칸 밀린다.
    this.cameras.main.setOrigin(0, 0);

    this.textures.createCanvas('bg', SCENE.width, SCENE.height);
    this.add.image(0, 0, 'bg').setOrigin(0).setDepth(0);
    this.back = this.add.graphics().setDepth(5);
    this.carry = this.add.graphics().setDepth(15);
    const front = this.textures.createCanvas('front', SCENE.width, SCENE.height)!;
    paintFrontProps(front.getContext());
    front.refresh();
    this.add.image(0, 0, 'front').setOrigin(0).setDepth(20);
    this.fx = this.add.graphics().setDepth(30);

    for (const key of Object.keys(PALETTES) as PaletteKey[]) {
      const tex = this.textures.createCanvas(`char-${key}`, ART.charW * FRAME_NAMES.length, ART.charH)!;
      drawSheet(tex.getContext(), PALETTES[key]);
      FRAME_NAMES.forEach((name, i) => tex.add(name, 0, i * ART.charW, 0, ART.charW, ART.charH));
      tex.refresh();
    }

    this.input.on('pointerdown', () => tap(this.state));
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.1, deltaMs / 1000);
    advance(this.state, dt);
    this.syncBackground();
    this.drainEvents();
    this.drawBack();
    this.syncPeople();
    this.drawFx(dt);
  }

  /** 열린 층이 바뀌면 배경을 다시 그린다. */
  private syncBackground(): void {
    const open = openFloors(this.state);
    const key = [...open].join(',');
    if (key === this.openKey) return;
    this.openKey = key;
    const tex = this.textures.get('bg') as Phaser.Textures.CanvasTexture;
    paintBackground(tex.getContext(), open);
    tex.refresh();
  }

  private drainEvents(): void {
    for (const e of this.state.events) {
      if (e.type === 'pay') {
        const text = '+' + fmtMoney(e.amount);
        this.pops.push({ x: Math.round(e.x - textWidth(text) / 2), y: HALL.bottom - 24, text, age: 0 });
      } else if (e.type === 'tap') {
        for (let i = 0; i < 4; i++) this.sparks.push({ x: e.x, y: B1.bottom - 16, vx: (this.rand() - 0.5) * 50, vy: -20 - this.rand() * 30, age: 0 });
      }
    }
    this.state.events.length = 0;
  }

  /** 효과용 난수. 시드를 고정해 같은 입력이면 같은 모양이 나온다. */
  private rand(): number {
    this.fxSeed = (this.fxSeed * 16807) % 2147483647;
    return this.fxSeed / 2147483647;
  }

  private rect(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, col: string, alpha = 1): void {
    g.fillStyle(hex(col), alpha);
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }

  private dish(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    this.rect(g, x, y, 8, 3, '#f4f0e6');
    this.rect(g, x, y + 2, 8, 1, '#c8c0b0');
    this.rect(g, x + 1, y - 1, 6, 1, '#ff7448');
    this.rect(g, x + 2, y - 1, 1, 1, '#ffb098');
  }

  /** 접시, 재료 재고, 승강기 받침 */
  private drawBack(): void {
    const s = this.state;
    const g = this.back;
    g.clear();
    /* B1: 재료 재고 */
    this.rect(g, 101, B1.bottom - 23, 22, 1, '#8a8a9c');
    for (let i = 0; i < s.stock.rice; i++) {
      this.rect(g, 102 + i * 5, B1.bottom - 26, 4, 3, '#f4f0e6');
      this.rect(g, 102 + i * 5, B1.bottom - 24, 4, 1, '#3a5ab0');
    }
    for (let i = 0; i < s.stock.salmon; i++) {
      this.rect(g, 61 + i * 6, B1.bottom - 5, 4, 2, '#ff8a4a');
      this.rect(g, 61 + i * 6, B1.bottom - 5, 4, 1, '#ffc0a0');
    }
    /* B1: 개수대 위의 완성 접시 */
    for (let i = 0; i < s.outTray; i++) this.dish(g, 148 + i * 9, B1.bottom - 17);
    /* 승강기 */
    const from = B1.bottom - LAYOUT.lift.trayOffset;
    const to = HALL.bottom - LAYOUT.lift.trayOffset;
    const ty = Math.round(from + (to - from) * s.lift.pos);
    this.rect(g, 171, ty - 10, 1, 10, '#8a8a9c');
    this.rect(g, 184, ty - 10, 1, 10, '#8a8a9c');
    this.rect(g, 171, ty, 14, 2, '#c8c8d4');
    for (let i = 0; i < s.lift.load; i++) this.dish(g, 174, ty - 3 - i * 4);
    /* 1F: 선반의 접시, 먹는 손님 앞의 접시 */
    for (let i = 0; i < s.pass; i++) this.dish(g, 153, HALL.bottom - 15 - i * 4);
    for (const c of s.customers) {
      if (c.phase !== 'eating') continue;
      const seat = LAYOUT.hall.seats[c.seat];
      this.dish(g, seat.dishX, seat.dishY);
    }
  }

  private person(id: string, palette: PaletteKey): Phaser.GameObjects.Image {
    let img = this.people.get(id);
    if (!img) {
      img = this.add.image(0, 0, `char-${palette}`, 'front').setOrigin(ART.pivot.x, ART.pivot.y).setDepth(10);
      this.people.set(id, img);
    }
    return img;
  }

  private walkFrame(m: Mover): FrameName {
    return m.moving ? WALK_CYCLE[Math.floor(m.walked / ART.stepDistance) % WALK_CYCLE.length] : 'front';
  }

  private syncPeople(): void {
    const s = this.state;
    const alive = new Set<string>(['hero', 'waiter']);

    const h = s.hero;
    const bob = h.working && Math.floor(s.time * 6) % 2 ? 1 : 0;
    this.person('hero', 'hero')
      .setFrame(h.working ? 'back' : this.walkFrame(h))
      .setPosition(Math.round(h.x), B1.bottom + bob);

    this.person('waiter', 'waiter').setFrame(this.walkFrame(s.waiter)).setPosition(Math.round(s.waiter.x), HALL.bottom);

    for (const c of s.customers) {
      const id = 'c' + c.id;
      alive.add(id);
      const seated = c.phase === 'waiting' || c.phase === 'eating';
      const seat = seated ? LAYOUT.hall.seats[c.seat] : null;
      this.person(id, `cust${c.look}` as PaletteKey)
        .setFrame(seat ? seat.pose : this.walkFrame(c))
        .setPosition(Math.round(c.x), HALL.bottom - (seat ? seat.lift : 0))
        .setDepth(seat ? 9 : 10);
    }
    for (const [id, img] of this.people) {
      if (alive.has(id)) continue;
      img.destroy();
      this.people.delete(id);
    }
  }

  /** 손님 머리 위 주문 말풍선. 오래 기다릴수록 붉어진다. */
  private orderBubble(c: Customer): void {
    const g = this.fx;
    const seat = LAYOUT.hall.seats[c.seat];
    const x = Math.round(c.x) - 4;
    const y = HALL.bottom - seat.lift - ART.charH - 8;
    const late = c.wait / patience();
    const col = late > 0.75 ? '#ff8a8a' : late > 0.5 ? '#ffe0a0' : '#fff8e8';
    this.rect(g, x, y, 8, 6, ART.outline);
    this.rect(g, x + 1, y + 1, 6, 4, col);
    this.rect(g, x + 3, y + 6, 2, 1, ART.outline);
    this.rect(g, x + 2, y + 3, 4, 1, '#f4f0e6');
    this.rect(g, x + 2, y + 2, 4, 1, '#ff7448');
  }

  private drawFx(dt: number): void {
    const s = this.state;
    const g = this.fx;
    g.clear();

    /* 손님: 주문 말풍선, 화난 표시 */
    for (const c of s.customers) {
      if (c.phase === 'waiting') this.orderBubble(c);
      if (c.phase === 'leaving' && c.angry) {
        const x = Math.round(c.x) + 3;
        const y = HALL.bottom - ART.charH - 4;
        this.rect(g, x, y, 1, 3, '#ff3a3a');
        this.rect(g, x - 1, y + 1, 3, 1, '#ff3a3a');
      }
    }

    /* 홀 직원이 든 접시 */
    this.carry.clear();
    if (s.waiter.carrying) this.dish(this.carry, Math.round(s.waiter.x) - 4, HALL.bottom - ART.charH - 4);

    /* 주인공: 머리 위 표식과 작업 막대 */
    const hx = Math.round(s.hero.x);
    const top = B1.bottom - ART.charH;
    if (s.hero.working) {
      this.rect(g, hx - 7, top - 6, 14, 4, ART.outline);
      this.rect(g, hx - 6, top - 5, Math.max(1, Math.round(12 * s.hero.progress)), 2, '#ff6f4a');
    }
    const my = top - (s.hero.working ? 12 : 7) + (Math.floor(s.time * 3) % 2);
    this.rect(g, hx - 3, my - 1, 7, 1, ART.outline);
    this.rect(g, hx - 3, my, 7, 1, '#ffe07a');
    this.rect(g, hx - 2, my + 1, 5, 1, '#ffe07a');
    this.rect(g, hx - 1, my + 2, 3, 1, '#f2a83a');
    this.rect(g, hx, my + 3, 1, 1, '#f2a83a');

    /* 탭 반짝임 */
    for (const p of this.sparks) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      this.rect(g, p.x, p.y, 1, 1, p.age < SPARK_LIFE / 2 ? '#ffffff' : '#fff2a8');
    }
    this.sparks = this.sparks.filter((p) => p.age < SPARK_LIFE);

    /* 떠오르는 돈 */
    for (const p of this.pops) {
      p.age += dt;
      const y = Math.round(p.y - (p.age / POP_LIFE) * POP_RISE);
      drawText(p.text, p.x, y + 1, (x, yy) => this.rect(g, x, yy, 1, 1, '#7a4a10'));
      drawText(p.text, p.x + 1, y, (x, yy) => this.rect(g, x, yy, 1, 1, '#7a4a10'));
      drawText(p.text, p.x, y, (x, yy) => this.rect(g, x, yy, 1, 1, '#ffe07a'));
    }
    this.pops = this.pops.filter((p) => p.age < POP_LIFE);
  }
}
