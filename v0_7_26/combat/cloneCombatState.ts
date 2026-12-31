import { cloneDeep } from 'lodash';
import { CombatEntity } from '../types/entity';
import { CurrentCombatState, RoundState } from '../types/combat';
import { computeBuffStaticHash } from '../util/combatEntityHash';

interface CollectedRefs {
  buffs: Map<number, CombatEntity>;
  party: Map<number, Map<number, CombatEntity>>;
  unknownEntities: Set<CombatEntity>;
}

/**
 * Reads applicationEntity references from an entity without mutating anything.
 * Safe to call on frozen entities.
 */
const collectApplicationEntityRefs = (entity: CombatEntity): CollectedRefs => {
  const result: CollectedRefs = {
    buffs: new Map(),
    party: new Map(),
    unknownEntities: new Set(),
  };

  for (let i = 0; i < entity.buffs.length; i++) {
    const buff = entity.buffs[i];
    if (buff.applicationEntity) {
      result.buffs.set(i, buff.applicationEntity);
      result.unknownEntities.add(buff.applicationEntity);
    }
  }

  if (entity.party) {
    for (let pmIndex = 0; pmIndex < entity.party.length; pmIndex++) {
      const partyMember = entity.party[pmIndex];
      const partyBuffRefs = new Map<number, CombatEntity>();
      for (let buffIndex = 0; buffIndex < partyMember.buffs.length; buffIndex++) {
        const buff = partyMember.buffs[buffIndex];
        if (buff.applicationEntity) {
          partyBuffRefs.set(buffIndex, buff.applicationEntity);
          result.unknownEntities.add(buff.applicationEntity);
        }
      }
      if (partyBuffRefs.size > 0) {
        result.party.set(pmIndex, partyBuffRefs);
      }
    }
  }

  return result;
};

/**
 * Remaps applicationEntity references on a mutable (not yet frozen) cloned entity.
 * The cloned buffs still have applicationEntity pointing to the original entities;
 * this replaces them with the corresponding cloned entities via entityMap.
 */
const remapApplicationEntityReferences = (
  clonedEntity: CombatEntity,
  refs: CollectedRefs,
  entityMap: Map<CombatEntity, CombatEntity>,
) => {
  for (const [index, originalRef] of refs.buffs) {
    if (index < clonedEntity.buffs.length) {
      clonedEntity.buffs[index].applicationEntity = entityMap.get(originalRef) ?? originalRef;
    }
  }

  if (clonedEntity.party) {
    for (const [pmIndex, partyBuffRefs] of refs.party) {
      if (pmIndex < clonedEntity.party.length) {
        const partyMember = clonedEntity.party[pmIndex];
        for (const [buffIndex, originalRef] of partyBuffRefs) {
          if (buffIndex < partyMember.buffs.length) {
            partyMember.buffs[buffIndex].applicationEntity =
              entityMap.get(originalRef) ?? originalRef;
          }
        }
      }
    }
  }
};

/**
 * Freezes stats and each buff on an entity (and its party members) for dev-mode enforcement.
 * Called after all remapping is complete.
 */
const freezeEntityForCombat = (entity: CombatEntity) => {
  Object.freeze(entity.stats);
  Object.freeze(entity.buffs);
  entity.buffs.forEach((b) => Object.freeze(b));
  if (entity.party) {
    entity.party.forEach((pm) => {
      Object.freeze(pm.stats);
      Object.freeze(pm.buffs);
      pm.buffs.forEach((b) => Object.freeze(b));
    });
  }
};

