import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ItemDesc, rarities, Realm } from '../../types';
import Prando from 'prando';
import { uncutStones } from '../../data/items/uncutStones';
import stone1 from '../../assets/item/uncutStone/stone (1).png';
import stone2 from '../../assets/item/uncutStone/stone (2).png';
import stone3 from '../../assets/item/uncutStone/stone (3).png';
import stone4 from '../../assets/item/uncutStone/stone (4).png';
import stone5 from '../../assets/item/uncutStone/stone (5).png';
import stone6 from '../../assets/item/uncutStone/stone (6).png';
import stone7 from '../../assets/item/uncutStone/stone (7).png';
import stone8 from '../../assets/item/uncutStone/stone (8).png';
import stone9 from '../../assets/item/uncutStone/stone (9).png';
import stone10 from '../../assets/item/uncutStone/stone (10).png';
import stone11 from '../../assets/item/uncutStone/stone (11).png';
import stone12 from '../../assets/item/uncutStone/stone (12).png';
import stone13 from '../../assets/item/uncutStone/stone (13).png';
import stone14 from '../../assets/item/uncutStone/stone (14).png';
import stone15 from '../../assets/item/uncutStone/stone (15).png';
import stone16 from '../../assets/item/uncutStone/stone (16).png';
import stone17 from '../../assets/item/uncutStone/stone (17).png';
import stone18 from '../../assets/item/uncutStone/stone (18).png';
import stone19 from '../../assets/item/uncutStone/stone (19).png';
import stone20 from '../../assets/item/uncutStone/stone (20).png';
import stone21 from '../../assets/item/uncutStone/stone (21).png';
import { auctionCharacters } from '../../data/auction/characters/characters';
import { StoneCuttingState } from '../../types/reduxState';

const stoneImages = [
  stone1,
  stone2,
  stone3,
  stone4,
  stone5,
  stone6,
  stone7,
  stone8,
  stone9,
  stone10,
  stone11,
  stone12,
  stone13,
  stone14,
  stone15,
  stone16,
  stone17,
  stone18,
  stone19,
  stone20,
  stone21,
];

const initialState: StoneCuttingState = {
  uncutStones: [],
  participants: [],
  turn: 0,
  abilityPower: 0,
  canUseAbility: false,
  isCutting: false,
  realm: 'mundane',
  gainedItems: [],
  stonesBoughtForFree: 0,
};

export const initStoneCutting = (
  state: StoneCuttingState,
  realm: Realm,
  discount?: number,
  freeCount?: number,
  minimumCuts?: number,
) => {
  const rng = new Prando(realm + Date.now());
  const totalValue = rng.nextInt(15, 50);

  const realmPool = uncutStones[realm]!;
  const availableStones = realmPool.items.filter(
    (e) => rarities.indexOf(e.rarity) < rarities.indexOf('incandescent'),
  );

  let remainingValue = totalValue;
  const items: ItemDesc[] = [];
  for (let i = 0; i < 18; i++) {
    const item = availableStones[rng.nextInt(0, availableStones.length - 1)];
    items.push(item);

    remainingValue -= rarities.indexOf(item.rarity) + 1;
    if (remainingValue <= 0) {
      break;
    }
  }

  while (items.length < 18) {
    const item = realmPool.fallback[rng.nextInt(0, realmPool.fallback.length - 1)];
    items.push(item);
  }

  state.uncutStones = [];

  const images = [...stoneImages];

  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 4; y++) {
      if (
        (x === 0 && y === 0) ||
        (x === 4 && y === 3) ||
        (x === 4 && y === 0) ||
        (x === 0 && y === 3)
      ) {
        continue;
      }

      const itemIndex = rng.nextInt(0, items.length - 1);
      const item = items[itemIndex];
      items.splice(itemIndex, 1);

      const imageIndex = rng.nextInt(0, images.length - 1);
      const image = images[imageIndex];
      images.splice(imageIndex, 1);

      state.uncutStones.push({
        item,
        image,
        id: `${x}-${y}`,
        position: { x, y },
        isUnveiled: false,
        rotation: rng.nextInt(-30, 30),
        isFlipped: rng.nextBoolean(),
      });
    }
  }

  state.participants = [];

  const participantImages = auctionCharacters.map((e) => e.image);
  for (let i = 0; i < 2; i++) {
    const imageIndex = rng.nextInt(0, participantImages.length - 1);
    const image = participantImages[imageIndex];
    participantImages.splice(imageIndex, 1);

    state.participants.push({ image });
  }

  state.turn = 0;
  state.isCutting = true;
  state.canUseAbility = true;
  state.abilityPower = 5;
  state.realm = realm;
  state.gainedItems = [];
  state.discountPercentage = discount;
  state.freeCount = freeCount;
  state.stonesBoughtForFree = 0;
  state.minimumCuts = minimumCuts;
};

const stoneCuttingSlice = createSlice({
  name: 'stoneCutting',
  initialState,
  reducers: {
    updateStoneCutting: (state, action: PayloadAction<StoneCuttingState>) => {
      state.uncutStones = action.payload.uncutStones;
      state.participants = action.payload.participants;
      state.turn = action.payload.turn;
      state.isCutting = action.payload.isCutting;
      state.canUseAbility = action.payload.canUseAbility;
      state.abilityPower = action.payload.abilityPower;
      state.realm = action.payload.realm;
      state.gainedItems = action.payload.gainedItems;
      state.eventStateSnapshot = action.payload.eventStateSnapshot;
      state.discountPercentage = action.payload.discountPercentage;
      state.freeCount = action.payload.freeCount;
      state.stonesBoughtForFree = action.payload.stonesBoughtForFree;
      state.minimumCuts = action.payload.minimumCuts;
    },
    cleanupStoneCutting: (state) => {
      state.uncutStones = [];
      state.participants = [];
      state.turn = 0;
      state.isCutting = false;
      state.canUseAbility = false;
      state.abilityPower = 0;
      state.realm = 'mundane';
      state.gainedItems = [];
      state.eventStateSnapshot = undefined;
      state.discountPercentage = undefined;
      state.freeCount = undefined;
      state.stonesBoughtForFree = 0;
      state.minimumCuts = undefined;
    },
    buyStone: (state, action: PayloadAction<{ buyer: 'PLAYER' | 'NPC1' | 'NPC2'; id: string }>) => {
      state.uncutStones = state.uncutStones.map((e) =>
        e.id === action.payload.id ? { ...e, boughtBy: action.payload.buyer } : e,
      );

      if (action.payload.buyer === 'PLAYER') {
        state.gainedItems = [
          ...state.gainedItems,
          state.uncutStones.find((e) => e.id === action.payload.id)!.item,
        ];
      }
    },
    endTurn: (state) => {
      state.turn++;
      state.canUseAbility = true;
    },
    unveilStone: (state, action: PayloadAction<string>) => {
      state.uncutStones = state.uncutStones.map((e) =>
        e.id === action.payload ? { ...e, isUnveiled: true } : e,
      );
      state.canUseAbility = false;
    },
    spendStonePower: (state, action: PayloadAction<number>) => {
      state.abilityPower -= action.payload;
    },
    incrementStonesBoughtForFree: (state) => {
      state.stonesBoughtForFree = (state.stonesBoughtForFree ?? 0) + 1;
    },
  },
});

export const {
  updateStoneCutting,
  cleanupStoneCutting,
  buyStone,
  unveilStone,
  spendStonePower,
  endTurn,
  incrementStonesBoughtForFree,
} = stoneCuttingSlice.actions;
export default stoneCuttingSlice.reducer;
