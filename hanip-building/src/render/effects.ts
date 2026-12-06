/** 사람 앞을 가리는 사물(레이어 순서: 캐릭터 → 앞쪽 사물). 입구 화분과 가게 앞 입간판. */
export function paintFrontProps(c: CanvasRenderingContext2D): void {
  const R = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  /* 1F 입구 화분 */
  R(54, 184, 5, 12, '#2a2038');
  for (let k = 0; k < 5; k++) R(53 + (k % 2) * 2, 180 - k * 2, 3 + (k % 2) * 2, 3, '#3aa05a');
  /* 가게 앞 입간판 */
  R(38, 160, 8, 10, '#2a2038');
  R(39, 161, 6, 8, '#ffe07a');
  R(40, 163, 4, 1, '#2a2038');
  R(40, 165, 4, 1, '#2a2038');
  R(41, 170, 2, 26, '#2a2038');
}

/** 떠오르는 돈 숫자 하나 */
export interface MoneyPop {
  x: number;
  y: number;
  text: string;
  age: number;
}
export const POP_LIFE = 1.2;
export const POP_RISE = 14;

/** 탭했을 때 튀는 반짝임 */
export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}
export const SPARK_LIFE = 0.35;
