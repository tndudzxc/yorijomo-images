/** 시뮬레이션이 화면 쪽에 알리는 일들. core는 DOM/Phaser를 모른다. */
export interface GameEvents {
  /** 짧은 알림 */
  toast: (msg: string) => void;
  /** 월드 좌표에 떠오르는 글자. color는 종류 표시용 (ink / call / make / money) */
  float: (x: number, y: number, text: string, kind: FloatKind) => void;
  /** 서빙 완료 (종 울리기) */
  served: () => void;
  promoted: (rank: number) => void;
  regressed: (forced: boolean, gain: number) => void;
  /** 헤드 셰프 목표 매출 달성 (엔딩) */
  cleared: () => void;
}

export type FloatKind = 'tap' | 'call' | 'make' | 'money';

type Listeners = { [K in keyof GameEvents]: GameEvents[K][] };

export class Emitter {
  private ls: Listeners = { toast: [], float: [], served: [], promoted: [], regressed: [], cleared: [] };
  on<K extends keyof GameEvents>(k: K, fn: GameEvents[K]) {
    this.ls[k].push(fn);
  }
  emit<K extends keyof GameEvents>(k: K, ...args: Parameters<GameEvents[K]>) {
    for (const fn of this.ls[k]) (fn as (...a: Parameters<GameEvents[K]>) => void)(...args);
  }
}
