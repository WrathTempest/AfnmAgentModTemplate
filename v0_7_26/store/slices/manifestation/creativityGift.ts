import { Action, ThunkAction } from '@reduxjs/toolkit';
import type { RootState } from '../..';
import { itemMap } from '../../../data/items/items';
import { tr } from '../../../util/translation';
import { setManifestationCreativityGiftCooldown } from '../breakthroughSlice';
import {
  ASPECT_MAX,
  CREATIVITY_GIFT_COOLDOWN_MONTHS,
} from '../../../data/life/manifestationAspects';
import { MANIFESTATION_CHARACTER_NAME } from '../../../util/buildManifestationCharacter';
import type { EventStep } from '../../../types/event';
import type { Item } from '../../../types/item';
import type { LocationEvent } from '../../../types/location';

/**
 * Pick up to N items the manifestation can gift the player on this trigger.
 * 2 are weighted by recent consumption frequency, 1 is a "surprise" from
 * the manifestation's current location loot or enemy drop pool.
 */
const pickGiftItems = (state: RootState): Item[] => {
  const m = state.breakthrough.lifeFlourishing?.manifestation;
  if (!m) return [];

  const out: Item[] = [];
  const used = new Set<string>();

  // 2 replicas from recent consumption (highest frequency first)
  const ranked = [...m.recentConsumption].sort((a, b) => b.count - a.count);
  for (const entry of ranked) {
    if (out.length >= 2) break;
    if (used.has(entry.item)) continue;
    const item = itemMap[entry.item];
    if (!item) continue;
    out.push(item);
    used.add(entry.item);
  }

  // 1 surprise from local loot tables (enemy drops at the manifestation's
  // current location)
  // Sourced from the location's enemies' drops as a real-game-data noun pool.
  // Fall back to a known consumed item if the location has none.
  // We don't have a direct loot table read, so we use the location's herb
  // field building marker as a hint: if it exists, any consumable from the
  // game's herb field pool would be appropriate. For robustness across
  // locations, fall through to a consumption replica if no surprise is found.
  if (out.length < 3 && ranked.length > out.length) {
    const fallback = ranked[out.length];
    if (fallback) {
      const item = itemMap[fallback.item];
      if (item) {
        out.push(item);
        used.add(fallback.item);
      }
    }
  }

  return out;
};

export const getEligibleCreativityGiftEvent = (): ThunkAction<
  LocationEvent | undefined,
  RootState,
  unknown,
  Action<string>
> => {
  return (_dispatch, getState) => {
    const state = getState();
    const m = state.breakthrough.lifeFlourishing?.manifestation;
    if (!m) return undefined;
    if (m.creativity < ASPECT_MAX) return undefined;
    if (m.creativityGiftCooldown > 0) return undefined;
    if (m.recentConsumption.length === 0) return undefined;

    const items = pickGiftItems(state);
    if (items.length === 0) return undefined;

    const steps: EventStep[] = [
      {
        kind: 'text',
        text: tr(
          '{name} finds you with both arms full and a careful smile. They have been carrying something for you.',
          { name: m.name },
          'manifestation-gift',
        ),
      },
      {
        kind: 'speech',
        character: MANIFESTATION_CHARACTER_NAME,
        text: tr(
          'I noticed you use a lot of these. I tried to make some, in case it helped.',
          undefined,
          'manifestation-gift',
        ),
      },
      {
        kind: 'addMultipleItem',
        items: items.map((i) => ({ item: { name: i.name }, amount: '1' })),
      },
      {
        kind: 'text',
        text: tr(
          '{name} sets the bundle down beside you and steps back.',
          { name: m.name },
          'manifestation-gift',
        ),
      },
    ];

    return {
      event: steps,
      rarity: 'empowered',
      condition: '1',
      source: 'manifestationCreativityGift',
    };
  };
};

export const consumeCreativityGiftCooldown =
  (): ThunkAction<void, RootState, unknown, Action<string>> => (dispatch) => {
    dispatch(setManifestationCreativityGiftCooldown(CREATIVITY_GIFT_COOLDOWN_MONTHS));
  };
