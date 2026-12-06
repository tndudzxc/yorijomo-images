/**
 * 밸런스 상수. 프로토타입(chef-idle.html)과 같은 값이다. 전부 임시값.
 * 공식 자체는 core/formulas.ts 에 있다.
 */
export const BALANCE = {
  /** 작업 속도: 도구 Lv당 +25% */
  toolSpeedPerLv: 0.25,
  /** 작업 속도: 숙련 Lv당 +6% */
  masterySpeedPerLv: 0.06,
  /** 연구 Lv당 효과 (+15%) */
  researchPerLv: 0.15,
  /** 도우미 작업 속도 배율 */
  helperSpeed: 0.6,
  /** 도구 비용 성장률 */
  toolCostGrowth: 1.55,
  /** 홍보 비용 = promoBase × promoGrowth^Lv */
  promoBase: 800,
  promoGrowth: 1.8,
  /** 손님 대기(초) = (waitBase + 재료수 × waitPerItem) × (1 + 0.15 × 눈치) */
  waitBase: 18,
  waitPerItem: 7,
  /** 직급별 기본 주문 간격(초) */
  spawnInterval: [6, 4.4, 3.4],
  /** 홍보 Lv당 주문 간격 단축 */
  promoSpawnPerLv: 0.12,
  /** 주문 간격 랜덤 범위 (min, min+span) */
  spawnRandMin: 0.75,
  spawnRandSpan: 0.5,
  /** 동시에 걸려 있을 수 있는 주문표 수 */
  maxTickets: 6,
  /** 첫 주문까지 시간 */
  firstSpawn: 1.5,
  /** 놓친 주문 해고 게이지 */
  fireOnMiss: 14,
  /** 서빙 시 해고 게이지 감소 */
  fireOnServe: 3,
  /** 해고 게이지 자연 감소(초당) */
  fireDecay: 0.5,
  /** 서빙 경력 = expBase + round(expFast × 남은 대기 비율) */
  expBase: 8,
  expFast: 6,
  /** 회귀 연구 포인트 = floor(√(이번 회차 매출 / rpDivisor)) */
  rpDivisor: 6000,
  /** 연구 비용 = round(2 × 1.55^Lv) */
  researchCostBase: 2,
  researchCostGrowth: 1.55,
  /** 손이 기억한다: Lv당 시작 반복 횟수 */
  memRepsPerLv: 8,
  /** 오프라인 수익 = 평균 수익 × offlineRate × 비운 시간 */
  offlineRate: 0.3,
  /** 오프라인 기본 한도(초), 연구 Lv당 같은 만큼 추가 */
  offlineCapSec: 3600,
  /** 이보다 짧게 비우면 오프라인 수익 없음(초) */
  offlineMinSec: 60,
  /** 탭 = 손 보태기: 현재 작업 진행 +22% */
  tapBoost: 0.22,
  /** 할 일 없을 때 탭하면 다음 주문이 이만큼 빨리 온다(초) */
  tapSpawn: 0.4,
  /** 이동 속도 (도트/초) */
  walkMe: 75,
  walkHelper: 62,
  /** 미리 준비하는 재고 기준 */
  prepStock: 2,
} as const;
