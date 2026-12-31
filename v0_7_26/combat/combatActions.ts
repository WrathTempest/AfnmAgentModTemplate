import { combatInput } from './combatReplayInputs';
import { triggerEffects } from './effects/triggerEffects';
import { applyTechniqueAmplifiers } from './effects/applyTechniqueAmplifiers';
import Prando from 'prando';
import { calculateEnemyPower } from '../util/battleLengthToTTK';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { evalExp } from '../util/evalExpNoFloor';
import { getRealmQi } from '../util/getMaxQi';
import { getQiAbsorptionMultiplier } from '../util/getQiAbsorptionMultiplier';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { beginStatSnapshotScope, endStatSnapshotScope } from '../util/statSnapshotScope';
import { getActualStat } from '../util/getActualStat';
import { doEnemyConsumePill, updateEnemyStance } from './enemyBehaviour';
import {
  endRound,
  doPlayerTechnique,
  doEnemyTechnique,
  doPlayerArtefactTechnique,
  doEnemyArtefactTechnique,
  doPlayerPartyTechnique,
  doEnemyPartyTechnique,
  doEndOfRoundBuffs,
  doStartOfRoundBuffs,
  hasRoundBuffs,
  updatePartyMemberStance,
} from './roundHandling';
import {
  clearAnimations,
  getNextMessageId,
  messageDuration,
  createLog,
  getOrCreateEffectTracking,
} from './utils';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { invalidateEntityHash } from '../util/combatEntityHash';
import { CombatEntity } from '../types/entity';
import { CombatPillItem, ConcoctionItem, Item } from '../types/item';
import { rarityToColour } from '../types/rarity';
import { CurrentCombatState } from '../types/combat';
import { cloneDeep } from 'lodash';
import { cloneCombatState } from './cloneCombatState';
import { captureRoundSnapshot } from './roundSnapshot';
import { Buff, CombatItem, realms } from '../types';
import { shardsMap } from '../data/items/technique/shard';
import { randomInt } from '../util/randomInt';
import { recordConditionalStanceUse, updatePlayerStanceFromRule } from './playerStanceHandling';
import { initialisePlayerCombatEquipment } from '../util/initialisePlayerCombatEquipment';
import { initialiseEnemyCombatEquipment } from '../util/initialiseEnemyCombatEquipment';
import { techniqueMap } from '../data/techniques/techniques';
import { unknownTechnique } from '../data/techniques/none/unknownTechnique';
import { getTechniqueTypes } from '../util/techniqueTypes';
import { createBuff } from './effects/createBuff';
import { desperationStartRound, makeDesperationBuff, updateDesperationStats } from './desperation';
import { executeBuff } from './effects/executeBuff';
import { executeTechniqueEffect } from './effects/executeTechniqueEffect';
import { getTechniquePriority } from '../util/getTechniquePriority';
import { recordConsumption, hasConsumedOncePerFight } from './pillTracking';
import { createPartyMemberEntity } from '../util/createPartyMemberEntity';
import { getStartingBarrier } from '../util/getStartingBarrier';

import { triggerEffectsImpl } from './effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from './effects/triggerEffects';
import { Translatable } from '../types/translatable';
import { CombatState, InventoryItemState } from '../types/reduxState';
import { transferHordeBuffs } from './transferHordeBuffs';
import { RoundState, RoundStep } from '../types/combat';
import { resolveEnglish, tr, trTag } from '../util/translation';
import { getEffectivePillToxicity } from '../util/getEffectivePillToxicity';
import { modHooksRegistry } from '../mod/modHooks';
import { getActivePlayerPosePack } from '../util/getPlayerImages';
import { playerCombatImages } from '../util/playerCombatImages';
import { getToxicityMultiplier } from '../util/getResistance';

registerTriggerEffectFunc(triggerEffectsImpl);

const addHordeBuffs = (state: CurrentCombatState) => {
  for (let i = 1; i < state.enemies.length; i++) {
    const enemy = state.enemies[i];

    const allyBuff: Buff = {
      name: `Ally ${i}: ${resolveEnglish(enemy.displayName ?? enemy.name)}`,
      displayName: tr('Ally {i}: {enemy_name}', {
        i: i,
        enemy_name: enemy.displayName ?? enemy.name,
      }),
      icon: enemy.image,
      canStack: false,
      stats: undefined,
      stacks: 1,
      combatImage: {
        image: enemy.image,
        position: 'companion',
        scale: enemy.imageScale,
        executeImage: {
          ...(enemy.aggressiveImage ??
            enemy.offensiveImage ??
            enemy.utilityImage ??
            enemy.defensiveImage ??
            enemy.supportImage ?? { image: enemy.image }),
          scale: enemy.imageScale,
        },
      },
    };

    if (i < 5) {
      allyBuff.afterTechniqueEffects = [
        {
          kind: 'damage',
          amount: {
            value:
              calculateEnemyPower(enemy) *
              realms.indexOf(enemy.realm) *
              0.1 *
              (enemy.statMultipliers?.power ?? 1),
            stat: undefined,
          },
        },
      ];
    } else {
      allyBuff.effectHint = tr('Out of range to attack');
    }

    if (state.enemyState) {
      mutateCombatEntity(state.enemyState, (e) => {
        e.buffs.push(allyBuff);
      });
    }
  }
};

const clampEntityStats = (entity: CombatEntity | undefined) => {
  if (!entity) return;
  // postAdvance clamps every entity after every step, but a step mutates only the
  // one or two entities it touched. Both inputs to the clamp (the buffs and stats
  // the maxes are computed from, and the hp/toxicity being compared against them)
  // live on the entity, and _statStamp is the canonical "this entity changed"
  // signal that mutateCombatEntity and invalidateEntityHash both advance. So an
  // unchanged stamp means the two getActualStat calls below would recompute the
  // same maxes and find nothing over them, exactly as they did last time.
  if (entity._lastClampStamp === (entity._statStamp ?? 0)) return;
  // Only maxhp/maxtoxicity are needed to clamp. Computing the full variable set
  // here (50+ getActualStat calls per entity, per step) was a major cost; these
  // two maxes do not depend on the opponent, so compute them directly.
  const baseMaxes = {
    maxhp: entity.stats.maxhp,
    maxtoxicity: entity.stats.maxtoxicity,
    maxbarrier: entity.stats.maxbarrier,
  };
  const maxhp = getActualStat('maxhp', entity, baseMaxes);
  const maxtoxicity = getActualStat('maxtoxicity', entity, baseMaxes);
  if (entity.stats.hp > maxhp || entity.stats.toxicity > maxtoxicity) {
    mutateCombatEntity(entity, (e) => {
      if (e.stats.hp > maxhp) e.stats.hp = maxhp;
      if (e.stats.toxicity > maxtoxicity) e.stats.toxicity = maxtoxicity;
    });
  }
  // Recorded after the clamp, because the mutate above advances the stamp again.
  entity._lastClampStamp = entity._statStamp ?? 0;
};

const postAdvance = (state: CurrentCombatState) => {
  clampEntityStats(state.playerState);
  for (const member of state.playerState?.party ?? []) {
    clampEntityStats(member);
  }

  clampEntityStats(state.enemyState);
  for (const member of state.enemyState?.party ?? []) {
    clampEntityStats(member);
  }
};

