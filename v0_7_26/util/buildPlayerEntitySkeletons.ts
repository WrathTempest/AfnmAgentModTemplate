import { getEquippedFlames } from './equippedFlames';
import { forgedStats } from '../data/thresholdEffects/forgedStats';
import { getAwakenedPath } from './getMeridianEffects';
import { combineCraftingCostStat } from './craftingCostStats';
import { craftingCostReductionStats, craftingCostPenaltyStats } from '../types/stat';
import { defaultProgressState, defaultRecipeStats } from '../store/slices/crafting/statics';
import { getEquipmentSetPieceCount } from './getEquipmentSetPieceCount';
import { getVariablesFromCraftingEntity } from './craftingUtils';
import { realms } from '../types';
import { BreakthroughState } from '../types/breakthrough';
import { CombatEntity, CraftingEntity, PlayerEntity } from '../types/entity';
import {
  ArtefactEnchantment,
  ArtefactItem,
  ClothingEnchantment,
  ClothingItem,
  CondensationArtEnchantment,
  CondensationArtItem,
  CauldronItem,
  CraftingEquipmentEnchantment,
  MountItem,
  TalismanEnchantment,
  TalismanItem,
} from '../types/item';
import {
  CombatStatistic,
  combatStatistics,
  CraftingStatistic,
  craftingStatistics,
  fractionalCraftingStats,
  physicalStatistics,
  Scaling,
} from '../types/stat';
import { applyCraftingAttunement, craftingTechniqueFromKnown } from './craftingTechniqueFromKnown';
import { unknownAction } from '../data/crafting/unknownAction';
import { evaluateScaling } from './evaluateScaling';
import { getAffinityMultiplier } from './getAffinityMultiplier';
import { getBackgrounds } from './getBackgrounds';
import { getConsumedStatPills } from './getConsumedStatPills';
import { getBattlesenseBonus } from './getBattlesenseBonus';
import { getCraftSkillBonus } from './getCraftSkillBonus';
import { getDestinies } from './getDestinies';
import { getLifeSpan } from './getLifespan';
import { getFullItem } from './getFullItem';
import { getMaxQiDroplets } from './getMaxQiDroplets';
import { getMaxToxicity } from './getMaxToxicity';
import { getPillarCreationStats } from './getPillarCreationStats';
import { getCoreFormationAltarStats, resolveAltarStatsNumbers } from './getCoreFormationAltarStats';
import { getActivePlayerPosePack } from './getPlayerImages';
import { getPlayerRealmScaling } from './getPlayerRealmScaling';
import { getEffectivePhysicalStats } from './getEffectivePhysicalStats';
import { maxRealmAffinity } from './maxRealmAffinity';
import { applyTechniqueAttunements, techniqueFromKnown } from './techniqueFromKnown';
import { getAttunementEquipment, getEquippedAttunements } from './attunements';
import { resolveStanceSlots } from './resolveStanceSlots';
import { getTechniqueSlots } from './getTechniqueSlots';
import { invalidateEntityHash } from './combatEntityHash';
import { rehydratePersistentBuff } from './persistentBuffRegistry';
import { type CombatCultivation, getFlatHealth, getVitalityMultiplier } from './battleLengthToTTK';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { evalExp } from './evalExpNoFloor';
import { Buff } from '../types/buff';
import { getPlayerCompanionProgression } from './companionProgression';
import {
  getMinorCombatBonus,
  getThresholdCombatBuff,
  getThresholdCraftingBuff,
} from './getThresholdBuffs';
import { getMinorRewardValue, getThresholds } from '../types/forgeThreshold';
import { getPhysicalStatValue } from './physicalStatScaling';
import { scaleFlatEquipmentBuff, shouldScaleEquipmentStatForSpar } from './scaleFlatEquipmentBuff';

/**
 * Seed `initialState` expressions on a buff. Buffs assigned directly to the
 * combat entity bypass `createBuff`, so without this seeding the first
 * `setState` would read an undefined counter and the buff's intended initial
 * behaviour would silently collapse. Mirrors the seeding done in
 * createLifeformCombatEntity.
 */
