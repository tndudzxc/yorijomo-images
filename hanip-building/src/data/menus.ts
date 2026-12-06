/** 메뉴. needs 는 접시 하나에 드는 재료 수. */
export type Ingredient = 'rice' | 'salmon';

export interface MenuDef {
  id: string;
  name: string;
  needs: Record<Ingredient, number>;
  price: number;
}

/** 2F 가 열리기 전(막내 시절)에는 손질실에서 덮밥을 담아 바로 올려 보낸다. */
export const MENUS = {
  salmonDon: { id: 'salmonDon', name: '연어덮밥', needs: { rice: 2, salmon: 1 }, price: 1800 },
} satisfies Record<string, MenuDef>;

export const ingredientCount = (m: MenuDef): number => m.needs.rice + m.needs.salmon;