/**
 * Fills part of the entity's barrier from its Meridians as combat opens. Max
 * Barrier is read through getActualStat rather than off entity.stats so any buff
 * equipment applied during combat setup counts towards the fill, and the same
 * three base maxes clampEntityStats uses are passed so the lookup stays cheap.
 */
const applyMeridianStartingBarrier = (entity: CombatEntity, state: CurrentCombatState) => {
  if (entity.startingBarrierPercent === undefined) return;

  const maxBarrier = getActualStat('maxbarrier', entity, {
    maxhp: entity.stats.maxhp,
    maxtoxicity: entity.stats.maxtoxicity,
    maxbarrier: entity.stats.maxbarrier,
  });
  const originalBarrier = getStartingBarrier(entity.startingBarrierPercent, maxBarrier);
  const barrier = applyTechniqueAmplifiers(
    originalBarrier,
    entity,
    entity,
    'barrier',
    state,
    [],
    undefined,
    'combat.startingBarrier',
  ).modifiedAmount;
  if (barrier <= 0) return;

  mutateCombatEntity(entity, (e) => {
    e.stats.barrier = barrier;
  });
  triggerEffects(
    'barrierGained',
    entity,
    entity,
    state,
    [],
    undefined,
    { barrierAmount: barrier },
    'combat.startingBarrier',
  );

  const entityName = entity.displayName ?? entity.name;
  const playerFullName =
    entity === state.playerState
      ? `${state.player?.forename ?? ''} ${state.player?.surname ?? ''}`.trim()
      : '';
  const enemyDefName =
    entity === state.enemyState
      ? (state.enemies[0]?.displayName ?? state.enemies[0]?.name)
      : undefined;
  const sourceName: Translatable = playerFullName
    ? trTag('itm', playerFullName)
    : enemyDefName
      ? trTag('itm', enemyDefName)
      : entityName
        ? trTag('itm', entityName)
        : tr('Party Member');

  getOrCreateEffectTracking('Meridians', entity, entity.image, 'darkgrey').barrier += barrier;

  createLog({
    combatState: state,
    path: 'combat.init',
    entity,
    message: tr(`{source}'s meridians grant {barrier} barrier`, {
      source: sourceName,
      barrier: `<num>${barrier}</num>`,
    }),
  });
};

/**
 * Buffs that turn the holder's own barrier against them (Martyred Zeal) strip
 * every point of it once combat setup is done, so they never open a fight
 * holding barrier the meridian fill or an onCombatStart effect handed over.
 */
const applyCombatStartBarrierRemoval = (entity: CombatEntity, state: CurrentCombatState) => {
  if (entity.stats.barrier <= 0) return;
  if (!entity.buffs.some((buff) => buff.removeBarrierOnCombatStart)) return;

  mutateCombatEntity(entity, (e) => {
    e.stats.barrier = 0;
  });

  createLog({
    combatState: state,
    path: 'combat.init',
    entity,
    message: tr('Barrier removed at the start of combat'),
  });
};

