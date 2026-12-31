import {
  activityMasteries,
  masteredAuctionAbility,
  rollAuctionBonuses,
} from '../../util/activityMastery';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import Prando from 'prando';
import {
  auctionResourceMap,
  bigSpender,
  riskyGambleResource,
} from '../../data/auction/auctionResources';
import {
  Auction,
  AuctionAbility,
  AuctionCharacterData,
  AuctionEffectTargetting,
  AuctionItem,
} from '../../types/auction';
import { BreakthroughState } from '../../types/breakthrough';
import { PlayerEntity } from '../../types/entity';
import { getBowOutChance } from '../../util/getBowOutChance';
import { getCharisma } from '../../util/getCharisma';
import { getCharismaDiscount } from '../../util/getCharismaDiscount';
import { getItemDesire } from '../../util/getItemDesire';
import { AuctionState, GameEventState } from '../../types/reduxState';

let speechId = 0;

const initialState: AuctionState = {
  lastBidder: -1,
  itemIndex: 0,
  playerIn: false,
  characterIn: [],
  startPlayerFunds: 0,
  bidPower: 0,
  doneBidSkill: false,
  resources: {},
  wonItems: [],
  playerItemsSold: [],
  totalPlayerSales: 0,
  needsPlayerSellSelection: false,
};

const prepareAuctionForModification = (state: AuctionState) => {
  state.auction = { ...state.auction! };
  state.auction.characters = state.auction.characters.map((e) => ({ ...e }));
  state.auction.items = state.auction.items.map((e, i) => (i === state.itemIndex ? { ...e } : e));
  state.resources = { ...state.resources };
  state.characterIn = [...state.characterIn];
};

/** Resets all transient auction fields. Call before setting auction. */
const resetAuctionSession = (state: AuctionState) => {
  state.lastBidder = -1;
  state.itemIndex = 0;
  state.playerIn = false;
  state.characterIn = [];
  state.playerSpeech = undefined;
  state.bidPower = 0;
  state.doneBidSkill = false;
  state.resources = {};
  state.wonItems = [];
  state.playerItemsSold = [];
  state.totalPlayerSales = 0;
};

const executeBid = (state: AuctionState, bidderIndex: number, rng: Prando) => {
  if (!state.auction) {
    return;
  }

  let stepMult = 1;
  for (const resource of Object.entries(state.resources)) {
    if (resource[1] < 1) {
      continue;
    }

    const resDef = auctionResourceMap[resource[0]];

    if (resDef.bidMult !== undefined) {
      stepMult *= resDef.bidMult;
    }
  }

  const currentItem = state.auction.items[state.itemIndex];
  const newItem = { ...currentItem };
  newItem.currentPrice += Math.floor(newItem.step * stepMult);
  newItem.step += Math.floor(newItem.fullPrice * 0.005 * stepMult);
  state.auction.items[state.itemIndex] = newItem;

  for (let i = 0; i < state.auction.characters.length; i++) {
    if (i === bidderIndex - 1 || !state.characterIn[i]) {
      continue;
    }

    const character = state.auction.characters[i];

    character.abilityDesirePenalty = Math.max(0, character.abilityDesirePenalty);
    const desire = getItemDesire(character, currentItem);
    const bowOutChance = getBowOutChance(desire);
    let bowOut = false;
    if (bowOutChance > 0 && rng.nextInt(0, 100) <= bowOutChance) {
      bowOut = true;
    }

    character.bidDesirePenalty += rng.nextInt(3, 10);

    character.speech = undefined;

    if (bowOut) {
      if (character.character.bowOut.length > 0) {
        character.speech = {
          text: character.character.bowOut[rng.nextInt(0, character.character.bowOut.length - 1)],
          id: speechId++,
          persistent: false,
        };
      }
      state.characterIn = [...state.characterIn];
      state.characterIn[i] = false;
    }
  }

  state.lastBidder = bidderIndex;

  for (const resource of Object.entries(state.resources)) {
    if (resource[1] < 1) {
      continue;
    }

    const resDef = auctionResourceMap[resource[0]];

    if (resDef.degeneration === 'bid') {
      state.resources[resource[0]] = resource[1] - 1;
    }
  }
};

