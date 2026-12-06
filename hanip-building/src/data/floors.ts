/** 첫 건물(일식 "초밥 한입")의 층 정의. 좌표는 장면의 도트 단위. */
import { ART } from './art';

export type FloorId = '4f' | '3f' | '2f' | '1f' | 'b1';

export interface FloorDef {
  id: FloorId;
  label: string;
  name: string;
  role: string;
  /** 벽 색 */
  wall: string;
  /** 방 안쪽의 위·아래 y (도트). 사람의 발은 bottom 에 닿는다. */
  top: number;
  bottom: number;
  /** 이름표의 화면 y (CSS px) */
  chipTop: number;
}

export const SCENE = {
  width: ART.width,
  height: ART.height,
  zoom: ART.zoom,
  /** 건물 왼쪽·오른쪽 벽 x */
  left: 50,
  right: 190,
} as const;

/** 위층부터 아래층 순서 */
export const FLOORS: FloorDef[] = [
  { id: '4f', label: '4F', name: '헤드 셰프 층', role: '주방 지침 카드로 전체 배율을 바꾼다', wall: '#1c1e38', top: 36, bottom: 72, chipTop: 76 },
  { id: '3f', label: '3F', name: '우동 화로', role: '우동을 만든다', wall: '#b8583e', top: 76, bottom: 112, chipTop: 156 },
  { id: '2f', label: '2F', name: '초밥 카운터', role: '재료로 초밥을 완성한다', wall: '#2e6a78', top: 116, bottom: 152, chipTop: 236 },
  { id: '1f', label: '1F', name: '홀', role: '손님이 주문하고, 먹고, 돈을 낸다', wall: '#c88a4a', top: 156, bottom: 196, chipTop: 316 },
  { id: 'b1', label: 'B1', name: '손질실', role: '밥 짓기, 생선 손질, 덮밥 담기', wall: '#4a5468', top: 204, bottom: 242, chipTop: 408 },
];

export const floorById = (id: FloorId): FloorDef => FLOORS.find((f) => f.id === id)!;

/**
 * 사람이 서는 자리. x 는 발바닥 중앙의 도트 좌표다.
 * 걷는 거리가 곧 시간이라서 게임 로직도 이 값을 쓴다.
 */
export const LAYOUT = {
  b1: {
    /** 작업대: 연어 손질(수조 앞), 밥 짓기(쌀 포대 옆), 덮밥 담기(개수대 옆) */
    stations: { salmon: 76, rice: 128, plate: 141 },
    heroStart: 128,
  },
  hall: {
    /** 손님 자리. pose 는 앉았을 때 보이는 방향, lift 는 발 위치를 위로 올리는 도트 수 */
    seats: [
      { x: 64, pose: 'back', lift: 0, dishX: 64, dishY: 184 },
      { x: 84, pose: 'front', lift: 2, dishX: 75, dishY: 184 },
      { x: 108, pose: 'back', lift: 0, dishX: 108, dishY: 183 },
    ] as const,
    waiterHome: 146,
    /** 승강기에서 올라온 접시를 받는 선반 앞 */
    passX: 150,
  },
  street: {
    /** 줄 서는 자리 (앞에서부터) */
    queue: [39, 26, 13],
    spawnX: -10,
    exitX: -10,
  },
  lift: {
    /** 접시 받침의 y: 층 바닥에서 12도트 위 */
    trayOffset: 12,
  },
} as const;