const cloneCombatEntity = (entity: CombatEntity): CombatEntity => {
  const clonedParty = entity.party?.map((pm) => cloneCombatEntity(pm));
  const clonedArtefacts = entity.artefacts.map((artefact) => ({
    ...artefact,
    animations: [...(artefact.animations ?? [])],
  }));

  // Note: no freeze here — cloneCombatState freezes after all remapping is done.
  return {
    ...entity,
    _cachedHash: undefined,
    _structuralHash: undefined,
    _statSnapshotByOpponent: undefined,
    _statSnapshotKey: undefined,
    _buffIndexes: undefined,
    _preTriggerSnapshot: undefined,
    stats: { ...entity.stats },
    buffs: entity.buffs.map((buff) => {
      const cloned = {
        ...buff,
        internalState: buff.internalState ? { ...buff.internalState } : undefined,
        combatImage: buff.combatImage ? { ...buff.combatImage } : undefined,
      };
      // Populate the static-hash cache lazily once per buff lifetime; the
      // value propagates across subsequent clones via the spread above.
      if (cloned._staticHash === undefined) {
        cloned._staticHash = computeBuffStaticHash(cloned);
      }
      return cloned;
    }),
    messages: [...entity.messages],
    animations: [...entity.animations],
    vfxCues: entity.vfxCues ? [...entity.vfxCues] : undefined,
    artefacts: clonedArtefacts,
    party: clonedParty,
    usedOverrides: [...entity.usedOverrides],
    usedPills: [...entity.usedPills],
  };
};

const cloneRoundState = (roundState: RoundState): RoundState => {
  return {
    player: {
      techniques: [...roundState.player.techniques],
      used: [...roundState.player.used],
      doneUltimate: roundState.player.doneUltimate,
    },
    enemy: {
      techniques: [...roundState.enemy.techniques],
      used: [...roundState.enemy.used],
      doneUltimate: roundState.enemy.doneUltimate,
    },
    playerArtefacts: roundState.playerArtefacts.map((a) => ({
      techniques: [...a.techniques],
      used: [...a.used],
    })),
    enemyArtefacts: roundState.enemyArtefacts.map((a) => ({
      techniques: [...a.techniques],
      used: [...a.used],
    })),
    playerParty: roundState.playerParty.map((p) => ({
      techniques: [...p.techniques],
      used: [...p.used],
      doneUltimate: p.doneUltimate,
    })),
    enemyParty: roundState.enemyParty.map((p) => ({
      techniques: [...p.techniques],
      used: [...p.used],
      doneUltimate: p.doneUltimate,
    })),
    roundQueue: [...roundState.roundQueue],
    delay: roundState.delay,
  };
};

