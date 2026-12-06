# assets/sprites

정식 도트 스프라이트시트(직원 A, 도우미, 작업대, 소품)를 여기에 둔다.

지금은 프로토타입의 임시 그림을 `src/render/sprites.ts`의 글자 그림으로 들고 있고,
`src/render/textures.ts`가 게임 시작 때 Phaser 텍스처로 굽는다.
스프라이트시트로 바꿀 때는 `textures.ts`의 `TEX` 키 이름을 그대로 두고
`bakeAll()` 대신 `this.load.spritesheet(...)`로 같은 키에 불러오면 장면 코드는 손대지 않아도 된다.
