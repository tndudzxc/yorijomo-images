/** 팝업(만화 컷) 문구. 이야기 대사는 여기 모은다. */
import { RANKS } from './ranks';

export const won = (n: number) => '₩' + Math.floor(n).toLocaleString('ko-KR');

export const STORY = {
  intro: `<h2>첫 출근</h2><p>구조조정 통보를 받은 다음 달. 식자재 유통회사에 다니던 직원 A는 동네 초밥집 '한입'의 주방 막내가 됐다.</p><p class="q">"잠깐만 버티자."</p><p>직원 A는 알아서 밥을 짓고 연어를 손질해 주문을 내보낸다. 같은 일을 반복할수록 손이 기억해 빨라진다. 화면을 누르면 손을 보탤 수 있고, 아래 상태창에서 도구와 연구를 올린다.</p><p>상태창 손잡이를 끌거나 누르면 크기가 바뀐다.</p><button class="go" data-act="close">앞치마 받기</button>`,
  offline: (minutes: number, off: number) =>
    `<h2>다녀왔어요</h2><p>자리를 비운 ${minutes}분 동안 주방은 계속 돌아갔다.</p><p class="sum">벌어 둔 돈 ${won(off)}</p><button class="go" data-act="close">받기</button>`,
  promote1: `<h2>중간급 승진</h2><p class="q">"광어랑 우동 라인, 이제 네가 봐."</p><p>시야가 넓어졌다. 주방 반대편이 눈에 들어온다. 새 막내가 들어와 옆에서 손을 보탠다.</p><button class="go" data-act="close">계속</button>`,
  promote2: (goal: number) =>
    `<h2>헤드 셰프</h2><p class="q">"오늘부터 주방은 네가 맡아."</p><p>주방 전체와 각 자리의 숙련, 처리 속도가 한눈에 보인다. 이번 회차 매출 ${won(goal)}을 넘겨라.</p><button class="go" data-act="close">주방 맡기</button>`,
  regress: (forced: boolean, gain: number, rp: number, loops: number) =>
    `<h2>${forced ? '해고 통보' : '회귀'}</h2>${forced ? '<p class="q">"내일부터 안 나와도 돼."</p>' : ''}<p>눈을 떠 보니 첫 출근날 아침이다. 돈도 경력도 직급도 처음으로 돌아갔다. 손이 기억하는 것만 남았다.</p><p class="sum">연구 포인트 +${gain} · 지금 ${rp}점. 연구 탭에서 영구 능력을 올릴 수 있다.</p><button class="go" data-act="close">${loops}번째 첫 출근</button>`,
  cleared: (loops: number) =>
    `<h2>너 이제 진짜 요리사다</h2><p>마감 후, 첫날 나를 혼냈던 선배가 행주를 내려놓으며 말했다.</p><p>잠깐만 버티려고 들어온 주방이었다. ${loops}번째 첫 출근 끝에, 직원 A는 이 주방의 헤드 셰프가 됐다.</p><p class="sum">이야기는 여기까지. 주방은 계속 돌아간다.</p><button class="go" data-act="close">계속 장사하기</button>`,
  lockedStation: (rank: number) => `${RANKS[rank]}이 되면 보인다`,
};