export const initCombat = (
  payload: CombatState,
  flags: Record<string, number>,
  inventoryItems: InventoryItemState[],
  onOpeningStep?: (state: CurrentCombatState) => void,
): CurrentCombatState => {
  // At combat start, there are no debuffs with applicationEntity references yet
  // (those only get created during combat), so we can just clone directly
  let playerState: CombatEntity = cloneDeep(payload.playerState!);

  // Production builds assign non-deterministic URLs to assets (collision resolution
  // between same-named files differs per build), so image URLs stored in saves go
  // stale. Re-derive all player image fields from the authoritative player data so
  // an in-combat save always displays the correct portraits regardless of which
  // build produced it.
  //
  // Skip this for solo-lifeform inner-world combat: the figment carries its own
  // imagery from the lifeform definition and should not be replaced by the
  // player's avatar.
  if (payload.player && playerState.entityType !== 'Lifeform') {
    // Re-derive the pose pack using both the game flags and the just-cloned
    // combat entity's live variables (hp, maxhp, every active buff name and
    // flag, etc.). This is the same merge contract used during entity
    // creation: locals override flags on collision so a flag named `hp`
    // cannot mask the combat-entity `hp` that the variant condition cares
    // about.
    const liveVariables = getVariablesFromEntity(playerState).asRecord();
    const posePack = getActivePlayerPosePack(
      payload.player.sex,
      payload.player.imageIndex,
      payload.player.customImagePath,
      payload.player.customImages,
      flags,
      liveVariables,
      payload.player.imageId,
    );
    // Uploaded poses own their framing. Keep externally adjusted scales for other sprites.
    Object.assign(
      playerState,
      playerCombatImages(posePack, payload.player.customImages ? undefined : playerState),
    );
  }

  let enemies = cloneDeep(payload.enemies);

  // Apply onBeforeCombat mod hooks
  const beforeCombatHooks = modHooksRegistry.getHooks().onBeforeCombat;
  if (beforeCombatHooks.length > 0) {
    for (const interceptor of beforeCombatHooks) {
      try {
        const result = interceptor(enemies, playerState, flags);
        if (result && Array.isArray(result.enemies) && result.playerState) {
          enemies = result.enemies;
          playerState = result.playerState;
        }
      } catch (e) {
        console.error('[Mod API] onBeforeCombat hook error:', e);
      }
    }
  }

  const enemyState: CombatEntity = cloneDeep(payload.enemyState!);

  // Seed round=0 on every combat entity so the stance-rule evaluator can read
  // the `round` variable from the very first `getVariablesFromEntity` call
  // (roundNum is incremented only in endRound). Player-state/enemy-state are
  // already cloned above, so this is safe to set directly.
  //
  // Drop the runtime caches at the same time. `state.combat` is persisted, so an
  // entity can arrive here as a JSON copy out of a save file, carrying a copy of
  // `_buffIndexes` with it. That index is invalid twice over: its buckets hold
  // clones rather than references into `entity.buffs`, and an index written before
  // a bucket existed has no such key at all, so createBuff throws iterating
  // `interceptBuff`. Clearing forces a rebuild against the live buff list.
  playerState.currentRound = 0;
  invalidateEntityHash(playerState);
  for (const member of playerState.party ?? []) {
    member.currentRound = 0;
    invalidateEntityHash(member);
  }
  enemyState.currentRound = 0;
  invalidateEntityHash(enemyState);
  for (const member of enemyState.party ?? []) {
    member.currentRound = 0;
    invalidateEntityHash(member);
  }

  const initialEnemyCount = enemies.length;
  playerState.enemyCount = initialEnemyCount;
  invalidateEntityHash(playerState);
  for (const member of playerState.party ?? []) {
    member.enemyCount = initialEnemyCount;
    invalidateEntityHash(member);
  }

  // Initialize phase tracking for multi-phase enemies
  const firstEnemy = enemies[0];
  const allPhases = firstEnemy?.phases ? [firstEnemy, ...firstEnemy.phases] : [firstEnemy];

  const state: CurrentCombatState = {
    player: cloneDeep(payload.player),
    playerState,
    playerStanceData: {
      playerStanceIndex: 0,
      usedPlayerStanceOpeners: [],
      lastPlayerStance: '',
    },
    lastEnemyStance: undefined,
    breakthrough: cloneDeep(payload.breakthrough),
    enemies: enemies,
    foughtEnemies: cloneDeep(enemies),
    enemyState,
    currentPhase: 0,
    allPhases: cloneDeep(allPhases),
    phaseTransitioning: false,
    roundNum: 0,
    consumedPills: 0,
    loot: [],
    combatState: undefined,
    kills: [],
    qi: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    enemyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    inventoryItems: inventoryItems,
    noEnhancement: payload.noEnhancement,
    noCrit: payload.noCrit,
    trainingMode: payload.trainingMode,
    isSpar: payload.isSpar,
    roundState: undefined,
    combatLog: [], // Initialize the combat log
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    gameFlags: flags,
    permanentStatChanges: {},
  };

  // Add initial combat log entries
  createLog({
    combatState: state,
    path: 'combat.init',
    entity: 'System',
    message: tr('Combat Initiated'),
  });
  createLog({
    combatState: state,
    path: 'combat.init',
    entity: 'System',
    message: tr('Player: {name}', {
      name: `<itm>${state.player?.forename + ' ' + state.player?.surname || 'Unknown'}</itm>`,
    }),
  });
  createLog({
    combatState: state,
    path: 'combat.init',
    entity: 'System',
    message: tr('Enemy: {name}', {
      name: trTag('itm', state.enemies[0]?.displayName ?? state.enemies[0]?.name ?? 'Unknown'),
    }),
  });

  enemyState.animations = ['spawn'];

  playerState.messages = [];
  playerState.animations = [];

  mutateCombatEntity(playerState, (e) => {
    e.stats.barrier = 0;
  });

  playerState.stance = {
    ...playerState.stance,
    techniques: playerState.stance.techniques?.filter((e) => e.name) ?? [],
  };

  // Skip player equipment and party for solo-lifeform inner-world combat:
  // the figment fights alone, with its own gear-less stats and no companions.
  const isLifeformCombat = playerState.entityType === 'Lifeform';

  if (!isLifeformCombat) {
    initialisePlayerCombatEquipment(state.player!, playerState, state);
  }

  // Issue #10563: guard the enemy-side init so a partial combat snapshot
  // (enemies=[] but enemyState populated) does not crash the React mount.
  const leadingEnemy = state.enemies[0];
  if (leadingEnemy) {
    initialiseEnemyCombatEquipment(leadingEnemy, enemyState, state);

    if (leadingEnemy.party) {
      enemyState.party = leadingEnemy.party.map((config, i) =>
        createPartyMemberEntity(config, i, flags, 'enemy'),
      );

      for (const partyMember of enemyState.party) {
        initialiseEnemyCombatEquipment(leadingEnemy, partyMember, state);
      }
    }
  }

  // Initialize player party members (if player entity supports it)
  if (!isLifeformCombat && state.player?.party && state.player.party.length > 0) {
    playerState.party = state.player.party.map((config, i) =>
      createPartyMemberEntity(config, i, flags, 'player'),
    );

    for (const partyMember of playerState.party) {
      initialisePlayerCombatEquipment(state.player, partyMember, state);
    }
  }

  // Propagate noCrit flag onto player-side entities so getVariablesFromEntity handles it
  if (payload.noCrit) {
    playerState.noCrit = true;
    if (playerState.party) {
      for (const partyMember of playerState.party) {
        partyMember.noCrit = true;
      }
    }
  }

  addHordeBuffs(state);

  if (leadingEnemy) {
    enemyState.usedOverrides = leadingEnemy.rotationOverrides.map(() => false);
    updateEnemyStance(leadingEnemy, enemyState, playerState, state);
  }

  // Runs after equipment so the fill measures the Max Barrier each side
  // actually fights with, and before onCombatStartEffects so a buff can react
  // to the barrier being there.
  applyMeridianStartingBarrier(playerState, state);
  applyMeridianStartingBarrier(enemyState, state);

  for (const buff of playerState.buffs) {
    if (buff.onCombatStartEffects) {
      onOpeningStep?.(state);
      executeBuff(buff.onCombatStartEffects, buff, playerState, enemyState, state, []);
    }
  }

  for (const buff of enemyState.buffs) {
    if (buff.onCombatStartEffects) {
      onOpeningStep?.(state);
      executeBuff(buff.onCombatStartEffects, buff, enemyState, playerState, state, []);
    }
  }

  applyCombatStartBarrierRemoval(playerState, state);
  for (const partyMember of playerState.party ?? []) {
    applyCombatStartBarrierRemoval(partyMember, state);
  }
  applyCombatStartBarrierRemoval(enemyState, state);
  for (const partyMember of enemyState.party ?? []) {
    applyCombatStartBarrierRemoval(partyMember, state);
  }

  // Log initial buffs and stances
  createLog({
    combatState: state,
    path: 'combat.init',
    entity: 'System',
    message: tr('Initial Buffs and Stances:'),
  });
  playerState.buffs.forEach((buff) => {
    createLog({
      combatState: state,
      path: 'combat.init',
      entity: 'Player',
      message: tr(`Player Buff: {name} ({stacks} [[{stacks} | 1 : stack | stacks]])`, {
        name: `<itm>${buff.name}</itm>`,
        stacks: `<num>${buff.stacks}</num>`,
      }),
    });
  });
  enemyState.buffs.forEach((buff) => {
    createLog({
      combatState: state,
      path: 'combat.init',
      entity: 'Enemy',
      message: tr(`Enemy Buff: {name} ({stacks} [[{stacks} | 1 : stack | stacks]])`, {
        name: `<itm>${buff.name}</itm>`,
        stacks: `<num>${buff.stacks}</num>`,
      }),
    });
  });

  updatePlayerStanceFromRule(payload.player!, playerState, state);

  // Initialize party member stances based on their rotation rules
  if (playerState.party) {
    for (const partyMember of playerState.party) {
      updatePartyMemberStance(partyMember, enemyState, state);
    }
  }
  if (enemyState.party) {
    for (const partyMember of enemyState.party) {
      updatePartyMemberStance(partyMember, playerState, state);
    }
  }

  // Pre-calculate loot for all enemies
  // Collect all player technique types for shard weighting
  const playerTechniqueTypes = new Set<string>();
  for (const stance of payload.player?.stances ?? []) {
    for (const techniqueName of stance.techniques ?? []) {
      const technique = techniqueMap[techniqueName] ?? unknownTechnique;

      for (const t of getTechniqueTypes(technique)) {
        playerTechniqueTypes.add(t);
      }
    }
  }

  state.enemies.forEach((enemy, _index) => {
    // Multi-phase enemies: only calculate loot once for the base enemy (not for phases)
    // Phases are stored in allPhases, but we only process the enemies array
    const lootItems: Item[] = [];

    // Calculate item drops
    for (const drop of enemy.drops) {
      if (drop.condition && !evalExp(drop.condition, flags)) {
        continue;
      }

      if (Math.random() <= drop.chance) {
        lootItems.push({ ...drop.item, stacks: drop.amount });
      }
    }

    // Calculate shard drops with player technique weighting
    let shardCount = 3;
    if (enemy.realmProgress === 'Middle') {
      shardCount = 4;
    } else if (enemy.realmProgress === 'Late') {
      shardCount = 5;
    }

    if (enemy.shardMult !== undefined) {
      shardCount = Math.ceil(shardCount * enemy.shardMult);
    }

    for (let i = 0; i < shardCount; i++) {
      const realmMap = shardsMap[enemy.realm];
      if (!realmMap) {
        continue;
      }

      const shardPool = [...Object.values(realmMap)];
      if (shardPool.length > 0) {
        // Weight based on all equipped stances, not just current
        for (const techType of playerTechniqueTypes) {
          const playerBias = realmMap[techType];
          if (playerBias) {
            shardPool.push(playerBias);
          }
        }

        const shard = shardPool[randomInt(0, shardPool.length - 1)];
        lootItems.push({ ...shard, stacks: 1 });
      }
    }

    // Calculate qi drops
    const qiAmount =
      Math.floor(
        getRealmQi(enemy.realm, enemy.realmProgress) *
          0.006 *
          getQiAbsorptionMultiplier(state.player!, state.breakthrough),
      ) * (enemy.qiMult ?? 1);

    state.precalculatedLoot.push({ items: lootItems, qi: qiAmount });
  });

  // A starting buff that reduces maxhp (e.g. Symbiotic Bond from the
  // health-reduce room, barbed cuirass, etc.) is pushed onto the player's buff
  // list AFTER createPlayerCombatEntity already clamped hp to the pre-buff
  // maxhp, so the player can otherwise start combat with current hp above
  // their now-lower maxhp. postAdvance runs after every round step but not
  // at combat start, so clamp here too before capturing the round 0 baseline.
  postAdvance(state);

  for (const entity of [
    playerState,
    enemyState,
    ...(playerState.party ?? []),
    ...(enemyState.party ?? []),
  ]) {
    entity.combatStartMaxhp = getVariablesFromEntity(entity).get('maxhp');
    invalidateEntityHash(entity);
  }

  // Capture the round 0 baseline (HP, barrier, buffs, effects) so the combat
  // results graphs show the starting values rather than jumping straight to
  // whatever state existed after round 1 finished. Captured after start-of-combat
  // buffs have applied, so onCombatStartEffects are visible at round 0.
  captureRoundSnapshot(state, 0);

  return state;
};

