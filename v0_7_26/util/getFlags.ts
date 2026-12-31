import { highestQualityOwnedItem } from './highestQualityOwnedItem';
import { getEquippedFlames } from './equippedFlames';
import { characterMap } from '../data/characters/characters';
import { destiniesMap } from '../data/destinies/destinies';
import { itemMap } from '../data/items/items';
import type { ItemDesc } from '../types/item';
import { Buff } from '../types/buff';
import { rarities } from '../types/rarity';
import { realmProgress, realms } from '../types/realm';
import { reputationTierToReputation, reputationTiers } from '../types/stat';
import { createPlayerCombatPreview } from './createPlayerCombatEntity';
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { isDevBuild } from './devMode';
import { isPatreonBuild } from './patreonMode';
import {
  flag,
  itemFlag,
  learnedManualFlag,
  explorationFlag,
  backgroundFlag,
  techniqueMasteryFlag,
  craftingActionLoadoutFlag,
  craftingActionMasteryFlag,
} from './flag';
import { getCharisma } from './getCharisma';
import { getBreakthroughQi, getRealmQi } from './getMaxQi';
import { getRelPathFlag } from './getRelPathFlag';
import { getRelationshipArray } from './getRelationshipArray';
import { RootState } from '../store';
import { sectRanks } from '../types/sect';
import { getSectMemberRank } from '../data/sect/sectAuthoredMembers';
import { getSectRankContext, getSectRankIndex } from './sectRank';
import { isCharacterInParty } from './isCharacterInParty';
import { hasPreparedPlayerBattleArts } from '../battle/playerProgression';
import { battleArtsLearned, battleArtsPrepared } from '../battle/progressionFlags';
import { current, isDraft } from '@reduxjs/toolkit';
import type { PlayerEntity } from '../types/entity';
import type { BreakthroughState } from '../types/breakthrough';
import { modHooksRegistry } from '../mod/modHooks';
import { getPlayerEntityCacheRevision } from './playerEntityCacheRevision';

const entityStats = new WeakMap<
  PlayerEntity,
  WeakMap<BreakthroughState, { revision: number; stats: Record<string, number> }>
>();

function getFlagEntityStats(player: PlayerEntity, breakthrough: BreakthroughState) {
  const build = () => ({
    ...createPlayerCombatPreview(player, breakthrough).stats,
    ...createPlayerCraftingEntity(player, breakthrough).stats,
  });
  const hooks = modHooksRegistry.getHooks();
  if (hooks.onCreatePlayerCombatEntity.length || hooks.onCreatePlayerCraftingEntity.length) {
    return build();
  }
  // current() returns the frozen base for an unchanged draft, but a new,
  // unfrozen snapshot after a mutation. Never cache mutable reducer state.
  const playerKey = isDraft(player) ? current(player) : player;
  const breakthroughKey = isDraft(breakthrough) ? current(breakthrough) : breakthrough;
  if (!Object.isFrozen(playerKey) || !Object.isFrozen(breakthroughKey)) return build();
  const revision = getPlayerEntityCacheRevision();
  let byBreakthrough = entityStats.get(playerKey);
  const cached = byBreakthrough?.get(breakthroughKey);
  if (cached?.revision === revision) return cached.stats;
  const stats = build();
  if (!byBreakthrough) {
    byBreakthrough = new WeakMap();
    entityStats.set(playerKey, byBreakthrough);
  }
  byBreakthrough.set(breakthroughKey, { revision, stats });
  return stats;
}

/**
 * The store slices {@link getFlags} reads, listed once. Typed as keys of
 * {@link RootState}, so each entry autocompletes and only valid slice names
 * are allowed. Subscribing to just these lets consumers recompute flags only
 * when one of them changes, instead of on every dispatch.
 */
const inputKeys = <K extends readonly (keyof RootState)[]>(...keys: K): K => keys;

export const gameFlagsInputKeys = inputKeys(
  'gameData',
  'player',
  'inventory',
  'calendar',
  'breakthrough',
  'gameEvent',
  'fallenStar',
  'characters',
  'expedition',
  'guild',
  'sect',
  'battles',
);

export type GameFlagsInput = Pick<RootState, (typeof gameFlagsInputKeys)[number]>;

