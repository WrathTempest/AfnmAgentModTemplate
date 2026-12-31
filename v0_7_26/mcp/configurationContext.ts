import type { RootState } from '../store';
import type { StoredStance } from '../types/entity';
import { getTotalStances } from '../util/getTotalStances';
import { getTechniqueSlots } from '../util/getTechniqueSlots';
import { getCraftingLoadoutLength } from '../util/getCraftingLoadoutLength';
import { getMaxQiDroplets } from '../util/getMaxQiDroplets';
import { getKnownTechniquePreview } from '../util/techniqueFromKnown';
import { createPlayerCombatPreview } from '../util/createPlayerCombatEntity';
import {
  collectEquippedItemConditionBuffs,
  collectRealmConditionBuffs,
} from '../util/realmBuffSources';
import { buildConditionKeysFromStances } from '../components/game/techniques/stanceConditionUtils';
import { determineCurrentScreen } from '../util/determineCurrentScreen';
import { techniqueMap } from '../data/techniques/techniques';

export function configurationRevision(state: RootState, kind: 'combat' | 'crafting'): string {
  const player = state.player.player;
  const text = JSON.stringify(
    kind === 'combat'
      ? [
          player.currentStyle,
          player.storedStyles,
          player.stances,
          player.knownTechniques,
          player.realm,
          player.socialStats,
          state.breakthrough,
        ]
      : [
          player.currentCraftingLoadout,
          player.craftingLoadout,
          player.craftingTechniques,
          player.realm,
          player.socialStats.craftskill,
        ],
  );
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return `${kind}-${(hash >>> 0).toString(16)}-${text.length}`;
}

export function configurationLimits(state: RootState) {
  const player = state.player.player;
  const screen = determineCurrentScreen(state);
  return {
    editable: state.newGame.characterCreated && screen === state.screen.screen,
    maxStances: getTotalStances(player),
    techniqueSlots: getTechniqueSlots(player.realm),
    craftingSlots: getCraftingLoadoutLength(player.realm, player.socialStats.craftskill),
    combatRevision: configurationRevision(state, 'combat'),
    craftingRevision: configurationRevision(state, 'crafting'),
  };
}

export function stanceConstraints(state: RootState, stances: StoredStance[]) {
  return playerStanceConstraints(
    state.player.player,
    state.breakthrough,
    state.gameData.flags,
    stances,
  );
}

export function playerStanceConstraints(
  player: RootState['player']['player'],
  breakthrough: RootState['breakthrough'],
  flags: RootState['gameData']['flags'],
  stances: StoredStance[],
) {
  const techniques = player.knownTechniques
    .filter((known) => Object.hasOwn(techniqueMap, known.name))
    .map(getKnownTechniquePreview);
  const preview = createPlayerCombatPreview(player, breakthrough, flags);
  const conditions = buildConditionKeysFromStances(
    stances,
    getMaxQiDroplets(player, breakthrough) > 0,
    undefined,
    undefined,
    [
      ...collectRealmConditionBuffs(player, breakthrough),
      ...collectEquippedItemConditionBuffs(player),
      ...preview.buffs,
    ],
    techniques,
  );
  return {
    slots: getTechniqueSlots(player.realm),
    maxStances: getTotalStances(player),
    techniques: new Map(techniques.map((technique) => [technique.name, technique])),
    conditions: new Set(conditions),
  };
}
