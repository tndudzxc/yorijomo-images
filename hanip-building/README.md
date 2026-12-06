# 한입 빌딩 (가제)

제작 지시서는 `BUILD_BRIEF.md`. 지금은 **M1(정적 화면 재현)** 까지 되어 있다.

```
npm install
npm run dev      # 브라우저에서 http://localhost:5173
npm run build    # dist/ 에 배포용 파일
```

- `src/data/floors.ts` 층 정의와 장면 좌표
- `src/core/state.ts` 화면이 읽는 상태 (M1은 시안과 같은 고정 값)
- `src/render/` Phaser 장면. `paint.ts` 배경, `sprites.ts` 사람, `effects.ts` 사람 위에 겹치는 것
- `src/ui/` HTML로 그리는 HUD·이름표·패널