const getTargets = (
  state: AuctionState,
  auction: Auction,
  targetting: AuctionEffectTargetting,
): AuctionCharacterData[] => {
  const available = auction.characters.filter((e, i) => state.characterIn[i]);
  const currentItem = auction.items[state.itemIndex];

  switch (targetting) {
    case 'all':
      return available;
    case 'highestDesire':
      if (available.length === 1) {
        return available;
      }
      let highestChar = available[0];
      let highestVal = getItemDesire(highestChar, currentItem);
      for (let i = 1; i < available.length; i++) {
        const val = getItemDesire(available[i], currentItem);
        if (val > highestVal) {
          highestChar = available[i];
          highestVal = val;
        }
      }

      return [highestChar];
    case 'lowestDesire':
      if (available.length === 1) {
        return available;
      }
      let lowestChar = available[0];
      let lowestVal = getItemDesire(lowestChar, currentItem);
      for (let i = 1; i < available.length; i++) {
        const val = getItemDesire(available[i], currentItem);
        if (val < lowestVal) {
          lowestChar = available[i];
          lowestVal = val;
        }
      }

      return [lowestChar];
  }
};

const executeAuctionAbility = (
  state: AuctionState,
  baseAbility: AuctionAbility,
  player: PlayerEntity,
  breakthrough: BreakthroughState,
) => {
  const masteries = activityMasteries(player, baseAbility);
  state.bidPower -= baseAbility.cost;

  const fullCha = getCharisma(player, breakthrough);
  const discountMult = 1 + (getCharismaDiscount(fullCha, player.realm) - 1) * -1;

  const currentItem = state.auction!.items[state.itemIndex];
  const rng = new Prando(
    baseAbility.name + currentItem.item.name + state.itemIndex + currentItem.currentPrice,
  );
  const ability = masteredAuctionAbility(baseAbility, masteries, () => rng.next());

  if (ability.resourceCost) {
    state.resources[ability.resourceCost.name] =
      (state.resources[ability.resourceCost.name] ?? 0) - ability.resourceCost.amount;
  }

  const { refund, spender } = rollAuctionBonuses(masteries, () => rng.next());
  state.bidPower = Math.min(20, state.bidPower + refund);
  if (spender)
    state.resources[bigSpender.name] =
      (state.resources[bigSpender.name] ?? 0) + spender;

  for (const effect of ability.effects) {
    switch (effect.kind) {
      case 'desire':
        for (const target of getTargets(state, state.auction!, effect.targetting)) {
          const desireChange = Math.floor(effect.desireChange * discountMult);

          if (desireChange < 0) {
            target.bidDesirePenalty += desireChange;
          } else {
            target.abilityDesirePenalty += desireChange;
          }
        }
        break;
      case 'resource':
        state.resources[effect.resource] = (state.resources[effect.resource] ?? 0) + effect.amount;
        break;
      case 'eliminate':
        for (const target of getTargets(state, state.auction!, effect.targetting)) {
          const index = state.auction!.characters.indexOf(target);
          state.characterIn[index] = false;

          if (target.character.bowOut.length > 0) {
            target.speech = {
              text: target.character.bowOut[rng.nextInt(0, target.character.bowOut.length - 1)],
              id: speechId++,
              persistent: false,
            };
          }
        }
        break;
    }
  }
};