/**
 * Builds the round's per-entity technique lists and the priority-sorted turn queue
 * from the entities' current stances. Pure: it only reads `state` and returns a fresh
 * RoundState, performing no RNG, pill consumption, or state mutation. Used both to
 * begin a real round and to render an always-visible preview of the upcoming round.
 */
export const buildRoundState = (state: CurrentCombatState): RoundState => {
  const roundState: RoundState = {
    player: {
      techniques:
        state.playerState!.stats.hp > 0
          ? state.playerState!.stance.techniques.map((e, i) => ({ ...e, i }))
          : [],
      used: [],
      doneUltimate: false,
    },
    playerArtefacts: state.playerState!.artefacts.map((e) => ({
      techniques: e.techniques.map((e, i) => ({ ...e, i })),
      used: [],
      animations: [],
    })),
    playerParty: (state.playerState!.party ?? []).map((partyMember) => ({
      techniques:
        partyMember.stats.hp > 0 ? partyMember.stance.techniques.map((e, i) => ({ ...e, i })) : [],
      used: [],
      doneUltimate: false,
    })),
    enemy: {
      techniques:
        state.enemyState!.stats.hp > 0
          ? state.enemyState!.stance.techniques.map((e, i) => ({ ...e, i }))
          : [],
      used: [],
      doneUltimate: false,
    },
    enemyArtefacts: state.enemyState!.artefacts.map((e) => ({
      techniques: e.techniques.map((e, i) => ({ ...e, i })),
      used: [],
      animations: [],
    })),
    enemyParty: (state.enemyState!.party ?? []).map((partyMember) => ({
      techniques:
        partyMember.stats.hp > 0 ? partyMember.stance.techniques.map((e, i) => ({ ...e, i })) : [],
      used: [],
      doneUltimate: false,
    })),
    roundQueue: [],
    delay: 0,
  };

  const stanceLengths: number[] = [
    roundState.player.techniques.length,
    roundState.enemy.techniques.length,
    ...roundState.playerArtefacts.map((e) => e.techniques.length),
    ...roundState.enemyArtefacts.map((e) => e.techniques.length),
    ...roundState.playerParty.map((e) => e.techniques.length),
    ...roundState.enemyParty.map((e) => e.techniques.length),
  ];
  const roundLength = Math.max(...stanceLengths);

  // When the enemy fields horde allies (extra enemies collapsed into passive
  // "Ally N" afterTechnique damage on the main enemy), a low-priority support
  // opener would let the enemy act before the player while the ally passives
  // chip the player down. Force every enemy technique to be considered at
  // minimum offensive (priority 4) so it can never be scheduled ahead of the
  // player's own turn on the strength of being a support/defensive/utility move.
  const OFFENSIVE_PRIORITY = 4;
  const enemyHasHorde = state.enemies.length > 1;
  const getEnemyTechniquePriority = (
    technique: Parameters<typeof getTechniquePriority>[0],
  ): number => {
    const priority = getTechniquePriority(technique);
    return enemyHasHorde ? Math.max(priority, OFFENSIVE_PRIORITY) : priority;
  };

  roundState.roundQueue.push({ kind: 'buffsStart' });

  // Build technique queue by collecting all techniques and sorting by priority
  for (let i = 0; i < roundLength; i++) {
    interface TechniqueEntry {
      priority: number;
      step: RoundStep;
      isPlayer: boolean; // Used for tiebreaker
    }

    const techniquesThisSlot: TechniqueEntry[] = [];

    // Player root technique
    const playerTech = roundState.player.techniques[i];
    if (playerTech) {
      techniquesThisSlot.push({
        priority: getTechniquePriority(playerTech),
        step: { kind: 'player' },
        isPlayer: true,
      });
    }

    // Player party member techniques
    for (let p = 0; p < roundState.playerParty.length; p++) {
      const partyTech = roundState.playerParty[p].techniques[i];
      if (partyTech) {
        techniquesThisSlot.push({
          priority: getTechniquePriority(partyTech),
          step: { kind: 'playerParty', index: p },
          isPlayer: true,
        });
      }
    }

    // Player artefact techniques (use priority 999 - artifacts execute after techniques)
    for (let a = 0; a < roundState.playerArtefacts.length; a++) {
      const artefact = roundState.playerArtefacts[a];
      if (artefact.techniques.length > i) {
        techniquesThisSlot.push({
          priority: 999,
          step: { kind: 'playerArtefact', index: a },
          isPlayer: true,
        });
      }
    }

    // Enemy root technique
    const enemyTech = roundState.enemy.techniques[i];
    if (enemyTech) {
      techniquesThisSlot.push({
        priority: getEnemyTechniquePriority(enemyTech),
        step: { kind: 'enemy' },
        isPlayer: false,
      });
    }

    // Enemy party member techniques
    for (let p = 0; p < roundState.enemyParty.length; p++) {
      const partyTech = roundState.enemyParty[p].techniques[i];
      if (partyTech) {
        techniquesThisSlot.push({
          priority: getEnemyTechniquePriority(partyTech),
          step: { kind: 'enemyParty', index: p },
          isPlayer: false,
        });
      }
    }

    // Enemy artefact techniques (use priority 999 - artifacts execute after techniques)
    for (let a = 0; a < roundState.enemyArtefacts.length; a++) {
      const artefact = roundState.enemyArtefacts[a];
      if (artefact.techniques.length > i) {
        techniquesThisSlot.push({
          priority: 999,
          step: { kind: 'enemyArtefact', index: a },
          isPlayer: false,
        });
      }
    }

    // Sort by priority (lower priority goes first), player wins ties
    techniquesThisSlot.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.isPlayer ? -1 : 1; // Player goes first on tie
    });

    // Add to queue in sorted order
    for (const entry of techniquesThisSlot) {
      roundState.roundQueue.push(entry.step);
    }
  }

  roundState.roundQueue.push({ kind: 'buffs' });
  roundState.roundQueue.push({ kind: 'end' });

  return roundState;
};