/** Pull the {@link GameFlagsInput} slice references out of the full store state. */
export const selectGameFlagsInput = (state: RootState): GameFlagsInput =>
  Object.fromEntries(gameFlagsInputKeys.map((key) => [key, state[key]])) as GameFlagsInput;

export const getFlags = (
  input: GameFlagsInput,
  globalModFlags: Record<string, number>,
  entities?: {
    getPlayerCombatEntity: () => ReturnType<typeof createPlayerCombatPreview>;
    getPlayerCraftingEntity: () => ReturnType<typeof createPlayerCraftingEntity>;
  },
): Record<string, number> => {
  const gameData = input.gameData;
  const playerState = input.player;
  const playerEntity = input.player.player;
  const inventory = input.inventory;
  const calendar = input.calendar;
  const expedition = input.expedition;
  const breakthrough = input.breakthrough;
  const event = input.gameEvent;
  const fallenStar = input.fallenStar;
  const characters = input.characters;
  const guild = input.guild;
  const sect = input.sect;

  let flags = {
    ...globalModFlags,
    ...(gameData?.flags ?? {}),
    ...playerEntity.physicalStats,
    ...playerEntity.affinities,
    ...playerEntity.socialStats,
    charisma: getCharisma(playerEntity, breakthrough),
    ...(entities
      ? {
          ...entities.getPlayerCombatEntity().stats,
          ...entities.getPlayerCraftingEntity().stats,
        }
      : getFlagEntityStats(playerEntity, breakthrough)),
    qi: playerEntity.qi,
    realm: realms.indexOf(playerEntity.realmOverride ?? playerEntity.realm),
    contentRealmOverride: playerEntity.contentRealmOverride
      ? realms.indexOf(playerEntity.contentRealmOverride)
      : -1,
    highestOwnedQuality: highestQualityOwnedItem(input)?.harmonyAugment?.quality ?? 0,
    realmProgress: realmProgress.indexOf(playerEntity.realmProgress),
    qiDroplets: playerEntity.qiDroplets ?? 0,
    ...playerEntity.affinities,
    injured:
      (playerEntity.injured && playerEntity.hp <= 1) || playerEntity.stances.length === 0 ? 1 : 0,
    stancesWithMixedTechniques: playerEntity.stances.filter(
      (stance) => new Set(stance.techniques.filter(Boolean)).size > 1,
    ).length,
  };
  flags['maxqi'] = getBreakthroughQi(playerEntity.realm, playerEntity.realmProgress);
  flags['realmqi'] = getRealmQi(playerEntity.realm, playerEntity.realmProgress);

  for (const background of playerEntity.background ?? []) {
    flags[backgroundFlag(background)] = 1;
  }

  if (gameData.flags) {
    Object.entries(gameData.flags).forEach(([key, value]) => {
      flags[flag(key)] = value;
    });
  }

  flags[battleArtsLearned] = (input.battles.learnedPlayerArts?.length ?? 0) > 0 ? 1 : 0;
  flags[battleArtsPrepared] = hasPreparedPlayerBattleArts(input.battles, gameData?.flags ?? {})
    ? 1
    : 0;

  const setEquipmentFlag = (slot: string, equipment: ItemDesc, minimumRealm = 0) => {
    const item = itemMap[equipment.name];

    if (!item) {
      return minimumRealm;
    }

    const realm = Math.max(minimumRealm, item.realm === 'any' ? 1 : realms.indexOf(item.realm));
    flags[slot] = realm;

    flags[`equipped_` + flag(item.name)] = 1;
    flags[`equipped_` + flag(item.name.split('(')[0].trim())] = 1;
    return realm;
  };

  if (playerEntity.clothing) {
    flags[itemFlag(playerEntity.clothing.name)] = 1;
    setEquipmentFlag('clothing', playerEntity.clothing);
  }
  if (playerEntity.cauldron) {
    flags[itemFlag(playerEntity.cauldron.name)] = 1;
    setEquipmentFlag('cauldron', playerEntity.cauldron);
  }
  let highestFlameRealm = 0;
  for (const flame of getEquippedFlames(playerEntity)) {
    if (!flame) continue;
    flags[itemFlag(flame.name)] = 1;
    highestFlameRealm = setEquipmentFlag('flame', flame, highestFlameRealm);
  }
  if (playerEntity.mount) {
    flags[itemFlag(playerEntity.mount.name)] = 1;
    setEquipmentFlag('mount', playerEntity.mount);
  }
  for (const artefact of playerEntity.artefacts) {
    if (artefact) {
      flags[itemFlag(artefact.name)] = 1;
      setEquipmentFlag('artefact', artefact);
    }
  }
  for (const talisman of playerEntity.talismans) {
    if (talisman) {
      flags[itemFlag(talisman.name)] = 1;
      setEquipmentFlag('talisman', talisman);
    }
  }

  for (const manual of playerState.knownManuals) {
    flags[learnedManualFlag(manual.name)] = 1;
    flags[manual.name] = 1;
    flags[flag(manual.name)] = 1;
  }

  for (const tech of playerEntity.knownTechniques) {
    flags[tech.name] = 1;
    flags[flag(tech.name)] = 1;
    flags[techniqueMasteryFlag(tech.name)] = tech.mastery?.length ?? 0;
  }

  for (const action of playerEntity.craftingTechniques) {
    flags[action.technique] = 1;
    flags[flag(action.technique)] = 1;
    flags[craftingActionLoadoutFlag(action.technique)] = playerEntity.craftingLoadout.includes(
      action.technique,
    )
      ? 1
      : 0;
    flags[craftingActionMasteryFlag(action.technique)] = action.mastery?.length ?? 0;
  }

  for (const destiny of playerEntity.destiny) {
    flags[destiny] = 1;
    flags[flag(destiny)] = 1;

    const actualDestiny = destiniesMap[destiny];
    if (actualDestiny?.upgradable) {
      flags[actualDestiny.upgradable.key] = actualDestiny.upgradable.rank;
    }
  }

  for (const [locationName, amount] of Object.entries(gameData.mapExploration ?? {})) {
    flags[explorationFlag(locationName)] = amount;
  }

  if (inventory) {
    for (const item of inventory.items) {
      if (!item.name) {
        continue;
      }
      const name = '' + item.name;

      flags[name.replaceAll('(', '').replaceAll(')', '')] = item.stacks;
      flags[itemFlag(name)] = item.stacks;
    }

    for (const item of inventory.storage ?? []) {
      if (!item.name) {
        continue;
      }
      const name = '' + item.name;

      flags['storage_' + name.replaceAll('(', '').replaceAll(')', '')] = item.stacks;
      flags['storage_' + itemFlag(name)] = item.stacks;
    }

    for (const recipe of inventory.recipes) {
      flags['recipe_' + itemFlag(recipe.name)] = 1;
    }

    flags['money'] = inventory.money;
    flags['spiritstones'] = inventory.money;
    flags['favour'] = inventory.favour;

    for (const item of inventory.recipes) {
      if (!item.name) {
        continue;
      }
      const name = '' + item.name;

      flags[name.replaceAll('(', '').replaceAll(')', '')] = '1';
      flags[itemFlag(name)] = 1;

      flags[name.replaceAll('(', '').replaceAll(')', '') + '_basic'] = item.basicCount;
      flags[itemFlag(name) + '_basic'] = item.basicCount;

      flags[name.replaceAll('(', '').replaceAll(')', '') + '_perfect'] = item.perfectCount;
      flags[itemFlag(name) + '_perfect'] = item.perfectCount;
    }
  }

  // Items placed in breakthrough slots are still held by the player even
  // though they have been removed from inventory.items. Expose them through
  // the same flags so item-based conditions continue to recognise them.
  const addBreakthroughItemFlag = (name: string | undefined, stacks = 1) => {
    if (!name) {
      return;
    }

    const plainName = name.replaceAll('(', '').replaceAll(')', '');
    flags[plainName] = Math.max(flags[plainName] ?? 0, stacks);
    flags[itemFlag(name)] = Math.max(flags[itemFlag(name)] ?? 0, stacks);
  };

  addBreakthroughItemFlag(breakthrough.qiCondensation?.art?.name, 1);

  if (playerEntity.reputation) {
    for (const entry of Object.entries(playerEntity.reputation)) {
      const name = entry[0];
      const value = entry[1];
      flags[name] = value;
      flags[flag(name)] = value;
    }
  }

  if (event && Object.keys(event.flags ?? {}).length > 0) {
    flags = {
      ...flags,
      ...event.flags,
    };
  }

  // Expose persistent and event buff stacks so conditions can gate on them,
  // e.g. `buff_Bloom_Saturation >= 100`. Stacks from both sources are summed,
  // mirroring how the structured buff choice-condition counts them.
  const addBuffStacks = (buffs: Buff[] | undefined) => {
    if (!buffs) return;
    for (const buff of buffs) {
      if (!buff?.name) continue;
      const key = 'buff_' + flag(buff.name);
      flags[key] = (flags[key] ?? 0) + (buff.stacks ?? 0);
    }
  };
  addBuffStacks(playerEntity.monthBuffs);
  addBuffStacks(event?.eventBuffs);

  realms.forEach((e, i) => {
    flags[e] = i;
  });
  rarities.forEach((e, i) => {
    flags[e] = i;
  });
  reputationTiers.forEach((e) => {
    flags[e] = reputationTierToReputation[e];
  });

  flags['year'] = calendar.year;
  flags['yearMonth'] = calendar.month;
  flags['day'] = calendar.day;

  flags['activeFallenStars'] = fallenStar?.activeSites
    ? Object.entries(fallenStar.activeSites).length
    : 0;

  // Expose each compressed altar's location name as a flag so conditions (e.g.
  // rumour `foundCondition`s) can react to the player having completed a
  // compression at a given altar, separate from whatever unlock/completion
  // event the location itself uses. The `altar_` prefix keeps these distinct
  // from any other flag keyed on the location's name.
  for (const altarName of breakthrough.coreFormation?.beatenAltars ?? []) {
    flags[`altar_` + flag(altarName)] = 1;
  }

  flags['numCompressions'] = breakthrough.coreFormation?.compressions;
  flags['worldExpansion'] = breakthrough.lifeFlourishing?.firmamentProgress ?? 0;

  // Months since the previous major-realm breakthrough, used by post-breakthrough
  // dialogue to react to how fast the player pushed into the current realm.
  // Defaults to the full elapsed game time when no previous breakthrough is
  // recorded, so a fresh save is treated as a long climb rather than a freebie.
  const currentRealmIndex = realms.indexOf(playerEntity.realmOverride ?? playerEntity.realm);
  const previousBreakthrough =
    currentRealmIndex > 0 ? breakthrough.previous[realms[currentRealmIndex - 1]] : undefined;
  flags['monthsSincePreviousBreakthrough'] =
    previousBreakthrough?.breakthroughMonth !== undefined
      ? Math.max(0, (flags['month'] ?? 0) - previousBreakthrough.breakthroughMonth)
      : (flags['month'] ?? 0);

  // Gates drop conditions on whether the player entered the expedition alone.
  // Mirrors the boolean check in handleCombat.ts that decides whether to attach
  // the following-character buff, so solo runs are consistently "no helpers".
  flags['expeditionAlone'] = !expedition?.team?.length ? 1 : 0;

  if (characters) {
    for (const character of Object.values(characterMap)) {
      flags[`following_${flag(character.name)}`] = isCharacterInParty(character.name, characters)
        ? 1
        : 0;
      const charState = characters.characterData[character.name];
      if (!charState) {
        continue;
      }

      if (charState.relationshipPath) {
        flags[getRelPathFlag(character.name, charState.relationshipPath)] = 1;
      }

      const prefix = flag(character.name) + '_';
      const relIndex = charState.relationshipIndex ?? 0;

      flags[prefix + 'approval'] = charState.approval ?? 0;
      flags[prefix + 'relationshipIndex'] = relIndex;

      const relArray = getRelationshipArray(character, charState);
      relArray.forEach((rel, i) => {
        flags[prefix + flag(rel.name)] = relIndex === i ? 1 : 0;
      });

      const def = character.definitions[charState.defIndex];
      if (def) {
        const realmIdx = realms.indexOf(def.realm);
        const realmProgressIdx = realmProgress.indexOf(def.realmProgress);
        flags[prefix + 'realm'] = realmIdx >= 0 ? realmIdx : 0;
        flags[prefix + 'realmProgress'] = realmProgressIdx >= 0 ? realmProgressIdx : 0;
      }
    }
  }

  // Expose guild standing so conditions can gate on membership rank/approval,
  // e.g. `guildRank_Star_Observers >= 2`. Ranks are stored per guild name and
  // default to 0 (unjoined); approval mirrors the same store shape.
  if (guild) {
    for (const [guildName, rank] of Object.entries(guild.guildRanks ?? {})) {
      flags['guildRank_' + flag(guildName)] = rank;
    }
    for (const [guildName, approval] of Object.entries(guild.guildApproval ?? {})) {
      flags['guildApproval_' + flag(guildName)] = approval;
    }
  }

  const playerSectRank = sect?.rank ?? 'outerDisciple';
  const sectRankIndex = getSectRankIndex(playerSectRank);
  flags['sectRank'] = sectRankIndex;
  for (const [index, rank] of sectRanks.entries()) {
    flags[`sectRank_${rank}`] = sectRankIndex === index ? 1 : 0;
  }

  // Compatibility flags retain the old at-or-above meaning while authored
  // content migrates to sectRank or the exact-rank flags above.
  flags['innerDisciple'] = sectRankIndex >= sectRanks.indexOf('innerDisciple') ? 1 : 0;
  flags['coreDisciple'] = sectRankIndex >= sectRanks.indexOf('coreDisciple') ? 1 : 0;
  flags['elder'] = sectRankIndex >= sectRanks.indexOf('elder') ? 1 : 0;

  // Rank-relative dialogue uses the resolved speaker in the current event.
  // Missing or inactive speakers expose rank -1 and relation -1; content that
  // needs to distinguish that case can use the availability flag.
  flags['currentEventCharacterSectRank'] = -1;
  flags['currentEventCharacterSectRankAvailable'] = 0;
  flags['sectRankRelation'] = -1;
  flags['sectRankBelowSpeaker'] = 0;
  flags['sectRankEqualSpeaker'] = 0;
  flags['sectRankSameAsSpeaker'] = 0;
  flags['sectRankAboveSpeaker'] = 0;

  flags['devMode'] = isDevBuild ? 1 : 0;
  flags['patreon'] = isPatreonBuild ? 1 : 0;
  // Reserved for hardmode content until the mode is implemented.
  flags['hardmode'] = 0;

  // Expose the currently shown event character(s) so pose-variant conditions
  // (e.g. `currentEventCharacter_Aei_Ma`) can react to who is on screen.
  // In a multi-character scene both displayed members are flagged, so a
  // variant can react to either side.
  if (event) {
    const currentEventCharacters = new Set<string>();
    if (event.multiCharacters) {
      if (event.multiCharacters.leftShown)
        currentEventCharacters.add(event.multiCharacters.leftShown);
      if (event.multiCharacters.rightShown)
        currentEventCharacters.add(event.multiCharacters.rightShown);
    } else if (event.character) {
      currentEventCharacters.add(event.character);
    }
    for (const characterKey of currentEventCharacters) {
      flags['currentEventCharacter_' + flag(characterKey)] = 1;
      const speakerRank = getSectMemberRank(sect, characterKey);
      const speakerRankIndex = speakerRank === undefined ? -1 : getSectRankIndex(speakerRank);
      flags['currentEventCharacter_' + flag(characterKey) + '_sectRank'] = speakerRankIndex;
    }

    // `event.character` is the actual current speaker, including in a
    // multi-character scene. The displayed members above remain useful for
    // pose/UI conditions, but must not change the relation for the speaker.
    const currentSpeaker = event.character;
    const speakerRank = currentSpeaker ? getSectMemberRank(sect, currentSpeaker) : undefined;
    const rankContext = getSectRankContext(playerSectRank, speakerRank);
    flags['currentEventCharacterSectRank'] = rankContext.speakerRankIndex;
    flags['currentEventCharacterSectRankAvailable'] = rankContext.speakerRankAvailable ? 1 : 0;
    flags['sectRankRelation'] = rankContext.relation;
    flags['sectRankBelowSpeaker'] =
      rankContext.speakerRankAvailable && rankContext.relation === -1 ? 1 : 0;
    flags['sectRankEqualSpeaker'] =
      rankContext.speakerRankAvailable && rankContext.relation === 0 ? 1 : 0;
    flags['sectRankSameAsSpeaker'] = flags['sectRankEqualSpeaker'];
    flags['sectRankAboveSpeaker'] =
      rankContext.speakerRankAvailable && rankContext.relation === 1 ? 1 : 0;

    for (const rank of sectRanks) {
      const rankFlag = `currentEventCharacterIs${rank[0].toUpperCase()}${rank.slice(1)}`;
      flags[rankFlag] = rankContext.speakerRankIndex === getSectRankIndex(rank) ? 1 : 0;
    }
  }

  return flags;
};