const auctionSlice = createSlice({
  name: 'auction',
  initialState,
  reducers: {
    initAuction: (
      state,
      payload: PayloadAction<{
        auction: Auction;
        playerFunds: number;
        eventStateSnapshot?: GameEventState;
      }>,
    ) => {
      resetAuctionSession(state);
      state.auction = payload.payload.auction;
      state.startPlayerFunds = payload.payload.playerFunds;
      // needsPlayerSellSelection=true: show the item sell dialog (or skip if not unlocked)
      state.needsPlayerSellSelection = true;
      state.eventStateSnapshot = payload.payload.eventStateSnapshot;
    },
    cleanupAuction: (state) => {
      state.auction = undefined;
      state.playerIn = false;
      state.characterIn = [];
      state.playerSpeech = undefined;
      state.lastBidder = -1;
      state.itemIndex = 0;
      state.startPlayerFunds = 0;
      state.bidPower = 0;
      state.doneBidSkill = false;
      state.resources = {};
      state.wonItems = [];
      state.playerItemsSold = [];
      state.totalPlayerSales = 0;
      state.needsPlayerSellSelection = false;
      state.eventStateSnapshot = undefined;
    },
    initAuctionItem: (state) => {
      if (!state.auction) {
        return;
      }

      state.auction = { ...state.auction };
      state.auction.characters = state.auction.characters.map((e) => ({ ...e }));
      state.playerIn = true;
      state.characterIn = [];
      state.playerSpeech = undefined;

      const currentItem = state.auction.items[state.itemIndex];
      if (!currentItem) {
        return;
      }

      for (const character of state.auction.characters) {
        const rng = new Prando(
          currentItem.item.name + character.character.name + character.remainingFunds,
        );
        character.bidDesirePenalty = rng.nextInt(0, 120);
        character.abilityDesirePenalty = 0;
        character.speech = undefined;

        const desire = getItemDesire(character, currentItem);
        if (desire <= 0) {
          if (character.character.opener.none.length > 0) {
            character.speech = {
              text: character.character.opener.none[
                rng.nextInt(0, character.character.opener.none.length - 1)
              ],
              id: speechId++,
              persistent: false,
            };
          }
          state.characterIn.push(false);
        } else if (desire <= 30) {
          if (character.character.opener.low.length > 0) {
            character.speech = {
              text: character.character.opener.low[
                rng.nextInt(0, character.character.opener.low.length - 1)
              ],
              id: speechId++,
              persistent: false,
            };
          }
          state.characterIn.push(true);
        } else if (desire <= 60) {
          if (character.character.opener.medium.length > 0) {
            character.speech = {
              text: character.character.opener.medium[
                rng.nextInt(0, character.character.opener.medium.length - 1)
              ],
              id: speechId++,
              persistent: false,
            };
          }
          state.characterIn.push(true);
        } else {
          if (character.character.opener.high.length > 0) {
            character.speech = {
              text: character.character.opener.high[
                rng.nextInt(0, character.character.opener.high.length - 1)
              ],
              id: speechId++,
              persistent: false,
            };
          }
          state.characterIn.push(true);
        }
      }

      const rng = new Prando(currentItem.item.name + 'backup');
      // backup force some characters in
      while (state.characterIn.filter((e) => e).length < 3) {
        const available = state.characterIn.map((e, i) => (e ? -1 : i)).filter((e) => e >= 0);
        available.forEach((e) => {
          state.auction!.characters[e].bidDesirePenalty = 0;
        });
        const max = available
          .sort(
            (a, b) =>
              getItemDesire(state.auction!.characters[a], currentItem) -
              getItemDesire(state.auction!.characters[b], currentItem),
          )
          .reverse()[0];

        const chosen = max;
        state.characterIn[chosen] = true;

        const character = state.auction.characters[chosen];
        character.bidDesirePenalty = rng.nextInt(0, 50);
        character.speech = undefined;

        if (character.character.opener.low.length > 0) {
          character.speech = {
            text: character.character.opener.low[
              rng.nextInt(0, character.character.opener.low.length - 1)
            ],
            id: speechId++,
            persistent: false,
          };
        }
      }

      state.lastBidder = -1;
      state.doneBidSkill = false;

      for (const resource of Object.entries(state.resources)) {
        if (resource[1] < 1) {
          continue;
        }

        const resDef = auctionResourceMap[resource[0]];

        if (resDef.degeneration) {
          state.resources[resource[0]] = 0;
        }
      }
    },
    playerBid: (state) => {
      if (!state.auction) {
        return;
      }

      prepareAuctionForModification(state);

      const currentItem = state.auction.items[state.itemIndex];
      const rng = new Prando(currentItem.item.name + currentItem.currentPrice);

      executeBid(state, 0, rng);

      state.bidPower = Math.min(20, state.bidPower + 1);
      state.doneBidSkill = false;
    },
    activateBidSkill: (
      state,
      payload: PayloadAction<{
        ability: AuctionAbility;
        player: PlayerEntity;
        breakthrough: BreakthroughState;
      }>,
    ) => {
      prepareAuctionForModification(state);
      executeAuctionAbility(
        state,
        payload.payload.ability,
        payload.payload.player,
        payload.payload.breakthrough,
      );
      state.doneBidSkill = true;
    },
    characterBid: (state) => {
      if (!state.auction || !state.characterIn.find((e) => e)) {
        return;
      }

      prepareAuctionForModification(state);

      const currentItem = state.auction.items[state.itemIndex];

      const stillIn: number[] = [];
      for (let i = 0; i < state.characterIn.length; i++) {
        if (state.characterIn[i]) {
          stillIn.push(i);
        }
      }

      const rng = new Prando(currentItem.item.name + currentItem.currentPrice + stillIn.length);

      const selectableBidders = stillIn.filter((e) => e !== state.lastBidder - 1);
      const bidCharacterIndex = selectableBidders[rng.nextInt(0, selectableBidders.length - 1)];
      const bidCharacter = state.auction.characters[bidCharacterIndex];

      if (bidCharacter.character.bid.length > 0) {
        bidCharacter.speech = {
          text: bidCharacter.character.bid[rng.nextInt(0, bidCharacter.character.bid.length - 1)],
          id: speechId++,
          persistent: true,
        };
      }

      executeBid(state, bidCharacterIndex + 1, rng);
    },
    setPlayerBowOut: (state) => {
      state.playerIn = false;
    },
    advanceAuctionItem: (state) => {
      state.itemIndex++;
    },
    removeAuctionCharacterFunds: (
      state,
      payload: PayloadAction<{ index: number; funds: number }>,
    ) => {
      prepareAuctionForModification(state);

      const character = state.auction!.characters[payload.payload.index];
      character.remainingFunds -= payload.payload.funds;
    },
    gainBidPower: (state, payload: PayloadAction<number>) => {
      state.bidPower = Math.min(20, state.bidPower + payload.payload);
    },
    playerWinItem: (state, payload: PayloadAction<AuctionItem>) => {
      state.wonItems = [...state.wonItems, payload.payload];
      state.resources = { ...state.resources };

      let bigSpenderGain = 1;
      if ((state.resources[riskyGambleResource.name] ?? 0) > 0) {
        bigSpenderGain = 4 * state.resources[riskyGambleResource.name];
      }

      state.resources[bigSpender.name] = (state.resources[bigSpender.name] ?? 0) + bigSpenderGain;
    },
    leaveAuction: (state) => {
      prepareAuctionForModification(state);

      // Sell any remaining player items with a simulated bid (1.5x-3x base, 70% after commission)
      if (state.auction) {
        for (let i = state.itemIndex; i < state.auction.items.length; i++) {
          const item = state.auction.items[i];
          if (item.isPlayerItem) {
            state.playerItemsSold.push(item);
            const rng = new Prando(`${item.item.name}:earlyLeave:${i}`);
            const multiplier = rng.next(1.5, 3);
            state.totalPlayerSales += Math.floor(item.startPrice * multiplier * 0.7);
          }
        }
      }

      state.auction!.items = [];
    },
    playerItemSold: (state, payload: PayloadAction<AuctionItem>) => {
      state.playerItemsSold = [...state.playerItemsSold, payload.payload];
      // Player receives 70% of sale price (auction house takes 30% commission)
      state.totalPlayerSales += Math.floor(payload.payload.currentPrice * 0.7);
    },
    clearPlayerSellSelection: (state) => {
      state.needsPlayerSellSelection = false;
    },
    addPlayerItemsToAuction: (state, payload: PayloadAction<AuctionItem[]>) => {
      if (!state.auction) {
        return;
      }
      prepareAuctionForModification(state);
      // Add player items and sort by price
      state.auction.items = [...state.auction.items, ...payload.payload].sort(
        (a, b) => a.fullPrice - b.fullPrice,
      );
    },
  },
});

export const {
  initAuction,
  cleanupAuction,
  initAuctionItem,
  playerBid,
  characterBid,
  setPlayerBowOut,
  advanceAuctionItem,
  removeAuctionCharacterFunds,
  gainBidPower,
  activateBidSkill,
  playerWinItem,
  leaveAuction,
  playerItemSold,
  clearPlayerSellSelection,
  addPlayerItemsToAuction,
} = auctionSlice.actions;
export default auctionSlice.reducer;