const beginRoundInner = (state: CurrentCombatState): CurrentCombatState => {
  state = cloneCombatState(state);

  const playerState = state.playerState;
  const enemyState = state.enemyState;
  if (state.player && playerState && state.playerStanceData) {
    recordConditionalStanceUse(state.player.stances, playerState.stance, state.playerStanceData);
  }
  const enemyStances = state.enemies[0]?.playerStyleStances;
  if (enemyState?.enemyStanceData && enemyStances) {
    recordConditionalStanceUse(enemyStances, enemyState.stance, enemyState.enemyStanceData);
  }
  for (const member of state.playerState?.party ?? []) {
    if (member.stats.hp <= 0 || !member.enemyStanceData || !member.playerStyleStances) continue;
    recordConditionalStanceUse(member.playerStyleStances, member.stance, member.enemyStanceData);
  }
  for (const member of state.enemyState?.party ?? []) {
    if (member.stats.hp <= 0 || !member.enemyStanceData || !member.playerStyleStances) continue;
    recordConditionalStanceUse(member.playerStyleStances, member.stance, member.enemyStanceData);
  }

  // Reset phase transitioning flag at the start of new round
  state.phaseTransitioning = false;

  const key =
    state.playerState!.stance.name +
    state.playerState!.stance.techniques.map((e) => e.name).join(',');
  state.stanceTracking = { ...(state.stanceTracking ?? {}) };

  const tracking = {
    ...(state.stanceTracking[key] ?? {
      name: state.playerState!.stance.name,
      techniques: state.playerState!.stance.techniques.map((e) => e.name),
      count: 0,
    }),
  };
  tracking.count++;
  state.stanceTracking[key] = tracking;

  // Track party member stances. Keyed by the member's stable partyMemberIndex,
  // not its live array position: once a member dies it is pruned and the array
  // reindexes, so keying by position would misattribute a survivor's stances to
  // its dead predecessor's slot. The results dialog reads back by the same
  // stable index.
  state.partyStanceTracking = { ...(state.partyStanceTracking ?? {}) };
  if (state.playerState?.party) {
    for (let i = 0; i < state.playerState.party.length; i++) {
      const partyMember = state.playerState.party[i];
      const trackingKey = partyMember.partyMemberIndex ?? i;
      if (partyMember.stats.hp > 0 && partyMember.stance) {
        const partyKey =
          partyMember.stance.name + partyMember.stance.techniques.map((e) => e.name).join(',');

        if (!state.partyStanceTracking[trackingKey]) {
          state.partyStanceTracking[trackingKey] = {};
        }
        state.partyStanceTracking[trackingKey] = { ...state.partyStanceTracking[trackingKey] };

        const partyTracking = {
          ...(state.partyStanceTracking[trackingKey][partyKey] ?? {
            name: partyMember.stance.name,
            techniques: partyMember.stance.techniques.map((e) => e.name),
            count: 0,
          }),
        };
        partyTracking.count++;
        state.partyStanceTracking[trackingKey][partyKey] = partyTracking;
      }
    }
  }

  // Track enemy stance usage so the combat results dialog's enemy tab can list
  // which stances the enemy ran and how often (mirrors player tracking above).
  if (state.enemyState?.stance) {
    const enemyKey =
      state.enemyState.stance.name +
      state.enemyState.stance.techniques.map((e) => e.name).join(',');
    state.enemyStanceTracking = { ...(state.enemyStanceTracking ?? {}) };

    const enemyTracking = {
      ...(state.enemyStanceTracking[enemyKey] ?? {
        name: state.enemyState.stance.name,
        techniques: state.enemyState.stance.techniques.map((e) => e.name),
        count: 0,
      }),
    };
    enemyTracking.count++;
    state.enemyStanceTracking[enemyKey] = enemyTracking;
  }

  const chosenPlayerStance =
    state.playerState?.stance.techniques
      .filter((e) => e)
      .map((e) => e.name)
      .filter((e) => e)
      .join(',') ?? '';
  if (state.playerState && state.playerState.battlesenseBonus) {
    if (chosenPlayerStance !== state.playerStanceData?.lastPlayerStance) {
      createBuff(
        {
          name: 'Battlesense',
          icon: state.playerState.image,
          canStack: false,
          stats: {
            power: {
              value: state.playerState.battlesenseBonus,
              stat: 'power',
            },
            artefactpower: {
              value: state.playerState.battlesenseBonus,
              stat: 'artefactpower',
            },
          },
          onRoundEffects: [
            {
              kind: 'negate',
            },
          ],
          stacks: 1,
        },
        1,
        state.playerState,
        state.enemyState!,
        state.playerState.animations,
        0,
        state,
        false,
        [],
      );
    }
  }
  state.playerStanceData = {
    ...(state.playerStanceData ?? { playerStanceIndex: 0, usedPlayerStanceOpeners: [] }),
    lastPlayerStance: chosenPlayerStance,
  };

  const chosenEnemyStance = state.enemyState?.stance.techniques
    .filter((e) => e)
    .map((e) => e.name)
    .filter((e) => e)
    .join(',');
  if (state.enemyState && state.enemyState.battlesenseBonus) {
    if (state.lastEnemyStance && chosenEnemyStance !== state.lastEnemyStance) {
      createBuff(
        {
          name: 'Battlesense',
          icon: state.enemyState.image,
          canStack: false,
          stats: {
            power: {
              value: state.enemyState.battlesenseBonus,
              stat: 'power',
            },
            artefactpower: {
              value: state.enemyState.battlesenseBonus,
              stat: 'artefactpower',
            },
          },
          onRoundEffects: [
            {
              kind: 'negate',
            },
          ],
          stacks: 1,
        },
        1,
        state.enemyState,
        state.playerState!,
        state.enemyState.animations,
        0,
        state,
        false,
        [],
      );
    }
  }
  state.lastEnemyStance = chosenEnemyStance;

  // Desperation. Nothing caps the round count, so once the fight has run past
  // `desperationStartRound` both combatants gain a stack at the start of every
  // round. After round 100 the damage ramp accelerates and sustain penalties grow.
  if (state.roundNum >= desperationStartRound) {
    if (state.playerState) {
      createBuff(
        makeDesperationBuff(state.playerState.image, state.roundNum),
        1,
        state.playerState,
        state.enemyState!,
        state.playerState.animations,
        0,
        state,
        false,
        [],
      );
      updateDesperationStats(state.playerState, state.roundNum);
    }
    if (state.enemyState) {
      createBuff(
        makeDesperationBuff(state.enemyState.image, state.roundNum),
        1,
        state.enemyState,
        state.playerState!,
        state.enemyState.animations,
        0,
        state,
        false,
        [],
      );
      updateDesperationStats(state.enemyState, state.roundNum);
    }
  }

  if (state.enemies.length > 0) {
    const enemy = state.enemyState!;
    if (!getVariablesFromEntity(enemy).get('pillsDisabled')) {
      for (let i = 0; i < enemy.stats.pillsPerRound; i++) {
        doEnemyConsumePill(state.enemies[0], enemy, state.playerState!, state);
      }
    }
  }

  state.roundState = buildRoundState(state);

  clearAnimations(state);
  state.playerState!.messages = [];
  state.enemyState!.messages = [];

  // Log round start
  createLog({
    combatState: state,
    path: 'combat.round',
    entity: 'System',
    message: tr(`Round {round} Started`, { round: `<num>${state.roundNum + 1}</num>` }),
  });

  if (modHooksRegistry.getHooks().onCombatRoundStart.length > 0) {
    for (const interceptor of modHooksRegistry.getHooks().onCombatRoundStart) {
      try {
        const result = interceptor(state);
        if (result) {
          state = result;
        }
      } catch (e) {
        console.error('[Mod API] onCombatRoundStart hook error:', e);
      }
    }
  }

  return state;
};

