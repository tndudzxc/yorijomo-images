import Phaser from 'phaser';
import type { KitchenGame } from '../core/game';
import type { FloatKind } from '../core/events';
import type { Worker } from '../core/state';
import { masteryLv, visible, workTime } from '../core/formulas';
import { STATIONS, STATION_KEYS, PASS_X, FLOOR_Y } from '../data/stations';
import { drawBackground, drawBell, type View } from './background';
import { drawPrinter, easePaper, panicLevel } from './bill';
import { px } from './pixel';
import { STATION_ART, TEX, bakeAll } from './textures';
import { TextPool } from './textPool';

export interface SceneHooks {
  game: KitchenGame;
  isPaused: () => boolean;
  /** 매 프레임 그리기 전에 불린다 (시뮬레이션·HUD 갱신) */
  onStep: (dt: number) => void;
}

/** 직급별로 화면에 담고 싶은 월드 폭 (막내는 왼쪽만, 헤드 셰프는 전체) */
const VIEW_W = [118, 170, 315];
const FLOAT_COLOR: Record<FloatKind, string> = { tap: '#fffdf6', call: '#cfe0ff', make: '#c8f59a', money: '#ffd2a8' };

interface PersonGO {
  head: Phaser.GameObjects.Image;
  body: Phaser.GameObjects.Image;
  leg: Phaser.GameObjects.Image;
  fx: Phaser.GameObjects.Graphics;
}

/**
 * 도트 주방 장면. 월드 단위는 도트 한 칸.
 * 메인 카메라는 도트를 정수배(P)로 키워 보여 주고, 글자는 따로 UI 카메라(화면 px)에 그린다.
 */
export class KitchenScene extends Phaser.Scene {
  private hooks!: SceneHooks;
  private world!: Phaser.GameObjects.Layer;
  private ui!: Phaser.GameObjects.Layer;
  private uiCam!: Phaser.Cameras.Scene2D.Camera;
  private gBack!: Phaser.GameObjects.Graphics;
  private gStation!: Phaser.GameObjects.Graphics;
  private gDark!: Phaser.GameObjects.Graphics;
  private stationImg = new Map<string, Phaser.GameObjects.Image>();
  private people: PersonGO[] = [];
  private texts!: TextPool;

  // 화면 전용 상태 (저장하지 않는다)
  private now = 0;
  private cam = 70;
  private ding = 0;
  private paper = 0;
  private floats: { x: number; y: number; t: string; kind: FloatKind; l: number }[] = [];

  // 크기
  private CW = 0;
  private CH = 0;
  private DPR = 1;

  constructor() {
    super('kitchen');
  }

  init(hooks: SceneHooks) {
    this.hooks = hooks;
  }

  create() {
    bakeAll(this);
    this.world = this.add.layer();
    this.ui = this.add.layer();
    this.gBack = this.add.graphics().setDepth(0);
    this.world.add(this.gBack);
    for (const k of STATION_KEYS) {
      const img = this.add.image(0, 0, TEX.station(k)).setOrigin(0, 0).setDepth(1);
      this.world.add(img);
      this.stationImg.set(k, img);
    }
    this.gStation = this.add.graphics().setDepth(2);
    this.gDark = this.add.graphics().setDepth(100);
    this.world.add([this.gStation, this.gDark]);

    const main = this.cameras.main;
    main.setOrigin(0, 0).setRoundPixels(true);
    main.ignore(this.ui);
    this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height).setOrigin(0, 0);
    this.uiCam.ignore(this.world);
    this.texts = new TextPool(this, this.ui);

    const g = this.hooks.game;
    g.on('float', (x, y, t, kind) => this.floats.push({ x, y, t, kind, l: 1 }));
    g.on('served', () => (this.ding = 0.6));
    g.on('regressed', () => (this.cam = 70));

    const parent = this.game.canvas.parentElement!;
    new ResizeObserver(() => this.resize()).observe(parent);
    this.resize();