const seedInitialState = (buff: Buff, variables: Record<string, number>): Buff => {
  if (!buff.initialState) return buff;
  const internalState: Record<string, number> = {};
  for (const [key, expression] of Object.entries(buff.initialState)) {
    try {
      internalState[key] = evalExp(expression, variables);
    } catch {
      internalState[key] = 0;
    }
  }
  return { ...buff, internalState };
};

/**
 * Collapses a list of buffs that share a `name` into a single entry per name,
 * summing their `stacks`. Without this, multiple sources contributing the same
 * buff push separate array entries with the same key, so the buff bar renders
 * N identical icons for what is logically one stacked buff and React logs
 * duplicate-key warnings.
 */
const aggregateBuffsByName = (buffs: Buff[]): Buff[] => {
  const merged = new Map<string, Buff>();
  for (const buff of buffs) {
    const existing = merged.get(buff.name);
    if (existing) {
      existing.stacks += buff.stacks;
    } else {
      merged.set(buff.name, { ...buff });
    }
  }
  return Array.from(merged.values());
};

const ageAdjustedScaling = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  cultivation: CombatCultivation = player,
): number => {
  let scaling = getPlayerRealmScaling(cultivation.realm, cultivation.realmProgress);
  const lifespan = getLifeSpan(player, breakthrough);
  if (player.socialStats.age > lifespan - 10) {
    scaling *= 0.7;
  } else if (player.socialStats.age > lifespan - 20) {
    scaling *= 0.9;
  }
  return scaling;
};

/**
 * Build the combat entity with everything in place EXCEPT the prior-breakthrough
 * buffs loop. The loop runs after both skeletons are built so `dynamicStats`
 * callbacks on breakthroughs can read both skeletons via `RequirementArgs`.
 */