// Round-start processing also runs effects/buffs; scope it so its
// getVariablesFromEntity calls share one stat snapshot per entity.
export const beginRound = (state: CurrentCombatState): CurrentCombatState => {
  beginStatSnapshotScope();
  try {
    return beginRoundInner(state);
  } finally {
    endStatSnapshotScope();
  }
};

export const consumedMessages = (state: CurrentCombatState): CurrentCombatState => {
  state = cloneCombatState(state);

  state.playerState!.messages = [];
  state.enemyState!.messages = [];

  return state;
};

const doConsumePill = (
  pill: CombatPillItem | ConcoctionItem | CombatItem,
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
) => {
  const variables = getVariablesFromEntity(source, target);

  // Only apply toxicity if the pill is a CombatPillItem
  if (pill.kind === 'pill' && pill.pillKind === 'combat') {
    const toxMultiplier = getToxicityMultiplier(variables.get('resistance') ?? 0);
    const toxAmount =
      pill.toxicity > 0
        ? Math.max(1, Math.ceil(getEffectivePillToxicity(pill, source.realm, toxMultiplier)))
        : 0;
    mutateCombatEntity(source, (e) => {
      e.stats.toxicity += toxAmount;
    });
  }

  // Log pill consumption
  createLog({
    combatState,
    entity: source,
    path: 'combat.pill',
    message: tr(`{subject} consumed {pill}`, {
      subject: source === combatState.playerState ? tr('Player') : tr('Enemy'),
      pill: `<itm>${pill.name}</itm>`,
    }),
  });

  for (const effect of pill.effects) {
    executeTechniqueEffect(
      effect,
      0,
      variables,
      source,
      target,
      source.animations,
      combatState,
      [],
      undefined,
      undefined,
      pill.name,
      pill.icon,
      rarityToColour[pill.rarity],
    );
  }

  source.messages.push({
    id: getNextMessageId(),
    text: pill.name,
    bindPoint: 'technique',
    color: 'white',
    lifetime: messageDuration,
  });

  // Fire onConsumeItem mod hooks
  const onConsumeItemHooks = modHooksRegistry.getHooks().onConsumeItem;
  for (const interceptor of onConsumeItemHooks) {
    try {
      interceptor(pill, target, combatState.gameFlags);
    } catch (e) {
      console.error('[Mod API] onConsumeItem hook error:', e);
    }
  }
};

export const consumePill = (
  state: CurrentCombatState,
  payload: CombatPillItem,
): CurrentCombatState => {
  if (getVariablesFromEntity(state.playerState!).get('pillsDisabled')) {
    return state;
  }
  if (payload.oncePerFight && hasConsumedOncePerFight(state.pillTracking)) {
    return state;
  }
  state = cloneCombatState(state);
  clearAnimations(state);

  state.consumedPills++;

  doConsumePill(payload, state.playerState!, state.enemyState!, state);

  state.pillTracking = recordConsumption(state.pillTracking, payload, 1);

  return state;
};

export const applyConcoction = (
  state: CurrentCombatState,
  payload: ConcoctionItem,
): CurrentCombatState => {
  if (getVariablesFromEntity(state.playerState!).get('pillsDisabled')) {
    return state;
  }
  state = cloneCombatState(state);
  clearAnimations(state);

  state.consumedPills++;

  doConsumePill(payload, state.playerState!, state.enemyState!, state);

  state.pillTracking = recordConsumption(state.pillTracking, payload, 1);

  return state;
};

export const applyCombatConsumable = (
  state: CurrentCombatState,
  payload: CombatItem,
): CurrentCombatState => {
  if (getVariablesFromEntity(state.playerState!).get('pillsDisabled')) {
    return state;
  }
  state = cloneCombatState(state);
  clearAnimations(state);

  state.consumedPills++;

  doConsumePill(payload, state.playerState!, state.enemyState!, state);

  state.pillTracking = recordConsumption(state.pillTracking, payload, 1);

  return state;
};

const doLoseCombat = (
  state: CurrentCombatState,
  reason: NonNullable<CurrentCombatState['defeatReason']>,
) => {
  state.defeatReason = reason;
  state.combatState = 'defeat';

  // Log combat defeat
  createLog({
    combatState: state,
    path: 'combat.defeat',
    entity: 'System',
    message: tr('Combat Defeat'),
  });

  if (state.loot.length > 0) {
    state.loot = [...state.loot];

    const rnd = new Prando();

    const count = Math.floor(state.loot.length / 2);
    for (let i = 0; i < count; i++) {
      const index = rnd.next(0, state.loot.length);
      state.loot.splice(index, 1);
    }

    // Log lost loot
    createLog({
      combatState: state,
      path: 'combat.defeat',
      entity: 'System',
      message: tr(`Lost {count} [[{count} | 1 : item | items]] from loot due to defeat`, {
        count: `<num>${count}</num>`,
      }),
    });
  }
};

