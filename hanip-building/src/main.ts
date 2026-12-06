import Phaser from 'phaser';
import { mockState } from './core/state';
import { SCENE } from './data/floors';
import { BuildingScene } from './render/BuildingScene';
import './style.css';
import { renderHud } from './ui/hud';
import { renderOverlay } from './ui/overlay';
import { renderPanel } from './ui/panel';

const state = mockState();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: SCENE.width,
  height: SCENE.height,
  zoom: SCENE.zoom,
  pixelArt: true,
  backgroundColor: '#14122a',
  banner: false,
  audio: { noAudio: true },
  scene: [BuildingScene],
});

renderOverlay(document.getElementById('overlay')!, state);
renderHud(document.getElementById('hud')!, state);
renderPanel(document.getElementById('panel')!, state);
