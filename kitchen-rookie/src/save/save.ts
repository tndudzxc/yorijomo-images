import type { State } from '../core/state';

/** 프로토타입과 같은 키를 써서 기존 진행 상황을 그대로 이어받는다. */
export const SAVE_KEY = 'chefIdlePx1';
export const PANEL_KEY = 'chefIdlePanel';
/**
 * 저장 형식 버전. 형식을 바꾸면 올리고 migrate()에 변환을 추가한다.
 * 0 = 프로토타입(버전 필드 없음), 1 = 이 프로젝트 첫 버전 (형식은 같음)
 */
export const SAVE_VERSION = 1;

type Saved = State & { ver?: number; cam?: number; ding?: number; paper?: number };

function migrate(d: Saved): State | null {
  if (!d || !Array.isArray(d.workers)) return null;
  const ver = d.ver ?? 0;
  if (ver > SAVE_VERSION) return null; // 더 새 버전의 저장 — 건드리지 않는다
  // v0 → v1: 화면 전용 값(cam, ding, paper)은 상태에서 뺐다
  delete d.cam;
  delete d.ding;
  delete d.paper;
  delete d.ver;
  return d;
}

export function loadGame(): State | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveGame(S: State) {
  S.saved = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...S, ver: SAVE_VERSION }));
  } catch {
    /* 저장 공간 없음 등 — 무시 */
  }
}

export function loadPanel(): number | null {
  try {
    const p = Number(localStorage.getItem(PANEL_KEY));
    return p > 0.3 && p < 0.7 ? p : null;
  } catch {
    return null;
  }
}

export function savePanel(f: number) {
  try {
    localStorage.setItem(PANEL_KEY, String(f));
  } catch {
    /* 무시 */
  }
}