export const buildCombatEntitySkeleton = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  gameFlags: Record<string, number> = {},
  deferStances = false,
  cultivation: CombatCultivation = player,
): CombatEntity => {
  const scaling = ageAdjustedScaling(player, breakthrough, cultivation);

  const clothing = player.clothing ? (getFullItem(player.clothing) as ClothingItem) : undefined;

  const artefacts = [
    ...player.artefacts
      .filter((e) => e)
      .map((e) => ({ ...(getFullItem(e!) as ArtefactItem), animations: [] }))
      .filter((e) => e.kind === 'artefact'),
  ];

  const talismans = [
    ...player.talismans
      .filter((e) => e)
      .map((e) => getFullItem(e!) as TalismanItem)
      .filter((e) => e.kind === 'talisman'),
  ];

  const mount = player.mount ? (getFullItem(player.mount) as MountItem) : undefined;

  // First-pass pose resolution uses only the game flags; live combat
  // variables are folded in during the second pass after the entity is built.
  const posePack = getActivePlayerPosePack(
    player.sex,
    player.imageIndex,
    player.customImagePath,
    player.customImages,
    gameFlags,
    undefined,
    player.imageId,
  );

  const baseImage = posePack.idle;

  const physicalStats = getEffectivePhysicalStats(player.physicalStats, breakthrough);
  const forgedFlags = breakthrough.bodyForging?.forging?.forgedStats;
  const vitalityMultiplier = getVitalityMultiplier(cultivation.realm, cultivation.realmProgress);
  // Equipment bonuses are added after physical-stat realm scaling, so apply the same realm
  // health budget used by combat balancing when sparring against a lower-realm opponent.
  const flatEquipmentMultiplier = Math.min(
    1,
    getFlatHealth(cultivation.realm, cultivation.realmProgress) /
      getFlatHealth(player.realm, player.realmProgress),
  );
  // Persistent flat combat bonuses and penalties stay active during spars, so
  // scale their health, barrier, and power values to the spar realm as well.
  const monthBuffs =
    player.monthBuffs?.map((buff) =>
      scaleFlatEquipmentBuff(
        rehydratePersistentBuff({ ...buff }, player.realm),
        flatEquipmentMultiplier,
      ),
    ) ?? [];
  const attunements = getEquippedAttunements(player);
  const attunementSources: NonNullable<CombatEntity['attunementSources']> = {};
  for (const item of getAttunementEquipment(player)) {
    for (const attunement of item?.attunements ?? []) {
      if (!attunement.crafting && !attunementSources[attunement.technique]) {
        attunementSources[attunement.technique] = item;
      }
    }
  }

  const buildActiveStance = (): CombatEntity['stance'] => ({
    ...player.stances[0],
    techniques: resolveStanceSlots(
      player.stances[0]?.techniques,
      player.knownTechniques,
      player.realm,
    ).map((known) => applyTechniqueAttunements(techniqueFromKnown(known), attunements)),
  });
  const buildStances = (): CombatEntity['stances'] =>
    player.stances.map((stance) => ({
      ...stance,
      techniques: resolveStanceSlots(stance.techniques, player.knownTechniques, player.realm).map(
        (known) => applyTechniqueAttunements(techniqueFromKnown(known), attunements),
      ),
    }));

  let entity: CombatEntity = {
    attunements,
    attunementSources,
    vitalityMultiplier,
    flatEquipmentMultiplier,
    startingBarrierPercent: getPhysicalStatValue('startBarrier', physicalStats, forgedFlags),
    entityType: 'Player',
    image: baseImage,
    supportImage: { image: baseImage, scale: 1 },
    defensiveImage: { image: baseImage, scale: 1 },
    utilityImage: { image: baseImage, scale: 1 },
    aggressiveImage: { image: baseImage, scale: 1 },
    offensiveImage: { image: baseImage, scale: 1 },
    hitImage: { image: baseImage, scale: 1 },
    renderScale: 1,
    realm: player.realm,
    charismaMultiplier: getPlayerCompanionProgression(player, breakthrough).aidMultiplier,
    realmProgress: player.realmProgress,
    stats: {
      maxhp: Math.floor(
        getPhysicalStatValue('maxhp', physicalStats, forgedFlags) * scaling * vitalityMultiplier,
      ),
      hp: 0,
      maxbarrier: Math.floor(
        Math.floor(getPhysicalStatValue('maxbarrier', physicalStats, forgedFlags) * scaling) *
          vitalityMultiplier,
      ),
      barrier: 0,
      barrierDR: 0,
      maxtoxicity: getMaxToxicity(player.realm),
      resistance: getPhysicalStatValue('resistance', physicalStats, forgedFlags),
      toxicity: 0,
      power: Math.floor(getPhysicalStatValue('power', physicalStats, forgedFlags) * scaling),
      defense: 0,
      protection: 0,
      dr: 0,
      lifesteal: 0,
      critchance: getPhysicalStatValue('critchance', physicalStats, forgedFlags),
      critmultiplier: getPhysicalStatValue('combatCritMultiplier', physicalStats, forgedFlags),
      artefactCritChance: 0,
      artefactpower: Math.floor(
        getPhysicalStatValue('artefactpower', physicalStats, forgedFlags) * scaling,
      ),
      fistBoost: 0,
      blossomBoost: 0,
      weaponBoost: 0,
      cloudBoost: 0,
      bloodBoost: 0,
      celestialBoost: 0,
      noneBoost: 0,
      barrierMitigation: getPhysicalStatValue('barrierMitigation', physicalStats, forgedFlags),
      barrierDegenReduction: 0,
      qiDroplets: player.qiDroplets ?? 0,
      fistAffinity: getAffinityMultiplier(player.affinities['fist']),
      blossomAffinity: getAffinityMultiplier(player.affinities['blossom']),
      weaponAffinity: getAffinityMultiplier(player.affinities['weapon']),
      cloudAffinity: getAffinityMultiplier(player.affinities['cloud']),
      bloodAffinity: getAffinityMultiplier(player.affinities['blood']),
      celestialAffinity: getAffinityMultiplier(player.affinities['celestial']),
      noneAffinity: getAffinityMultiplier(maxRealmAffinity[player.realm] * 0.5),
      fistDisabled: 0,
      bloodDisabled: 0,
      blossomDisabled: 0,
      cloudDisabled: 0,
      celestialDisabled: 0,
      weaponDisabled: 0,
      noneDisabled: 0,
      pillsPerRound: player.socialStats.pillsPerRound ?? 1,
      itemEffectiveness: getPhysicalStatValue('itemEffectiveness', physicalStats, forgedFlags),
      fistResistance: 0,
      blossomResistance: 0,
      weaponResistance: 0,
      cloudResistance: 0,
      bloodResistance: 0,
      celestialResistance: 0,
      vulnerability: 0,
      weakness: 0,
      damageBoost: 0,
      healingBoost: 0,
      barrierBoost: 0,
      overheal: 0,
      vitalOverheal: 0,
      barrierBleed: 0,
      lifeToBarrier: 0,
      barrierBleedImmunity: 0,
      formationPartRecovery: 0,
      pillReplication: player.socialStats.pillReplication ?? 0,
      overcrit: 0,
      overcritCapBonus: 0,
      pillsDisabled: 0,
      dropletsDisabled: 0,
      temphp: 0,
      temphpBoost: 0,
      temphpDecayReduction: 0,
      excessDropletsCost: 0,
      excessDropletsBarrierCost: 0,
      dropletBoost: 0,
      dropletCostReduction: 0,
      openerBoost: 0,
      finisherBoost: 0,
    },
    stance: deferStances ? { ...player.stances[0], techniques: [] } : buildActiveStance(),
    stances: deferStances ? [] : buildStances(),
    battlesenseBonus: getBattlesenseBonus(player.socialStats.battlesense ?? 0) / 100,
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: monthBuffs,
    messages: [],
    animations: [],
    artefacts: artefacts,
    effectTracking: {},
  };

  if (deferStances) {
    // Stats previews and UI tooltips use this mode. Dynamic breakthrough
    // callbacks and mod hooks still see full stances if they actually read them.
    // Reducer previews return only stats and buffs. UI tooltips capture immutable
    // Redux inputs. Normal combat entities remain plain data.
    let activeStance: CombatEntity['stance'] | undefined;
    let stances: CombatEntity['stances'] | undefined;
    Object.defineProperties(entity, {
      stance: {
        enumerable: true,
        configurable: true,
        get: () => (activeStance ??= buildActiveStance()),
        set: (value: CombatEntity['stance']) => {
          activeStance = value;
        },
      },
      stances: {
        enumerable: true,
        configurable: true,
        get: () => (stances ??= buildStances()),
        set: (value: CombatEntity['stances']) => {
          stances = value;
        },
      },
    });
  }

  let altarStats: Partial<Record<CombatStatistic, number>> | null = null;
  // Compression-altar rewards apply only after the player has actually broken
  // through Core Formation. The combat context is the live `entity.stats` so
  // altar Scaling values that scale off a stat resolve against the player's
  // pre-bonus values.
  if (realms.indexOf(player.realm) > realms.indexOf('coreFormation')) {
    const resolved = resolveAltarStatsNumbers(
      getCoreFormationAltarStats(breakthrough),
      entity.stats,
      entity.stats,
    );
    altarStats = resolved.combatStats;
  }

  for (const stat of combatStatistics) {
    let bonus = 0;
    let equipmentBonus = 0;
    if (clothing && clothing.kind === 'clothing') {
      if (clothing.stats?.[stat]) {
        equipmentBonus += clothing.stats[stat]!;
      }
      if (clothing.enchantment) {
        const ench = clothing.enchantment as ClothingEnchantment;
        if (ench.combatStats?.[stat]) {
          equipmentBonus += ench.combatStats![stat]!;
        }
      }
    }
    for (const artefact of artefacts) {
      if (artefact.kind !== 'artefact') continue;
      if (artefact.combatStats?.[stat]) {
        equipmentBonus += artefact.combatStats[stat]!;
      }
      if (artefact.enchantment) {
        const ench = artefact.enchantment as ArtefactEnchantment;
        if (ench.combatStats?.[stat]) {
          equipmentBonus += ench.combatStats![stat]!;
        }
      }
    }
    for (const talisman of talismans) {
      if (talisman.kind !== 'talisman') continue;
      if (talisman.combatStats?.[stat]) {
        equipmentBonus += talisman.combatStats[stat]!;
      }
      if (talisman.enchantment) {
        const ench = talisman.enchantment as TalismanEnchantment;
        if (ench.combatStats[stat]) {
          equipmentBonus += ench.combatStats[stat]!;
        }
      }
    }
    if (mount && mount.kind === 'mount' && mount.combatStats?.[stat]) {
      equipmentBonus += mount.combatStats[stat]!;
    }
    bonus +=
      shouldScaleEquipmentStatForSpar(stat) && flatEquipmentMultiplier < 1
        ? Math.floor(equipmentBonus * flatEquipmentMultiplier)
        : equipmentBonus;
    for (const physicalStat of physicalStatistics) {
      const forged = breakthrough.bodyForging?.forging?.forgedStats[physicalStat];
      const { currentMinor } = getThresholds(
        physicalStats[physicalStat],
        forgedStats[physicalStat].thresholds,
      );
      const buff = getThresholdCombatBuff(
        physicalStat,
        'minor',
        currentMinor,
        getAwakenedPath(breakthrough, physicalStat),
      );
      if (currentMinor < 0 || !forged) continue;
      const reward = [buff, ...(buff.additional ?? [])].find((reward) => reward.stat === stat);
      if (!reward) continue;
      bonus += getMinorCombatBonus(reward, currentMinor + 1, entity.stats);
    }
    for (const destiny of getDestinies(player)) {
      if (destiny?.combatStats?.[stat]) {
        const exp = destiny?.combatStats?.[stat];
        const value = evaluateScaling(
          { ...exp, eqn: undefined },
          { ...entity.stats, stacks: 1 },
          1,
        );
        bonus += Math.floor(value);
      }
    }
    for (const background of getBackgrounds(player)) {
      if (background?.rawStats?.[stat]) {
        const exp = background?.rawStats?.[stat];
        const value = evaluateScaling(
          { ...exp, eqn: undefined },
          { ...entity.stats, stacks: 1 },
          1,
        );
        bonus += Math.floor(value);
      }
    }
    for (const pill of getConsumedStatPills(player)) {
      if (pill.rawStats?.[stat]) {
        const exp = pill.rawStats[stat];
        const value = evaluateScaling(exp, { ...entity.stats, stacks: 1 }, 1);
        bonus += Math.floor(value);
      }
    }
    if (breakthrough.qiCondensation?.art) {
      const actualArt = getFullItem(breakthrough.qiCondensation.art) as CondensationArtItem;
      const ench = actualArt?.enchantment as CondensationArtEnchantment;
      if (ench?.combatStats?.[stat]) {
        bonus += ench.combatStats[stat]!;
      }
    }
    if (altarStats?.[stat]) {
      bonus += altarStats[stat]!;
    }
    entity.stats[stat] += bonus;
  }

  const pillarStats =
    realms.indexOf(player.realm) > realms.indexOf('pillarCreation')
      ? getPillarCreationStats(breakthrough)
      : undefined;
  const maxDroplets = getMaxQiDroplets(player, breakthrough, pillarStats?.maxDroplets);
  entity.maxqiDroplets = maxDroplets;

  const equippedItems = [
    ...(clothing?.kind === 'clothing' ? [clothing] : []),
    ...talismans,
    ...artefacts,
  ];
  const appliedSets = new Set<string>();
  for (const item of equippedItems) {
    const set = item.setBonus;
    if (!set || appliedSets.has(set.name) || set.requiredItems.length === 0) continue;
    const count = getEquipmentSetPieceCount(set, equippedItems);
    appliedSets.add(set.name);
    for (const bonus of set.bonuses) {
      if (bonus.pieces > 0 && count >= bonus.pieces) {
        entity.buffs.push(scaleFlatEquipmentBuff(bonus.buff, flatEquipmentMultiplier));
        invalidateEntityHash(entity);
      }
    }
  }

  const variables = getVariablesFromEntity(entity).asRecord();

  for (const stat of physicalStatistics) {
    if (breakthrough.bodyForging?.forging?.forgedStats[stat]) {
      const { currentMajor } = getThresholds(physicalStats[stat], forgedStats[stat].thresholds);
      if (currentMajor < 0) continue;
      const buff = getThresholdCombatBuff(
        stat,
        'major',
        currentMajor,
        getAwakenedPath(breakthrough, stat),
      ).buff;
      entity.buffs.push(...aggregateBuffsByName([buff]));
      invalidateEntityHash(entity);
    }
  }

  if (breakthrough.qiCondensation?.art) {
    const actualArt = getFullItem(breakthrough.qiCondensation.art) as CondensationArtItem;
    if (actualArt?.combatBuffs) {
      entity.buffs.push(
        ...aggregateBuffsByName(
          (actualArt.combatBuffs ?? [])
            .map((b) => ({
              ...b.buff,
              stacks: evaluateScaling(b.buffStacks, variables, getTechniqueSlots(player.realm)),
            }))
            .map((b) => seedInitialState(b, variables)),
        ),
      );
      invalidateEntityHash(entity);
    }
  }

  if (pillarStats) {
    entity.buffs.push(
      ...aggregateBuffsByName(
        (pillarStats.combatBuffs ?? [])
          .map((b) => ({
            ...b.buff,
            stacks: evaluateScaling(b.buffStacks, variables, getTechniqueSlots(player.realm)),
          }))
          .map((b) => seedInitialState(b, variables)),
      ),
    );
    invalidateEntityHash(entity);
  }

  return entity;
};