const killEnemy = (state: CurrentCombatState) => {
  state.loot = [...state.loot];
  const enemy = state.enemies[0];

  if (!enemy) {
    state.combatState = 'victory';
    return;
  }

  state.kills = [
    ...state.kills,
    {
      name: enemy.name,
      displayName: enemy.displayName,
    },
  ];

  // Log enemy defeated
  createLog({
    combatState: state,
    path: 'combat.victory',
    entity: 'System',
    message: tr(`Enemy Defeated: <itm>{enemyName}</itm>`, {
      enemyName: enemy.displayName ?? enemy.name,
    }),
  });

  // Use pre-calculated loot instead of recalculating
  if (state.precalculatedLoot.length > 0) {
    const precalculatedLoot = state.precalculatedLoot[0];

    // Add the pre-calculated items to actual loot
    state.loot.push(...precalculatedLoot.items);
    state.qi += precalculatedLoot.qi;

    // Log the loot drops
    for (const item of precalculatedLoot.items) {
      if (item.kind === 'technique' && item.subKind === 'shard') {
        createLog({
          combatState: state,
          path: 'combat.victory',
          entity: 'System',
          message: tr(`Shard: {shardName}`, {
            shardName: trTag('itm', item.displayName ?? item.name),
          }),
        });
      } else {
        createLog({
          combatState: state,
          path: 'combat.victory',
          entity: 'System',
          message: tr(`Loot: {itemName} x{itemCount}`, {
            itemName: trTag('itm', item.displayName ?? item.name),
            itemCount: `<num>${item.stacks}</num>`,
          }),
        });
      }
    }

    if (precalculatedLoot.qi > 0) {
      createLog({
        combatState: state,
        path: 'combat.victory',
        entity: 'System',
        message: tr(`Qi gained: {qiAmount}`, { qiAmount: `<num>${precalculatedLoot.qi}</num>` }),
      });
    }

    // Remove this enemy's pre-calculated loot (first in array)
    state.precalculatedLoot = [...state.precalculatedLoot];
    state.precalculatedLoot.splice(0, 1);
  }

  state.enemies = [...state.enemies];
  state.enemies.splice(0, 1);

  if (state.playerState) {
    mutateCombatEntity(state.playerState, (entity) => {
      entity.enemyCount = state.enemies.length;
    });
  }
  state.playerState?.party?.forEach((member) => {
    mutateCombatEntity(member, (entity) => {
      entity.enemyCount = state.enemies.length;
    });
  });

  if (state.enemies.length > 0) {
    // Capture the dying enemy's state before replacing it below; the helper
    // walks its buff list to carry over marked buffs onto the next enemy.
    const priorEnemyState = state.enemyState;

    state.enemyState = createEnemyCombatEntity(state.enemies[0], state.gameFlags);
    state.enemyState.usedOverrides = state.enemies[0].rotationOverrides.map(() => false);
    state.enemyState.animations = ['spawn'];

    // Carry any buffs the prior enemy was holding that opted into horde
    // transfer over to the fresh enemy, preserving stacks / internal state.
    // Pushing through mutateCombatEntity rebuilds the structural hash and
    // stat stamps so the next step's stat snapshots pick the buffs up.
    transferHordeBuffs(priorEnemyState, state.enemyState);

    initialiseEnemyCombatEquipment(state.enemies[0], state.enemyState, state);
    addHordeBuffs(state);

    updateEnemyStance(state.enemies[0], state.enemyState, state.playerState!, state);
    state.lastEnemyStance = undefined;
    // Reset loot burst flag for new enemy
    state.lootBurstTriggered = false;
    // Log new enemy
    createLog({
      combatState: state,
      path: 'combat.nextEnemy',
      entity: 'System',
      message: tr(`New Enemy Appeared: {enemyName}`, {
        enemyName: `<itm>${state.enemies[0].name}</itm>`,
      }),
    });
  } else {
    state.combatState = 'victory';
    // Log combat victory
    createLog({
      combatState: state,
      path: 'combat.victory',
      entity: 'System',
      message: tr('Combat Victory!'),
    });
  }
};

const advanceRoundInner = (
  state: CurrentCombatState,
  // When true the caller already owns `state` (it was cloned once up front) and the
  // per-step clone is skipped, mutating in place. Used by advanceRoundBurst.
  mutateInPlace = false,
  onEffect?: () => void,
): CurrentCombatState => {
  if (!mutateInPlace) {
    state = cloneCombatState(state);
  }
  if (!state.roundState) {
    return state;
  }

  state.roundState = { ...state.roundState };
  state.roundState.roundQueue = [...state.roundState.roundQueue];

  if (state.roundState.roundQueue.length === 0) {
    endRound(state);
    return state;
  }

  const nextStep = state.roundState.roundQueue.splice(0, 1)[0];

  if (modHooksRegistry.getHooks().onCombatBeforeStep.length > 0) {
    for (const interceptor of modHooksRegistry.getHooks().onCombatBeforeStep) {
      try {
        const result = interceptor(nextStep, state);
        if (!result) continue;
        onEffect?.();
        if ('cancel' in result) {
          createLog({
            combatState: state,
            path: 'combat.round',
            entity: 'System',
            message: tr(result.logMessage),
            meta: { turnHeader: true },
          });
          return state;
        }
        state = result;
      } catch (e) {
        console.error('[Mod API] onCombatBeforeStep hook error:', e);
      }
    }
  }

  if (!state.roundState) {
    return state;
  }

  try {
    switch (nextStep.kind) {
      case 'player':
        createLog({
          combatState: state,
          path: 'combat.round.player',
          entity: 'Player',
          message: tr(`Player's Turn`),
          meta: { turnHeader: true },
        });
        doPlayerTechnique(state);
        state.roundState.delay = 500;
        break;
      case 'enemy':
        createLog({
          combatState: state,
          path: 'combat.round.enemy',
          entity: 'Enemy',
          message: tr(`Enemy's Turn`),
          meta: { turnHeader: true },
        });
        doEnemyTechnique(state);
        state.roundState.delay = !state.enemyState || state.enemyState.stats.hp <= 0 ? 0 : 500;
        break;
      case 'playerArtefact':
        createLog({
          combatState: state,
          path: 'combat.round.artefact',
          entity: 'Player',
          message: tr(`Player's Artefact Turn`),
          meta: { turnHeader: true },
        });
        doPlayerArtefactTechnique(state, nextStep.index);
        state.roundState.delay = 500;
        break;
      case 'playerParty': {
        const playerPartyMember = state.playerState?.party?.[nextStep.index];
        // A member that died earlier this round leaves its remaining turns
        // queued. Skip them with no turn header and no delay so the paced
        // driver never stalls 500ms on a turn that does nothing (mirrors the
        // dead-root handling of the `enemy` case above).
        if (!playerPartyMember || playerPartyMember.stats.hp <= 0) {
          // Still advance the round slot counter (shift the technique off
          // and push it into `used`) so the next queued player-party step
          // keeps its stable React key (`used.length + counter`). Without
          // this, the dead member's consumed slot would have c=0 and the
          // next step would too, so Motion would remount the element and
          // the action queue visually "shuffles back" by one position.
          state.roundState.playerParty = state.roundState.playerParty.map((entry, i) => {
            if (i !== nextStep.index) return entry;
            const techniques = [...entry.techniques];
            const used = [...(entry.used ?? [])];
            const technique = techniques.shift();
            if (technique) {
              used.push(technique);
            }
            return { ...entry, techniques, used };
          });
          state.roundState.delay = 0;
          break;
        }
        const playerPartyName =
          playerPartyMember.name ?? tr('Party Member {index}', { index: nextStep.index + 1 });
        createLog({
          combatState: state,
          entity: playerPartyMember,
          path: 'combat.round.player',
          message: tr(`{name}'s Turn`, { name: playerPartyName }),
          meta: { turnHeader: true },
        });
        doPlayerPartyTechnique(state, nextStep.index);
        state.roundState.delay = 500;
        break;
      }
      case 'enemyArtefact':
        createLog({
          combatState: state,
          path: 'combat.round.artefact',
          entity: 'Enemy',
          message: tr(`Enemy's Artefact Turn`),
          meta: { turnHeader: true },
        });
        doEnemyArtefactTechnique(state, nextStep.index);
        state.roundState.delay = 500;
        break;
      case 'enemyParty': {
        const enemyPartyMember = state.enemyState?.party?.[nextStep.index];
        // See the playerParty case: skip a dead member's leftover queued turns
        // instantly instead of stalling the driver on them.
        if (!enemyPartyMember || enemyPartyMember.stats.hp <= 0) {
          // Still advance the round slot counter (shift the technique off
          // and push it into `used`) so the next queued enemy-party step
          // keeps its stable React key (`used.length + counter`). Without
          // this, the dead member's consumed slot would have c=0 and the
          // next step would too, so Motion would remount the element and
          // the action queue visually "shuffles back" by one position.
          state.roundState.enemyParty = state.roundState.enemyParty.map((entry, i) => {
            if (i !== nextStep.index) return entry;
            const techniques = [...entry.techniques];
            const used = [...(entry.used ?? [])];
            const technique = techniques.shift();
            if (technique) {
              used.push(technique);
            }
            return { ...entry, techniques, used };
          });
          state.roundState.delay = 0;
          break;
        }
        const enemyPartyName =
          enemyPartyMember.name ?? tr('Enemy Party Member {index}', { index: nextStep.index + 1 });
        createLog({
          combatState: state,
          entity: enemyPartyMember,
          path: 'combat.round.enemy',
          message: tr(`{name}'s Turn`, { name: enemyPartyName }),
          meta: { turnHeader: true },
        });
        doEnemyPartyTechnique(state, nextStep.index);
        state.roundState.delay = 500;
        break;
      }
      case 'buffs':
        if (
          hasRoundBuffs(state.playerState, 'onRound') ||
          hasRoundBuffs(state.enemyState, 'onRound') ||
          hasRoundBuffs(state.playerState, 'onRoundLast') ||
          hasRoundBuffs(state.enemyState, 'onRoundLast')
        ) {
          createLog({
            combatState: state,
            path: 'combat.round.buffs',
            entity: 'System',
            message: tr(`End of round buffs`),
            meta: { turnHeader: true },
          });
          doEndOfRoundBuffs(state);
          state.roundState.delay = 500;
        } else {
          state.roundState.delay = 0;
        }
        break;
      case 'buffsStart':
        if (
          hasRoundBuffs(state.playerState, 'onRoundStart') ||
          hasRoundBuffs(state.enemyState, 'onRoundStart')
        ) {
          createLog({
            combatState: state,
            path: 'combat.round.buffs',
            entity: 'System',
            message: tr(`Start of round buffs`),
            meta: { turnHeader: true },
          });
          doStartOfRoundBuffs(state);
          state.roundState.delay = 500;
        } else {
          state.roundState.delay = 0;
        }
        break;
      case 'end':
        endRound(state);

        // Check if enemy root AND all party members are dead before moving to next enemy
        const isEnemyFullyDead =
          state.enemyState!.stats.hp <= 0 &&
          (state.enemyState!.party?.every((p) => p.stats.hp <= 0) ?? true);

        if (isEnemyFullyDead) {
          // Phase transitions now happen immediately in dealDamage/damageSelf,
          // so we just check if there are no more phases and kill the enemy
          killEnemy(state);
          // Update player stance after enemy is switched
          if (state.enemies.length > 0) {
            updatePlayerStanceFromRule(state.player!, state.playerState!, state);
          }
        } else if (state.playerState!.stats.hp <= 0) {
          doLoseCombat(state, 'death');
        } else {
          // Update player stance when enemy survives the round
          updatePlayerStanceFromRule(state.player!, state.playerState!, state);
        }
        createLog({
          combatState: state,
          path: 'combat.round.end',
          entity: 'System',
          message: tr('Round Ended'),
          meta: { roundEnd: true },
        });
        break;
    }
  } catch (error) {
    console.error(error);
    // Log to combat log so errors are visible in-game and can be reported
    if (state.playerState) {
      createLog({
        combatState: state,
        entity: state.playerState,
        path: 'combat.error',
        message: tr(`[ERROR] {message}`, {
          message: error instanceof Error ? error.message : String(error),
        }),
      });
    }
  }

  postAdvance(state);

  // Check if enemy died and trigger loot burst with pre-calculated loot (only once per enemy)
  // Don't trigger loot during phase transitions
  if (
    state.enemyState &&
    state.enemyState.stats.hp <= 0 &&
    state.enemies.length > 0 &&
    !state.combatState &&
    !state.trainingMode &&
    !state.lootBurstTriggered &&
    !state.phaseTransitioning
  ) {
    if (state.precalculatedLoot.length > 0) {
      const precalculatedLoot = state.precalculatedLoot[0];
      state.lootBurstQueue = [...state.lootBurstQueue];
      state.lootBurstQueue.push({
        id: `burst-${combatInput('clock', Date.now)}-${Math.random()}`,
        loot: precalculatedLoot.items,
        qi: precalculatedLoot.qi,
        enemyPosition: { x: 0, y: 0 }, // These will be set by the UI component
        playerPosition: { x: 0, y: 0 },
      });
      state.lootBurstTriggered = true;
    }
  }

  if (modHooksRegistry.getHooks().onCombatAfterStep.length > 0) {
    for (const interceptor of modHooksRegistry.getHooks().onCombatAfterStep) {
      try {
        const result = interceptor(nextStep, state);
        if (result) {
          onEffect?.();
          state = result;
        }
      } catch (e) {
        console.error('[Mod API] onCombatAfterStep hook error:', e);
      }
    }
  }

  return state;
};

