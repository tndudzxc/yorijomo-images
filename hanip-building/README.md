# 한입 빌딩 (가제)

제작 지시서는 `BUILD_BRIEF.md`, 도트 리소스 규칙은 `ART_GUIDE.md`. 지금은 **M2(돌아가는 건물)** 까지 되어 있다.

M2: B1 손질실과 1F 홀만 열린 상태에서 재료 → 연어덮밥 → 승강기 → 손님 → 돈이 흐른다. 강화 카드 세 장(B1, 승강기, 1F)이 작동한다. 저장은 아직 없다(M4).

```
npm install
npm run dev      # 브라우저에서 http://localhost:5173
npm run build    # dist/ 에 배포용 파일
npm test         # 게임 로직 테스트 (화면 없이 돈다)
```

- `src/data/` 모든 수치. `balance.ts`(밸런스), `art.ts`(도트 기준값), `floors.ts`(층·자리 좌표), `menus.ts`
- `src/core/` 게임 로직. 화면 없이 돌아간다. `tick.ts`(한 걸음), `workers.ts`(사람들의 판단), `formulas.ts`(공식)
- `src/render/` Phaser 장면. `paint.ts` 배경, `sprites.ts` 사람, `effects.ts` 앞쪽 사물·효과, `pixelfont.ts` 숫자
- `src/ui/` HTML로 그리는 HUD·이름표·패널
