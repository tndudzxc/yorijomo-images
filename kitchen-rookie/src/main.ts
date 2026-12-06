import Phaser from 'phaser';
import './style.css';
import { KitchenGame } from './core/game';
import { GOAL_EARNED } from './data/ranks';
import { STORY } from './data/story';
import { KitchenScene } from './render/KitchenScene';
import { loadGame, saveGame } from './save/save';
import { $ } from './ui/dom';
import { updateHud } from './ui/hud';
import { Overlay } from './ui/overlay';
import { Panel } from './ui/panel';
import { stepToast, toast } from './ui/toast';

// ---------- 게임 상태 ----------
const saved = loadGame();
const game = new KitchenGame(saved);
const overlay = new Overlay();
const panel = new Panel(game);

game.on('toast', toast);
game.on('promoted', (rank) => {
  panel.build();
  overlay.show(rank === 1 ? STORY.promote1 : STORY.promote2(GOAL_EARNED));
});
game.on('regressed', (forced, gain) => {
  panel.armed = false;
  panel.build();
  overlay.show(STORY.regress(forced, gain, game.S.rp, game.S.loops));
});
game.on('cleared', () => overlay.show(STORY.cleared(game.S.loops)));

// 화면 탭 = 손 보태기
$('#scene').addEventListener('pointerdown', () => {
  if (overlay.paused) return;
  game.tapHelp();
  try {
    navigator.vibrate?.(6);
  } catch {
    /* 지원 안 함 */
  }
});

// 저장: 3초마다, 그리고 화면을 떠날 때
let saveT = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveGame(game.S);
});

function step(dt: number) {
  if (!overlay.paused) {
    game.tick(dt);
    saveT += dt;
    if (saveT > 3) {
      saveT = 0;
      saveGame(game.S);
    }
  }
  stepToast(dt);
  updateHud(game);
  panel.step(dt);
}

// ---------- 시작 ----------
panel.build();
if (!saved) {
  overlay.show(STORY.intro);
} else {
  const { off, elapsed } = game.applyOffline();
  if (off > 0) overlay.show(STORY.offline(Math.round(elapsed / 60), off));
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: $('#scene'),
  width: 360,
  height: 320,
  backgroundColor: '#e9eef0',
  pixelArt: true,
  banner: false,
  scale: { mode: Phaser.Scale.NONE },
  input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  scene: [],
  callbacks: {
    postBoot: (g) => {
      g.scene.add('kitchen', KitchenScene, true, { game, isPaused: () => overlay.paused, onStep: step });
    },
  },
});
