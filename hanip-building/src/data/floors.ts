/** 첫 건물(일식 "초밥 한입")의 층 정의. 좌표는 195×250 장면의 도트 단위. */
export type FloorId = '4f' | '3f' | '2f' | '1f' | 'b1';

export interface FloorDef {
  id: FloorId;
  label: string;
  name: string;
  role: string;
  /** 벽 색 */
  wall: string;
  /** 방 안쪽의 위·아래 y (도트) */
  top: number;
  bottom: number;
  /** 이름표의 화면 y (CSS px) */
  chipTop: number;
}

export const SCENE = {
  width: 195,
  height: 250,
  zoom: 2,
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
  { id: 'b1', label: 'B1', name: '손질실', role: '밥 짓기, 생선 손질', wall: '#4a5468', top: 204, bottom: 242, chipTop: 408 },
];

export const floorById = (id: FloorId): FloorDef => FLOORS.find((f) => f.id === id)!;