    // 웹폰트가 도착하면 글자를 다시 굽는다
    if (document.fonts) {
      Promise.all([
        document.fonts.load("400 16px 'Do Hyeon'"),
        document.fonts.load("600 12px 'Noto Sans KR'"),
      ])
        .then(() => this.texts.refresh())
        .catch(() => {});
    }
  }

  private resize() {
    const parent = this.game.canvas.parentElement!;
    this.CW = parent.clientWidth;
    this.CH = parent.clientHeight;
    this.DPR = Math.min(2, window.devicePixelRatio || 1);
    if (!this.CW || !this.CH) return;
    const W = Math.round(this.CW * this.DPR);
    const H = Math.round(this.CH * this.DPR);
    if (this.scale.width !== W || this.scale.height !== H) this.scale.resize(W, H);
    this.cameras.main.setSize(W, H);
    this.uiCam.setSize(W, H).setZoom(this.DPR);
    this.texts.resolution = this.DPR;
  }

  update(_time: number, delta: number) {
    const dt = Math.min(0.1, delta / 1000);
    this.now += dt;
    const paused = this.hooks.isPaused();
    if (!paused) {
      if (this.ding > 0) this.ding -= dt;
      this.floats.forEach((f) => (f.l -= dt));
      this.floats = this.floats.filter((f) => f.l > 0);
    }
    this.hooks.onStep(dt);
    this.draw();
  }

  private draw() {
    const { CW, CH } = this;
    if (!CW || !CH) return;
    const S = this.hooks.game.S;
    const now = this.now;

    // 시야: 직급이 오를수록 더 넓게 본다
    const P = Math.max(2, Math.floor(Math.min(CH / 104, CW / VIEW_W[S.rank])));
    const bw = Math.ceil(CW / P);
    const bh = Math.ceil(CH / P);
    const offY = bh - 100;
    const maxX = S.rank === 0 ? 162 : 312;
    const me = S.workers[0];
    let target = S.rank === 2 ? 156 : me.x;
    target = Math.max(bw / 2 - 4, Math.min(maxX - bw / 2 + 4, target));
    if (bw > maxX + 8) target = maxX / 2;
    this.cam += (target - this.cam) * 0.08;
    const camL = Math.round(this.cam - bw / 2);
    const view: View = { camL, offY, bw, bh };

    const main = this.cameras.main;
    main.setZoom(P * this.DPR);
    main.setScroll(camL, -offY);

    // 배경 + 프린터 + 종
    const g = this.gBack;
    g.clear();
    drawBackground(g, view);
    const pan = panicLevel(S);
    this.paper = easePaper(this.paper, pan);
    drawPrinter(g, pan, this.paper, now);
    drawBell(g, this.ding, now);

    // 작업대
    const gs = this.gStation;
    gs.clear();
    for (const k of STATION_KEYS) {
      const img = this.stationImg.get(k)!;
      const vis = visible(S, k);
      img.setVisible(vis);
      if (!vis) continue;
      const x = STATIONS[k].x;
      const art = STATION_ART[k];
      img.setPosition(Math.round(x + art.dx), art.y);
      const busy = S.workers.some((w) => w.task && w.task.type === 'make' && w.task.k === k && !w.walk);
      if (busy || k === 'broth') {
        for (let i = -1; i <= 1; i++)
          for (let t = 0; t < 3; t++) {
            if ((Math.floor(now * 5) + t + i) % 3 === 0) continue;
            px(gs, x + i * 4 + ((Math.floor(now * 3) + t) % 2), 52 - 12 - t * 3, 1, 2, '#ffffffcc');
          }
      }
      for (let i = 0; i < Math.min(S.stock[k], 5); i++) {
        px(gs, x - 9 + i * 4, 55, 3, 1, '#fffdf6');
        px(gs, x - 8 + i * 4, 56, 1, 1, '#c9ccd2');
      }
    }

    // 사람: 직원 A가 맨 위
    const order = S.workers.filter((w) => w.kind !== 'me').concat(S.workers.filter((w) => w.kind === 'me'));
    while (this.people.length < order.length) this.people.push(this.makePerson());
    this.people.forEach((p, i) => {
      const w = order[i];
      const on = !!w;
      p.head.setVisible(on);
      p.body.setVisible(on);
      p.leg.setVisible(on);
      p.fx.setVisible(on);
      if (w) this.drawPerson(p, w, 10 + i * 2);
    });

    // 막내 시야: 주방 오른쪽은 어둠
    const gd = this.gDark;
    gd.clear();
    if (S.rank === 0) {
      const fx = Math.round(150 - camL);
      const start = Math.max(0, fx);
      const solid = Math.max(start, fx + 15);
      if (solid < bw) px(gd, camL + solid, -offY, bw - solid, bh, '#0d1328');
      for (let xx = start; xx < Math.min(bw, fx + 15); xx++) {
        const d = xx - fx;
        const m = d < 5 ? 4 : d < 10 ? 3 : 2;
        for (let yy = 0; yy < bh; yy++) if ((xx + yy) % m === 0) px(gd, camL + xx, yy - offY, 1, 1, '#0d1328');
      }
    }

    // 글자 (화면 px)
    const sx = (wx: number) => (wx - camL) * P;
    const sy = (wy: number) => (wy + offY) * P;
    const T = this.texts;
    T.begin();
    T.draw('초밥 한입', sx(PASS_X), sy(9), Math.max(14, P * 5), '#f6f1e6', '400');
    for (const k of STATION_KEYS) {
      if (!visible(S, k)) continue;
      T.draw(`${STATIONS[k].short} ${S.stock[k]}`, sx(STATIONS[k].x), sy(65), 12, '#fff8e8');
      if (S.rank === 2)
        T.draw(`Lv${masteryLv(S, k)} · ${workTime(S, k, { kind: 'me' }).toFixed(1)}초`, sx(STATIONS[k].x), sy(36), 12, '#fff8e8');
    }
    T.draw('직원 A', sx(me.x), sy(FLOOR_Y + 9), 12, '#fffdf6');
    if (this.paper > 60) {
      const bob = Math.sin(now * 9) * 2;
      T.draw(this.paper > 95 ? '멘붕...!!' : '으아아', sx(me.x), sy(FLOOR_Y - 31) + bob, 16, '#ff8a6a', '400');
      if (this.paper > 95) T.draw('주문표가 끝도 없이 나온다', sx(90 + Math.min(40, this.paper - 52)), sy(FLOOR_Y + 15), 12, '#fffdf6');
    }
    if (S.rank === 0 && sx(170) < CW) T.draw('아직 보이지 않는다', Math.min(CW - 70, sx(200)), sy(78), 13, '#ffffffb0');
    for (const f of this.floats)
      T.draw(f.t, sx(f.x), sy(f.y) - (1 - f.l) * 28, 17, FLOAT_COLOR[f.kind], '400', Math.max(0, f.l));
    T.end();
  }

  private makePerson(): PersonGO {
    const head = this.add.image(0, 0, TEX.head(true)).setOrigin(0, 0);
    const body = this.add.image(0, 0, TEX.body(0)).setOrigin(0, 0);
    const leg = this.add.image(0, 0, TEX.leg(0)).setOrigin(0, 0);
    const fx = this.add.graphics();
    this.world.add([head, body, leg, fx]);
    return { head, body, leg, fx };
  }

  private drawPerson(p: PersonGO, w: Worker, depth: number) {
    const S = this.hooks.game.S;
    const now = this.now;
    const me = w.kind === 'me';
    const working = !!w.task && w.task.type === 'make' && !w.walk;
    const f = Math.floor(now * (w.walk ? 10 : 7)) % 2;
    const bob = w.walk ? f : working ? f : 0;
    const panic = me && this.paper > 60;
    const jit = panic && !w.walk ? (Math.floor(now * 20) % 2 ? 1 : -1) : 0;
    const x0 = w.x - 6 + jit;
    const y0 = FLOOR_Y - 17 + bob;
    const flip = w.face < 0;

    p.head.setTexture(TEX.head(me)).setPosition(Math.round(x0), y0).setFlipX(flip).setDepth(depth);
    p.body.setTexture(TEX.body(me ? S.rank : -1)).setPosition(Math.round(x0), y0 + 9).setFlipX(flip).setDepth(depth);
    p.leg.setTexture(TEX.leg(w.walk ? f : 0)).setPosition(Math.round(x0), FLOOR_Y - 3).setFlipX(flip).setDepth(depth);

    const g = p.fx;
    g.clear().setDepth(depth + 1);
    px(g, w.x - 5, FLOOR_Y, 10, 1, '#0000002a'); // 그림자
    if (panic) {
      const j = Math.floor(now * 14) % 2;
      px(g, x0 + 2, y0 + 5, 3, 3, '#fffdf6');
      px(g, x0 + 7, y0 + 5, 3, 3, '#fffdf6');
      px(g, x0 + 3 + j, y0 + 6, 1, 1, '#2a2320');
      px(g, x0 + 8 - j, y0 + 6, 1, 1, '#2a2320');
      px(g, x0 + 5, y0 + 8, 2, 1, '#2a2320');
      px(g, x0 + 11, y0 + 3 + (Math.floor(now * 8) % 4), 1, 2, '#7fd0f5');
      px(g, x0, y0 + 4 + (Math.floor(now * 7) % 4), 1, 2, '#7fd0f5');
      px(g, x0 + 1, y0 - 1, 1, 2, '#2a2320');
      px(g, x0 + 10, y0 - 1, 1, 2, '#2a2320');
    }
    if (working && w.task!.type === 'make') {
      const k = w.task!.k;
      const hx = w.face < 0 ? w.x - 9 : w.x + 6;
      px(g, hx, y0 + 10 - (f ? 1 : 0), 3, 1, '#c9ccd2'); // 칼
      const prog = Math.min(1, w.t / workTime(S, k, w));
      px(g, w.x - 6, y0 - 4, 12, 2, '#2a2f3b');
      px(g, w.x - 6, y0 - 4, Math.max(1, Math.round(12 * prog)), 2, me ? '#ff6f4a' : '#6fae2f');
    }
  }
}