// Scope the entire step (technique hits, triggered/reflection/on-hit buffs,
// round effects, post-step clamping) so every getVariablesFromEntity call within
// it reuses one stat snapshot per entity, refreshed only at the technique-phase
// boundaries. This is where builds with dozens of trigger buffs spend their time.
export const resolveRoundStep = (
  state: CurrentCombatState,
  owned: boolean,
  onEffect?: () => void,
): CurrentCombatState => {
  beginStatSnapshotScope();
  try {
    return advanceRoundInner(state, owned, onEffect);
  } finally {
    endStatSnapshotScope();
  }
};

export const advanceRound = (state: CurrentCombatState): CurrentCombatState =>
  resolveRoundStep(state, false);

/**
 * Runs every remaining step of the current round with a SINGLE up-front clone,
 * mutating the owned state in place for each subsequent step. For callers that only
 * need the round's final state (the Instant / Instant-Animated combat speeds and the
 * balance sim), this replaces ~one deep clone of the whole state per step with one
 * per round. Paced combat keeps using advanceRound: there each step's state is
 * committed and rendered, so it needs its own immutable copy.
 *
 * `onStep`, if given, is invoked with the live state after each step (for per-step
 * animation collection). It must not retain the state reference across steps: the
 * same object is mutated in place, so a captured reference will change underfoot.
 */
export const advanceRoundBurst = (
  state: CurrentCombatState,
  onStep?: (state: CurrentCombatState) => void,
  maxSteps = 100000,
  resolveStep: (
    state: CurrentCombatState,
    owned: boolean,
    firstInBurst: boolean,
  ) => CurrentCombatState = (current, owned) => resolveRoundStep(current, owned),
): CurrentCombatState => {
  let s = cloneCombatState(state);
  let guard = 0;
  while (s.roundState && guard++ < maxSteps) {
    s = resolveStep(s, true, guard === 1);
    onStep?.(s);
  }
  return s;
};

export const loseCombat = (state: CurrentCombatState): CurrentCombatState => {
  state = cloneCombatState(state);
  doLoseCombat(state, 'flee');
  return state;
};

export const winCombat = (state: CurrentCombatState): CurrentCombatState => {
  state = cloneCombatState(state);
  state.combatState = 'victory';
  // Log combat victory
  createLog({
    combatState: state,
    path: 'combat.victory',
    entity: 'System',
    message: tr('Combat Victory!'),
  });
  return state;
};

/** Check a published combat snapshot for an outcome the round has not already
 * recorded. Pending actions can still heal the player before the round ends. */
export function resolveBetweenRoundOutcome(state: CurrentCombatState): CurrentCombatState {
  if (!state.playerState || state.roundState || state.combatState) return state;
  if (!state.enemies.length) return winCombat(state);
  if (state.playerState.stats.hp <= 0) {
    const defeated = cloneCombatState(state);
    doLoseCombat(defeated, 'death');
    return defeated;
  }
  return state;
}
