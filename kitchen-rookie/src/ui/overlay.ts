import { $ } from './dom';

/** 팝업(만화 컷). 떠 있는 동안 게임이 멈춘다. */
export class Overlay {
  paused = false;

  constructor() {
    $('#ov').addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('[data-act]');
      if (!b) return;
      $('#ov').hidden = true;
      this.paused = false;
    });
  }

  show(html: string) {
    $('#ovc').innerHTML = html;
    $('#ov').hidden = false;
    this.paused = true;
  }
}