export const cloneCombatState = (state: CurrentCombatState): CurrentCombatState => {
  if (!state.playerState || !state.enemyState) {
    return cloneDeep(state);
  }

  // Read refs without mutating (originals may be frozen from previous round)
  const playerRefs = collectApplicationEntityRefs(state.playerState);
  const enemyRefs = collectApplicationEntityRefs(state.enemyState);

  const clonedPlayerState = cloneCombatEntity(state.playerState);
  const clonedEnemyState = cloneCombatEntity(state.enemyState);
  const clonedRoundState = state.roundState ? cloneRoundState(state.roundState) : undefined;

  const clonedState: CurrentCombatState = {
    playerState: clonedPlayerState,
    enemyState: clonedEnemyState,
    roundState: clonedRoundState,
    loot: [...state.loot],
    kills: [...state.kills],
    combatLog: [...state.combatLog],
    roundSnapshots: state.roundSnapshots ? [...state.roundSnapshots] : undefined,
    lootBurstQueue: [...state.lootBurstQueue],
    enemies: [...state.enemies],
    foughtEnemies: state.foughtEnemies,
    stanceTracking: { ...state.stanceTracking },
    partyStanceTracking: { ...state.partyStanceTracking },
    enemyStanceTracking: state.enemyStanceTracking ? { ...state.enemyStanceTracking } : undefined,
    pillTracking: { ...state.pillTracking },
    autoUseRowTracking: { ...state.autoUseRowTracking },
    playerEffectTracking: { ...state.playerEffectTracking },
    enemyEffectTracking: { ...state.enemyEffectTracking },
    playerStanceData: state.playerStanceData
      ? {
          ...state.playerStanceData,
          usedPlayerStanceOpeners: [...state.playerStanceData.usedPlayerStanceOpeners],
          usedConditionalStanceCounts: state.playerStanceData.usedConditionalStanceCounts
            ? { ...state.playerStanceData.usedConditionalStanceCounts }
            : undefined,
          usedConditionalCycleCounts: state.playerStanceData.usedConditionalCycleCounts
            ? { ...state.playerStanceData.usedConditionalCycleCounts }
            : undefined,
        }
      : undefined,
    player: state.player,
    breakthrough: state.breakthrough,
    gameFlags: state.gameFlags,
    precalculatedLoot: state.precalculatedLoot,
    allPhases: state.allPhases,
    previewCallbacks: state.previewCallbacks,
    noEnhancement: state.noEnhancement,
    noCrit: state.noCrit,
    trainingMode: state.trainingMode,
    roundNum: state.roundNum,
    consumedPills: state.consumedPills,
    qi: state.qi,
    combatState: state.combatState,
    defeatReason: state.defeatReason,
    currentPhase: state.currentPhase,
    phaseTransitioning: state.phaseTransitioning,
    lootBurstTriggered: state.lootBurstTriggered,
    lastEnemyStance: state.lastEnemyStance,
    inventoryItems: state.inventoryItems,
    permanentStatChanges: state.permanentStatChanges ? { ...state.permanentStatChanges } : {},
  };

  const buildEntityMap = (
    originalEntity: CombatEntity,
    clonedEntity: CombatEntity,
  ): Map<CombatEntity, CombatEntity> => {
    const map = new Map<CombatEntity, CombatEntity>();
    map.set(originalEntity, clonedEntity);
    if (originalEntity.party && clonedEntity.party) {
      for (let i = 0; i < originalEntity.party.length; i++) {
        map.set(originalEntity.party[i], clonedEntity.party[i]);
      }
    }
    return map;
  };

  const playerEntityMap = buildEntityMap(state.playerState, clonedState.playerState!);
  const enemyEntityMap = buildEntityMap(state.enemyState, clonedState.enemyState!);

  const allUnknownEntities = new Set([...playerRefs.unknownEntities, ...enemyRefs.unknownEntities]);

  const unknownEntityMap = new Map<CombatEntity, CombatEntity>();
  for (const unknownEntity of allUnknownEntities) {
    if (
      !playerEntityMap.has(unknownEntity) &&
      !enemyEntityMap.has(unknownEntity) &&
      unknownEntity !== state.playerState &&
      unknownEntity !== state.enemyState
    ) {
      const unknownRefs = collectApplicationEntityRefs(unknownEntity);
      const clonedUnknown = cloneCombatEntity(unknownEntity);
      unknownEntityMap.set(unknownEntity, clonedUnknown);
      // Remap refs on the unknown clone using what we have so far
      // (unknown entity's own applicationEntity refs point back to main combatants)
      remapApplicationEntityReferences(
        clonedUnknown,
        unknownRefs,
        new Map([...playerEntityMap, ...enemyEntityMap]),
      );
    }
  }

  const fullEntityMap = new Map<CombatEntity, CombatEntity>([
    ...playerEntityMap,
    ...enemyEntityMap,
    ...unknownEntityMap,
  ]);

  // Remap applicationEntity on the clones (clones are unfrozen at this point)
  remapApplicationEntityReferences(clonedState.playerState!, playerRefs, fullEntityMap);
  remapApplicationEntityReferences(clonedState.enemyState!, enemyRefs, fullEntityMap);

  // Freeze clones after all remapping — enforces mutateCombatEntity usage during the round
  if (import.meta.env.DEV) {
    freezeEntityForCombat(clonedState.playerState!);
    freezeEntityForCombat(clonedState.enemyState!);
    for (const clonedUnknown of unknownEntityMap.values()) {
      freezeEntityForCombat(clonedUnknown);
    }
  }

  return clonedState;
};
