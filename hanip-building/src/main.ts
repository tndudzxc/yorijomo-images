import Phaser from 'phaser';
import { newGame } from './core/state';
import { ART } from './data/art';
import { BuildingScene } from './render/BuildingScene';
import './style.css';
import { mountHud } from './ui/hud';
import { mountOverlay } from './ui/overlay';
import { mountPanel } from './ui/panel';

const state = newGame(Date.now() % 100000);

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: ART.width,
  height: ART.height,
  zoom: ART.zoom,
  pixelArt: true,
  backgroundColor: '#14122a',
  banner: false,
  audio: { noAudio: true },
  scene: [new BuildingScene(state)],
});

const updaters = [mountOverlay(document.getElementById('overlay')!), mountHud(document.getElementById('hud')!), mountPanel(document.getElementById('panel')!, state)];
const refresh = () => updaters.forEach((u) => u(state));
refresh();
setInterval(refresh, 150);

// 확인용: 브라우저 콘솔에서 상태를 들여다볼 수 있다.
(window as unknown as { __state: unknown }).__state = state;
