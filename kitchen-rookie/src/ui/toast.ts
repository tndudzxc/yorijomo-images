import { $ } from './dom';

let left = 0;

export function toast(msg: string) {
  const e = $('#toast');
  e.textContent = msg;
  e.classList.add('on');
  left = 2.8;
}

export function stepToast(dt: number) {
  if (left > 0) {
    left -= dt;
    if (left <= 0) $('#toast').classList.remove('on');
  }
}
