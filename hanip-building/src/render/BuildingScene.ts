import Phaser from 'phaser';
import { SCENE } from '../data/floors';
import { paintOverlay } from './effects';
import { paintBackground } from './paint';
import { CHAR_H, CHAR_W, MOCK_ACTORS, PALETTES, drawChar, type PaletteKey, type Pose } from './sprites';

/** 건물 단면 장면. 195×250 도트를 정수 배율로만 확대한다. */
export class BuildingScene extends Phaser.Scene {
  constructor() {
    super('building');
  }

  create(): void {
    // 장면 폭(195)이 홀수라서, 카메라 기준점이 가운데면 반올림 때문에 전체가 한 칸 밀린다.
    this.cameras.main.setOrigin(0, 0);
    this.canvasTexture('bg', SCENE.width, SCENE.height, paintBackground);
    this.add.image(0, 0, 'bg').setOrigin(0);

    for (const a of MOCK_ACTORS) this.add.image(a.x, a.y, this.charTexture(a.pose, a.palette)).setOrigin(0);

    this.canvasTexture('overlay', SCENE.width, SCENE.height, paintOverlay);
    this.add.image(0, 0, 'overlay').setOrigin(0);
  }

  private canvasTexture(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void): void {
    const tex = this.textures.createCanvas(key, w, h)!;
    paint(tex.getContext());
    tex.refresh();
  }

  private charTexture(pose: Pose, palette: PaletteKey): string {
    const key = `char-${pose}-${palette}`;
    if (!this.textures.exists(key)) this.canvasTexture(key, CHAR_W, CHAR_H, (c) => drawChar(c, pose, PALETTES[palette]));
    return key;
  }
}
