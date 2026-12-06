import Phaser from 'phaser';

/**
 * 화면 좌표(CSS px) 글자. 매 프레임 begin() 후 draw()를 부르고 end()로 남은 것을 숨긴다.
 * 같은 순서로 부르면 같은 글자 객체를 재사용해서 다시 굽는 일이 적다.
 */
export class TextPool {
  private items: { t: Phaser.GameObjects.Text; key: string }[] = [];
  private i = 0;
  resolution = 1;

  constructor(
    private scene: Phaser.Scene,
    private layer: Phaser.GameObjects.Layer,
  ) {}

  begin() {
    this.i = 0;
  }

  /** 캔버스 fillText처럼 (x, y)가 글자 가운데 아래 기준선이다. font '400'이면 Do Hyeon. */
  draw(text: string, x: number, y: number, size: number, color: string, font?: '400', alpha = 1) {
    let it = this.items[this.i++];
    if (!it) {
      const t = this.scene.add.text(0, 0, '', {}).setOrigin(0.5, 0);
      this.layer.add(t);
      it = { t, key: '' };
      this.items.push(it);
    }
    const key = `${size}|${color}|${font ?? ''}|${this.resolution}`;
    if (it.key !== key) {
      it.t.setStyle({
        fontFamily: font ? "'Do Hyeon', sans-serif" : "'Noto Sans KR', sans-serif",
        fontStyle: font ? 'normal' : '600',
        fontSize: size + 'px',
        color,
        stroke: '#00000066',
        strokeThickness: 3,
      });
      it.t.setResolution(this.resolution);
      it.key = key;
    }
    if (it.t.text !== text) it.t.setText(text);
    const m = it.t.getTextMetrics();
    it.t.setPosition(x, y - m.ascent - 1.5).setAlpha(alpha).setVisible(true);
  }

  end() {
    for (let j = this.i; j < this.items.length; j++) this.items[j].t.setVisible(false);
  }

  /** 웹폰트가 늦게 도착하면 전부 다시 굽는다. */
  refresh() {
    for (const it of this.items) it.key = '';
  }
}
