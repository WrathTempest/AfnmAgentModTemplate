import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { AuctionStep } from '../../../../types/event';
import { produceAuction } from '../../../../util/produceAuction';
import { realms } from '../../../../types/realm';

export const handleAuction = (
  state: RootState,
  nextEvent: AuctionStep,
  flags: Record<string, number>,
) => {
  const heldPatterns = new Set(
    state.inventory.items.filter((i) => i.name && i.stacks > 0).map((i) => i.name),
  );

  const player = state.player.player;
  const knownTechniques = new Set(player.knownTechniques.map((t) => t.name));
  const knownCraftingTechniques = new Set(player.craftingTechniques.map((t) => t.technique));
  const actual = player.realmOverride ?? player.realm;

  state.gameEvent.textHistory.push({
    text: `> <i style="color: grey">Auction...</i>`,
    sfx: 'Text',
  });

  state.auction.eventStateSnapshot = cloneDeep(state.gameEvent);

  // If a realm selection flag is set, use its numeric value as the realm index
  if (nextEvent.selectedRealmFlag) {
    const flagIndex = flags[nextEvent.selectedRealmFlag] ?? realms.indexOf(actual);
    const selectedRealm = realms[flagIndex] ?? actual;
    state.auction.auction = produceAuction(
      selectedRealm,
      flags,
      heldPatterns,
      knownTechniques,
      knownCraftingTechniques,
      state.sect,
    );
  } else {
    state.auction.auction = produceAuction(
      actual,
      flags,
      heldPatterns,
      knownTechniques,
      knownCraftingTechniques,
      state.sect,
    );
  }
};
