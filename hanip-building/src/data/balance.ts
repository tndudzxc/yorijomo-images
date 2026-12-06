/**
 * 게임의 모든 수치. 전부 임시값이다. 고칠 때는 이 파일만 고친다.
 * 초기값은 reference/HANDOFF-old.md 의 공식에서 가져왔다.
 */
export const BALANCE = {
  /** 탭 한 번: 주인공의 지금 작업 진행 +22% */
  tapBoost: 0.22,
  /** 탭을 받아 주는 최소 간격(초) */
  tapMinInterval: 0.07,

  /** 걷는 속도 (도트/초) */
  walkSpeed: 34,
  customerWalkSpeed: 26,

  /** 작업 시간(초) */
  workTime: { rice: 2.4, salmon: 3.0, plate: 1.2 },
  /** 재료를 미리 쌓아 두는 한도 */
  stockCap: 4,
  /** B1 개수대에 올려 둘 수 있는 완성 접시 수 */
  outTrayCap: 2,
  /** 1F 선반에 올려 둘 수 있는 접시 수 */
  passCap: 2,

  upgrade: {
    /** 강화 비용 = 기본 × growth^(Lv-1) */
    growth: 1.55,
    base: { b1: 2000, lift: 1500, hall: 2500 },
    maxLevel: 50,
  },
  /** B1: Lv 하나마다 작업 속도 +25%, 걸음 +8%, 접시 값 +10% */
  b1SpeedPerLevel: 0.25,
  b1WalkPerLevel: 0.08,
  pricePerLevel: 0.1,

  lift: {
    /** 한 층을 오르내리는 시간(초) */
    travelTime: 2.4,
    loadTime: 0.5,
    /** Lv 하나마다 속도 +20% */
    speedPerLevel: 0.2,
    /** 이 Lv 마다 한 번에 싣는 접시 +1 */
    capacityEvery: 5,
  },

  hall: {
    /** 손님이 오는 간격(초) = base ÷ (1 + perLevel×(Lv-1)) × 랜덤(jitter) */
    arrivalBase: 6,
    arrivalPerLevel: 0.12,
    arrivalJitter: [0.75, 1.25],
    queueMax: 3,
    eatTime: 3.5,
    /** 손님이 자리에서 기다려 주는 시간(초) = base + 재료 수 × perIngredient */
    patienceBase: 18,
    patiencePerIngredient: 7,
    /** Lv 하나마다 홀 직원 걸음 +8% */
    waiterSpeedPerLevel: 0.08,
  },

  startMoney: 0,
} as const;