/**
 * Build the crafting entity with everything in place EXCEPT the
 * prior-breakthrough buffs loop and the companion buff loop. Both loops run
 * after both skeletons are built so `dynamicStats` callbacks on breakthroughs
 * can read both skeletons via `RequirementArgs`, and so the wrapper can apply
 * companion buffs after the prior-breakthrough loop has resolved.
 */
export const buildCraftingEntitySkeleton = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  gameFlags: Record<string, number> = {},
): CraftingEntity => {
  const skillBonus = getCraftSkillBonus(player.socialStats['craftskill'] ?? 0);

  const posePack = getActivePlayerPosePack(
    player.sex,
    player.imageIndex,
    player.customImagePath,
    player.customImages,
    gameFlags,
    undefined,
    player.imageId,
  );

  const baseImage = posePack.idle;

  const physicalStats = getEffectivePhysicalStats(player.physicalStats, breakthrough);
  const forgedFlags = breakthrough.bodyForging?.forging?.forgedStats;
  const scaling = ageAdjustedScaling(player, breakthrough);

  const companionProgression = getPlayerCompanionProgression(player, breakthrough);
  const attunements = getEquippedAttunements(player, true);
  const attunementSources: NonNullable<CraftingEntity['attunementSources']> = {};
  for (const item of getAttunementEquipment(player, true)) {
    for (const attunement of item?.attunements ?? []) {
      if (attunement.crafting && !attunementSources[attunement.technique]) {
        attunementSources[attunement.technique] = item;
      }
    }
  }
  let entity: CraftingEntity = {
    attunements,
    attunementSources,
    realm: player.realm,
    charismaMultiplier: companionProgression.aidMultiplier,
    image: baseImage,
    supportImage: baseImage,
    defensiveImage: baseImage,
    aggressiveImage: baseImage,
    stats: {
      maxpool: Math.floor(getPhysicalStatValue('maxpool', physicalStats, forgedFlags)),
      pool: 0,
      maxtoxicity: getMaxToxicity(player.realm),
      resistance: getPhysicalStatValue('resistance', physicalStats, forgedFlags),
      toxicity: 0,
      control: Math.floor(
        getPhysicalStatValue('control', physicalStats, forgedFlags) * scaling * (1 + skillBonus),
      ),
      intensity: Math.floor(
        getPhysicalStatValue('intensity', physicalStats, forgedFlags) * scaling * (1 + skillBonus),
      ),
      critchance: getPhysicalStatValue('critchance', physicalStats, forgedFlags),
      critmultiplier: getPhysicalStatValue('craftingCritMultiplier', physicalStats, forgedFlags),
      overcrit: 0,
      overcritCapBonus: 0,
      pillsPerRound: player.socialStats.pillsPerRound ?? 1,
      production: 0,
      refinementCritChance: 0,
      cauldronBoost: 0,
      flameBoost: 0,
      extraFlameSlots: 0,
      pillReplication: player.socialStats.pillReplication ?? 0,
      qiCostReduction: 0,
      qiCostPenalty: 0,
      stabilityCostReduction: 0,
      stabilityCostPenalty: 0,
      successChanceBonus: 0,
      itemEffectiveness: getPhysicalStatValue('itemEffectiveness', physicalStats, forgedFlags),
      poolCostFlat: 0,
      completionBoost: 0,
      perfectionBoost: 0,
      stabilityBoost: 0,
      qiBoost: 0,
    },
    buffs: [],
    techniques: player.craftingLoadout
      .map((e) => {
        const known = player.craftingTechniques.find((t) => t.technique === e);
        const action = craftingTechniqueFromKnown(known);
        const attunement = attunements.find((entry) => entry.technique === e);
        if (attunement && known) applyCraftingAttunement(action, attunement.mastery);
        return action;
      })
      // Drop unknown techniques from the action bar entirely (issue #8979).
      .filter((e) => Boolean(e) && e.name !== unknownAction.name && e.icon !== unknownAction.icon),
    messages: [],
    animations: [],
    skillBonus: Math.floor(skillBonus * 100),
    craftSkill: player.socialStats['craftskill'] ?? 0,
    equipment: [],
  };

  const cauldron = player.cauldron ? (getFullItem(player.cauldron) as CauldronItem) : undefined;
  const flames = getEquippedFlames(player).flatMap((desc) => {
    const item = desc && getFullItem(desc);
    return item?.kind === 'flame' ? [item] : [];
  });

  if (cauldron) entity.equipment.push(cauldron);
  entity.equipment.push(...flames);

  let altarStats: Partial<Record<CraftingStatistic, number>> | null = null;
  if (realms.indexOf(player.realm) > realms.indexOf('coreFormation')) {
    const resolved = resolveAltarStatsNumbers(
      getCoreFormationAltarStats(breakthrough),
      entity.stats,
      entity.stats,
    );
    altarStats = resolved.craftingStats;
  }

  for (const stat of physicalStatistics) {
    if (breakthrough.bodyForging?.forging?.forgedStats[stat]) {
      const { currentMajor } = getThresholds(physicalStats[stat], forgedStats[stat].thresholds);
      if (currentMajor < 0) continue;
      const buff = getThresholdCraftingBuff(
        stat,
        'major',
        currentMajor,
        getAwakenedPath(breakthrough, stat),
      ).buff;
      entity.buffs.push(buff);
    }
  }

  // Resolve slot boosts before applying the equipment stats they modify.
  const orderedStats: CraftingStatistic[] = [
    'cauldronBoost',
    'flameBoost',
    ...craftingStatistics.filter((stat) => stat !== 'cauldronBoost' && stat !== 'flameBoost'),
  ];
  let equipmentBoosts: { cauldron: number; flame: number } | undefined;
  for (const stat of orderedStats) {
    const isSlotBoost = stat === 'cauldronBoost' || stat === 'flameBoost';
    if (!isSlotBoost && !equipmentBoosts) {
      const boostVariables = getVariablesFromCraftingEntity(
        entity,
        defaultRecipeStats,
        defaultProgressState,
      );
      equipmentBoosts = {
        cauldron: 1 + (boostVariables.cauldronBoost ?? 0) / 100,
        flame: 1 + (boostVariables.flameBoost ?? 0) / 100,
      };
    }
    let bonus = 0;

    const accumulateFromSource = (sourceValue: number | Scaling | undefined, multiplier = 1) => {
      if (sourceValue === undefined) return;
      const value =
        multiplier *
        (typeof sourceValue === 'number'
          ? sourceValue
          : evaluateScaling(sourceValue, { ...entity.stats, stacks: 1 }, 1));

      if (craftingCostReductionStats.has(stat) || craftingCostPenaltyStats.has(stat)) {
        bonus = combineCraftingCostStat(stat, bonus, value);
      } else if (fractionalCraftingStats.has(stat) || stat === 'overcrit') {
        bonus += value;
      } else {
        bonus += Math.floor(value);
      }
    };

    if (cauldron && cauldron.kind === 'cauldron') {
      accumulateFromSource(cauldron.stats?.[stat], equipmentBoosts?.cauldron ?? 1);
      if (cauldron.enchantment) {
        const ench = cauldron.enchantment as CraftingEquipmentEnchantment;
        accumulateFromSource(ench.stats[stat] as number | Scaling | undefined);
      }
    }

    for (const flame of flames) {
      accumulateFromSource(flame.stats?.[stat], equipmentBoosts?.flame ?? 1);
      if (flame.enchantment) {
        const ench = flame.enchantment as CraftingEquipmentEnchantment;
        accumulateFromSource(ench.stats[stat] as number | Scaling | undefined);
      }
    }

    for (const physicalStat of physicalStatistics) {
      const forged = breakthrough.bodyForging?.forging?.forgedStats[physicalStat];
      const { currentMinor } = getThresholds(
        physicalStats[physicalStat],
        forgedStats[physicalStat].thresholds,
      );
      const buff = getThresholdCraftingBuff(
        physicalStat,
        'minor',
        currentMinor,
        getAwakenedPath(breakthrough, physicalStat),
      );
      if (currentMinor < 0 || !forged) continue;
      const reward = [buff, ...(buff.additional ?? [])].find((reward) => reward.stat === stat);
      if (!reward) continue;
      const exp = { ...reward.increment, value: getMinorRewardValue(reward, currentMinor + 1) };
      accumulateFromSource(
        evaluateScaling(
          { ...exp, eqn: undefined },
          { ...entity.stats, stacks: 1 },
          1,
          undefined,
          false,
          true,
        ),
      );
    }

    for (const destiny of getDestinies(player)) {
      if (destiny?.craftingStats?.[stat]) {
        accumulateFromSource({ ...destiny.craftingStats[stat], eqn: undefined });
      }
    }
    for (const background of getBackgrounds(player)) {
      if (background?.rawStats?.[stat]) {
        accumulateFromSource({ ...background.rawStats[stat], eqn: undefined });
      }
    }
    for (const pill of getConsumedStatPills(player)) {
      if (pill.rawStats?.[stat]) {
        accumulateFromSource(pill.rawStats[stat]);
      }
    }

    if (altarStats?.[stat]) {
      accumulateFromSource(altarStats[stat]);
    }

    let value = entity.stats[stat];
    if (craftingCostReductionStats.has(stat) || craftingCostPenaltyStats.has(stat)) {
      value = combineCraftingCostStat(stat, value, bonus);
    } else {
      value += bonus;
    }

    entity.stats[stat] = value;
  }

  const variables = getVariablesFromCraftingEntity(
    entity,
    defaultRecipeStats,
    defaultProgressState,
  );

  if (breakthrough.qiCondensation?.art) {
    const actualArt = getFullItem(breakthrough.qiCondensation.art) as CondensationArtItem;
    if (actualArt?.craftingBuffs) {
      entity.buffs.push(
        ...(actualArt.craftingBuffs ?? []).map((b) => ({
          ...b.buff,
          stacks: evaluateScaling(b.buffStacks, variables, 1),
        })),
      );
    }
  }

  if (realms.indexOf(player.realm) > realms.indexOf('pillarCreation')) {
    const pillarStats = getPillarCreationStats(breakthrough);
    entity.buffs.push(
      ...(pillarStats.craftingBuffs ?? []).map((b) => ({
        ...b.buff,
        stacks: evaluateScaling(b.buffStacks, variables, 1),
      })),
    );
  }

  return entity;
};
