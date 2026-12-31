import { getPhysicalStatValue } from '../../util/physicalStatScaling';
import { genericMan4 } from '../../data/characters/generic/genericMan4';
import { genericWoman4 } from '../../data/characters/generic/genericWoman4';

import gracePeriodIcon from '../../assets/monster/techniques/block1.png';
import shadowSicknessIcon from '../../assets/screens/mine/shadowSickness.png';

import disableItemsIcon from '../../assets/item/recipe/pillRecipe.png';
import disableDropletsIcon from '../../assets/item/pillarShard/dropletRegen.png';
import fistCrystalIcon from '../../assets/item/technique/fistCrystal.png';
import bloodCrystalIcon from '../../assets/item/technique/bloodCrystal.png';
import blossomCrystalIcon from '../../assets/item/technique/blossomCrystal.png';
import cloudCrystalIcon from '../../assets/item/technique/cloudCrystal.png';
import celestialCrystalIcon from '../../assets/item/technique/crystal.png';
import weaponCrystalIcon from '../../assets/item/technique/weaponCrystal.png';
import noneCrystalIcon from '../../assets/item/technique/shadowCrystal.png';
import { getActivePlayerPosePack } from '../../util/getPlayerImages';
import { CombatEntity, EnemyEntity } from '../../types/entity';
import { CondensationArtEnchantment, CondensationArtItem } from '../../types/item';
import { Realm, RealmProgress, realms } from '../../types/realm';
import { advancingFist } from '../../data/techniques/fist/1/advancingFist';
import { craneStance } from '../../data/techniques/fist/1/craneStance';
import { meteorKick } from '../../data/techniques/fist/1/meteorKick';
import { palmBlast } from '../../data/techniques/fist/1/palmBlast';
import { rippleFist } from '../../data/techniques/fist/1/rippleFist';
import { visualiseSuccess } from '../../data/techniques/fist/1/visualiseSuccess';
import { healingPillMap } from '../../data/items/pills/combatPills/healingPill';
import type { ServerRosterEntry } from '../../data/patreon/patreonSupporters';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import {
  calculateEnemyHp,
  calculateEnemyPower,
  getVitalityMultiplier,
} from '../../util/battleLengthToTTK';
import { artefactPowerMult } from '../../util/getExpectedPlayerPower';
import { getBackgrounds } from '../../util/getBackgrounds';
import { getDestinies } from '../../util/getDestinies';
import { getConsumedStatPills } from '../../util/getConsumedStatPills';
import { PlayerEntity } from '../../types/entity';
import { getChallengerPhysicalStats } from './challengerPhysicalStats';
import { getEffectivePhysicalStats } from '../../util/getEffectivePhysicalStats';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { getThresholds } from '../../types/forgeThreshold';
import { getMinorCombatBonus, getThresholdCombatBuff } from '../../util/getThresholdBuffs';
import { getAwakenedPath } from '../../util/getMeridianEffects';
import { getPlayerRealmScaling } from '../../util/getPlayerRealmScaling';
import { getPillarCreationStats } from '../../util/getPillarCreationStats';
import {
  getCoreFormationAltarStats,
  resolveAltarStatsNumbers,
} from '../../util/getCoreFormationAltarStats';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { evaluateScaling } from '../../util/evaluateScaling';
import { invalidateEntityHash } from '../../util/combatEntityHash';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getFullItem } from '../../util/getFullItem';
import { tr } from '../../util/translation';
import { getAffinityMultiplier } from '../../util/getAffinityMultiplier';
import { combatStatistics, physicalStatistics } from '../../types/stat';
import { initialisePlayerCombatEquipment } from '../../util/initialisePlayerCombatEquipment';
import { CurrentCombatState } from '../../types/combat';
import { getBattlesenseBonus } from '../../util/getBattlesenseBonus';
import { figmentToPartyMember } from '../../util/figmentToPartyMember';
import { createPartyMemberEntity } from '../../util/createPartyMemberEntity';
import { StoredFigment } from '../../types/breakthrough';
import { maxRealmAffinity } from '../../util/maxRealmAffinity';
import { Buff } from '../../types/buff';
import { techniqueElements, elementToName, TechniqueElement } from '../../types/element';
import { ChallengeModifiers } from '../../types/buildSubmission';
import { shadowSickness } from '../../data/mine/shadowSickness';
import {
  resolveStyleToStances,
  autoUseLoadoutToPills,
  resolveSubmittedEquipment,
} from '../../util/resolveStoredStyle';

const baseSectDisciple: EnemyEntity = {
  ...genericMan4,
  name: 'Sect Disciple',

  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'medium',
  hideFromCompendium: true,
  pillsPerRound: 1,
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.bodyForging,
    },
  ],
  stances: [
    {
      name: 'flow_build',
      techniques: [craneStance, advancingFist, rippleFist, advancingFist, palmBlast],
    },
    {
      name: 'burst',
      techniques: [visualiseSuccess, rippleFist, rippleFist, meteorKick, palmBlast],
    },
    {
      name: 'pressure',
      techniques: [advancingFist, rippleFist, palmBlast, rippleFist, palmBlast],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'burst' },
    { kind: 'single', stance: 'pressure' },
    { kind: 'single', stance: 'burst' },
  ],
  rotationOverrides: [{ kind: 'single', condition: '1', stance: 'flow_build' }],
  drops: [],
};

export function createNamedSectDisciple(name: string): EnemyEntity {
  return {
    ...baseSectDisciple,
    displayName: name,
  };
}

/**
 * Builds a sparring-roster EnemyEntity from a ServerRosterEntry at runtime.
 *
 * Technique and equipment resolution happens against the currently-loaded
 * registries (techniqueMap / itemMap).  A player running the same mods as
 * the submitter sees the full build; a vanilla player has any mod-only
 * techniques silently dropped, with the baseSectDisciple stances used as a
 * fallback if not enough remain.
 */
export function buildSubmissionToEnemyEntity(entry: ServerRosterEntry): EnemyEntity {
  const realm = entry.realm as Realm;
  const realmProgress = entry.realmProgress as RealmProgress;

  // --- techniques & stance selection ------------------------------------- //
  // Resolve the player's style into concrete combat stances (filtered against
  // the current techniqueMap, mod-only techniques -> qi punch, mastery applied)
  // plus the stored stances/cycles that drive the identical selection algorithm
  // the player uses (openers, conditionals, cycles, default rotation). Shared
  // with the tournament build reconstruction.
  const { stances, playerStyleStances, playerStyleCycles, hasPlayerStyle } = resolveStyleToStances(
    entry.currentStyle,
    entry.knownTechniques,
    realm,
    baseSectDisciple.stances,
  );

  // --- equipment --------------------------------------------------------- //
  // Only include items whose name resolves in the current itemMap (shared with
  // the tournament build reconstruction).
  const { clothing, mount, talismans, artefacts } = resolveSubmittedEquipment(entry.equipment);

  // --- images ------------------------------------------------------------ //
  // Priority: approved URLs > approved idle (partial set) > helper defaults
  // (built-in combatImageMap or mod playerSpriteRegistry) > NPC sex default.
  const approved = entry.approvedImageUrls;
  const sex = (entry.sex === 'female' ? 'female' : 'male') as 'male' | 'female';
  const idx = entry.imageIndex ?? 0;

  const pack = getActivePlayerPosePack(
    sex,
    idx,
    undefined,
    approved ?? undefined,
    {},
    undefined,
    entry.imageId ?? undefined,
  );

  const resolvedImage = pack.idle || (sex === 'female' ? genericWoman4.image : genericMan4.image);
  const resolvedHitImage = pack.hit;
  const resolvedDefensiveImage = pack.defensive;
  const resolvedOffensiveImage = pack.offensive;
  const resolvedSupportImage = pack.support;
  const resolvedAggressiveImage = pack.aggressive;
  const resolvedUtilityImage = pack.utility;

  return {
    ...baseSectDisciple,
    name: `challenger_${entry.id ?? entry.displayName}`,
    displayName: entry.displayName,
    realm,
    realmProgress,
    image: resolvedImage,
    hitImage: { image: resolvedHitImage },
    defensiveImage: { image: resolvedDefensiveImage },
    offensiveImage: { image: resolvedOffensiveImage },
    ...(resolvedSupportImage !== undefined && { supportImage: { image: resolvedSupportImage } }),
    ...(resolvedAggressiveImage !== undefined && {
      aggressiveImage: { image: resolvedAggressiveImage },
    }),
    ...(resolvedUtilityImage !== undefined && { utilityImage: { image: resolvedUtilityImage } }),
    stances,
    stanceRotation: hasPlayerStyle ? [] : baseSectDisciple.stanceRotation,
    rotationOverrides: hasPlayerStyle ? [] : baseSectDisciple.rotationOverrides,
    ...(hasPlayerStyle && { playerStyleStances, playerStyleCycles }),
    pills: autoUseLoadoutToPills(entry.currentAutoUseLoadout),
    ...(clothing !== undefined && { clothing }),
    ...(mount !== undefined && { mount }),
    ...(talismans.length > 0 && { talismans }),
    ...(artefacts.length > 0 && { artefacts }),
    pillsPerRound: entry.pillsPerRound ?? 1,
    hideFromCompendium: true,
    drops: [],
    isCharacter: true,
  };
}

/**
 * Creates a fully-stat-corrected CombatEntity for a submitted challenger build.
 * Applies physicalStatRelativeRatios to override the baseline realm HP/power,
 * and applies condensation art + pillar creation breakthrough buffs.
 */
export function createChallengerCombatEntity(
  entry: ServerRosterEntry,
  gameFlags: Record<string, number>,
): CombatEntity {
  const enemy = buildSubmissionToEnemyEntity(entry);
  const entity = createEnemyCombatEntity(enemy, gameFlags);

  const realm = entry.realm as Realm;
  const realmProgress = entry.realmProgress as RealmProgress;
  const bt = entry.breakthrough;
  const physicalStats = getEffectivePhysicalStats(
    getChallengerPhysicalStats(realm, realmProgress, entry.physicalStatRelativeRatios),
    bt ?? { previous: {} },
  );
  const forgedFlags = bt?.bodyForging?.forging?.forgedStats;
  // Posted seals keep the realm scaling they were submitted with. Sparring
  // adjusts the local player's cultivation to the lower realm, but applying
  // that adjustment here would leave a higher-realm seal with lower-realm HP
  // while its submitted equipment bonuses remain untouched.
  const scaling = getPlayerRealmScaling(realm, realmProgress);
  const vitality = getVitalityMultiplier(realm, realmProgress);

  // Replace the enemy's balancing baseline with player physical-stat formulas.
  // Subtract only the naked baseline so equipment bonuses remain additive and
  // are neither rescaled nor discarded when the build specialises a stat.
  const baselineHp = Math.floor(calculateEnemyHp(enemy));
  const baselinePower = calculateEnemyPower(enemy);
  const baseStats = {
    maxhp: Math.floor(
      getPhysicalStatValue('maxhp', physicalStats, forgedFlags) * scaling * vitality,
    ),
    power: Math.floor(getPhysicalStatValue('power', physicalStats, forgedFlags) * scaling),
    artefactpower: Math.floor(
      getPhysicalStatValue('artefactpower', physicalStats, forgedFlags) * scaling,
    ),
    maxbarrier: Math.floor(
      Math.floor(getPhysicalStatValue('maxbarrier', physicalStats, forgedFlags) * scaling) *
        vitality,
    ),
  };
  entity.stats.maxhp += baseStats.maxhp - baselineHp;
  entity.stats.power += baseStats.power - baselinePower;
  entity.stats.artefactpower += baseStats.artefactpower - baselinePower / artefactPowerMult[realm];
  entity.stats.maxbarrier += baseStats.maxbarrier - Math.floor(baselineHp * 0.75);
  entity.stats.resistance += getPhysicalStatValue('resistance', physicalStats, forgedFlags);
  entity.stats.critchance += getPhysicalStatValue('critchance', physicalStats, forgedFlags);
  entity.stats.critmultiplier +=
    getPhysicalStatValue('combatCritMultiplier', physicalStats, forgedFlags) - 150;
  entity.stats.barrierMitigation += getPhysicalStatValue(
    'barrierMitigation',
    physicalStats,
    forgedFlags,
  );
  entity.stats.itemEffectiveness += getPhysicalStatValue(
    'itemEffectiveness',
    physicalStats,
    forgedFlags,
  );
  entity.startingBarrierPercent = getPhysicalStatValue('startBarrier', physicalStats, forgedFlags);
  entity.vitalityMultiplier = vitality;
  // Power now follows the player formula, so it needs no enemy-power rollback.
  entity.defensivePowerMultiplier = 1;

  // noneAffinity is purely realm-derived — always apply regardless of whether ratios exist.
  entity.stats.noneAffinity = getAffinityMultiplier(maxRealmAffinity[realm] * 0.5);

  // ── Apply per-stat bonuses (destinies, backgrounds, pills, condensation art) ─
  // Duck-type a minimal player-like object so the existing utility functions
  // (getBackgrounds, getDestinies, getConsumedStatPills) can be reused directly.
  const partialPlayer = {
    background: entry.background ?? [],
    destiny: entry.destiny ?? [],
    consumedStatPills: entry.consumedStatPills ?? [],
  } as unknown as PlayerEntity;

  // Percentage altar rewards scale from the player's unequipped HP, barrier and power.
  const altarContext = { ...entity.stats, ...baseStats };
  const altarStats =
    bt && realms.indexOf(realm) > realms.indexOf('coreFormation')
      ? resolveAltarStatsNumbers(getCoreFormationAltarStats(bt), altarContext, altarContext)
          .combatStats
      : undefined;

  for (const stat of combatStatistics) {
    let bonus = altarStats?.[stat] ?? 0;

    // Match the player's minor threshold rewards, including additional stats
    // and fractional overcrit increments used by awakened paths.
    for (const physicalStat of physicalStatistics) {
      if (!forgedFlags?.[physicalStat] || !bt) continue;
      const { currentMinor } = getThresholds(
        physicalStats[physicalStat],
        forgedStats[physicalStat].thresholds,
      );
      if (currentMinor < 0) continue;
      const reward = getThresholdCombatBuff(
        physicalStat,
        'minor',
        currentMinor,
        getAwakenedPath(bt, physicalStat),
      );
      const effect = [reward, ...(reward.additional ?? [])].find((effect) => effect.stat === stat);
      if (!effect) continue;
      bonus += getMinorCombatBonus(effect, currentMinor + 1, entity.stats);
    }

    for (const destiny of getDestinies(partialPlayer)) {
      if (destiny?.combatStats?.[stat]) {
        bonus += Math.floor(
          evaluateScaling(
            { ...destiny.combatStats[stat]!, eqn: undefined },
            { ...entity.stats, stacks: 1 },
            1,
          ),
        );
      }
    }

    for (const background of getBackgrounds(partialPlayer)) {
      if (background?.rawStats?.[stat]) {
        bonus += Math.floor(
          evaluateScaling(
            { ...background.rawStats[stat]!, eqn: undefined },
            { ...entity.stats, stacks: 1 },
            1,
          ),
        );
      }
    }

    for (const pill of getConsumedStatPills(partialPlayer)) {
      if (pill.rawStats?.[stat]) {
        bonus += Math.floor(
          evaluateScaling(pill.rawStats[stat]!, { ...entity.stats, stacks: 1 }, 1),
        );
      }
    }

    if (bt?.qiCondensation?.art) {
      const art = getFullItem(bt.qiCondensation.art) as CondensationArtItem;
      const ench = art?.enchantment as CondensationArtEnchantment | undefined;
      if (ench?.combatStats?.[stat]) bonus += ench.combatStats[stat]!;
    }

    entity.stats[stat] += bonus;
  }

  // ── Apply breakthrough buffs ──────────────────────────────────────────────
  if (bt) {
    for (const stat of physicalStatistics) {
      if (!forgedFlags?.[stat]) continue;
      const { currentMajor } = getThresholds(physicalStats[stat], forgedStats[stat].thresholds);
      if (currentMajor < 0) continue;
      entity.buffs.push(
        getThresholdCombatBuff(stat, 'major', currentMajor, getAwakenedPath(bt, stat)).buff,
      );
    }
    invalidateEntityHash(entity);

    const variables = getVariablesFromEntity(entity);
    const slots = getTechniqueSlots(realm);

    if (bt.qiCondensation?.art) {
      const art = getFullItem(bt.qiCondensation.art) as CondensationArtItem;
      if (art?.combatBuffs) {
        entity.buffs.push(
          ...art.combatBuffs.map((b) => ({
            ...b.buff,
            stacks: evaluateScaling(b.buffStacks, variables, slots),
          })),
        );
      }
    }

    if (realms.indexOf(realm) > realms.indexOf('pillarCreation')) {
      const pillarStats = getPillarCreationStats(bt);
      if (pillarStats.combatBuffs) {
        entity.buffs.push(
          ...pillarStats.combatBuffs.map((b) => ({
            ...b.buff,
            stacks: evaluateScaling(b.buffStacks, variables, slots),
          })),
        );
      }
    }
  }

  // getVariablesFromEntity above resolved isStatsStatic, which builds and caches
  // entity._buffIndexes from the buff list AS IT WAS THEN, i.e. empty. The pushes
  // that follow it bypass mutateCombatEntity, so nothing invalidates that cache and
  // every breakthrough buff stayed invisible to getActualStat for the whole fight.
  // Mirrors createPlayerCombatEntity, which invalidates for exactly this reason.
  invalidateEntityHash(entity);

  // ── Apply affinities ─────────────────────────────────────────────────────
  if (entry.affinities) {
    const af = entry.affinities;
    if (af['fist'] != null) entity.stats.fistAffinity = getAffinityMultiplier(af['fist']);
    if (af['blossom'] != null) entity.stats.blossomAffinity = getAffinityMultiplier(af['blossom']);
    if (af['weapon'] != null) entity.stats.weaponAffinity = getAffinityMultiplier(af['weapon']);
    if (af['cloud'] != null) entity.stats.cloudAffinity = getAffinityMultiplier(af['cloud']);
    if (af['blood'] != null) entity.stats.bloodAffinity = getAffinityMultiplier(af['blood']);
    if (af['celestial'] != null)
      entity.stats.celestialAffinity = getAffinityMultiplier(af['celestial']);
  }

  // ── Apply equipment buffs (clothing, mount, artefacts, talismans) ────────
  // Stat bonuses from equipment are applied by createEnemyCombatEntity. Here
  // we apply the buff effects (e.g. mount buffs) using the same mechanism as
  // playerToEnemyEntity — fake a minimal PlayerEntity + combat state so
  // initialisePlayerCombatEquipment can call createBuff correctly.
  const eq = resolveSubmittedEquipment(entry.equipment);
  const fakeEquipPlayer = {
    clothing: eq.clothing,
    mount: eq.mount,
    artefacts: eq.artefacts,
    talismans: eq.talismans,
  } as unknown as PlayerEntity;

  const fakeCombatState: CurrentCombatState = {
    player: fakeEquipPlayer,
    playerState: entity,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: entity,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 0,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    loot: [],
    kills: [],
    qi: 0,
    combatState: undefined,
    combatLog: [],
    lastEnemyStance: undefined,
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    gameFlags: {},
  };

  initialisePlayerCombatEquipment(fakeEquipPlayer, entity, fakeCombatState);
  entity.equipmentInitialized = true;

  // ── Apply pills/droplets ──────────────────────────────────────────────────
  entity.stats = {
    ...entity.stats,
    pillsPerRound: entry.pillsPerRound ?? 1,
    qiDroplets: entry.qiDroplets ?? 0,
  };
  // createEnemyCombatEntity sets the initial droplet cap before submitted
  // challenger data is applied. Refresh it after restoring the challenger's
  // saved droplet count so combat effects can restore droplets to seal builds.
  entity.maxqiDroplets = entity.stats.qiDroplets;

  // ── Apply battlesense ─────────────────────────────────────────────────────
  entity.battlesenseBonus = getBattlesenseBonus(entry.battlesense ?? 0) / 100;

  // Sync hp to the final maxhp (buffs may have increased maxhp after hp was set)
  entity.stats.hp = getVariablesFromEntity(entity).get('maxhp') ?? entity.stats.maxhp;
  // Awakened effects can scale from current HP (e.g. Worldfortress Flesh).
  // The full-health assignment must invalidate variables resolved above.
  invalidateEntityHash(entity);

  // ── Reconstruct lifeform as party member ──────────────────────────────────
  if (entry.lifeform && entry.lifeform.stances.length > 0) {
    const lf = entry.lifeform;
    const figmentData: StoredFigment = {
      id: '',
      primarySpecies: lf.primarySpecies,
      secondarySpecies: lf.secondarySpecies,
      customName: lf.name,
      stances: lf.stances,
      currentStyle: lf.currentStyle,
      assignedTiers: lf.assignedTiers,
      ...(lf.approvedImageUrls != null && { customImages: lf.approvedImageUrls }),
    };
    const fakePlayer = { realm, realmProgress } as PlayerEntity;
    const figmentEnemy = figmentToPartyMember(
      figmentData,
      fakePlayer,
      lf.upgrades,
      undefined,
      undefined,
      gameFlags,
    );
    if (figmentEnemy) {
      const figmentEntity = createPartyMemberEntity(figmentEnemy, 0, {}, 'enemy');
      entity.party = [figmentEntity];
    }
  }

  return entity;
}

const vowCrystalIcon: Record<TechniqueElement, string> = {
  fist: fistCrystalIcon,
  blood: bloodCrystalIcon,
  blossom: blossomCrystalIcon,
  cloud: cloudCrystalIcon,
  celestial: celestialCrystalIcon,
  weapon: weaponCrystalIcon,
  none: noneCrystalIcon,
};

/**
 * Builds the symmetrical buffs described by a set of ChallengeModifiers.
 * These buffs are applied to both the player and the challenger at combat start.
 */
export function createChallengeModifierBuffs(modifiers: ChallengeModifiers): Buff[] {
  const buffs: Buff[] = [];

  // Grace period — both sides get damage reduction for the specified number of rounds
  if (modifiers.gracePeriodRounds && modifiers.gracePeriodRounds > 0) {
    buffs.push({
      name: 'Grace Period',
      displayName: tr('Grace Period', undefined, 'buff'),
      icon: gracePeriodIcon,
      canStack: true,
      stats: {
        dr: { value: 100, stat: undefined },
      },
      // Negate all damage at the very start of the pipeline, before puppet/guardian
      // interception and every other mitigation, including opponent-applied debuff
      // (affliction) damage. Backs up the dr: 100 so puppets do not soak the hit.
      damageInterceptorEffects: [
        {
          phase: 'beforeGuardian',
          damageModifier: { kind: 'multiply', value: 0 },
        },
      ],
      onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
      stacks: modifiers.gracePeriodRounds,
    });
  }

  // School vow — both sides are restricted to a single technique school
  if (modifiers.schoolVow) {
    const allowedSchool = modifiers.schoolVow;
    const disabledStats: Partial<Record<string, { value: number; stat: undefined }>> = {};
    for (const element of techniqueElements) {
      if (element !== allowedSchool) {
        disabledStats[`${element}Disabled`] = { value: 1, stat: undefined };
      }
    }
    buffs.push({
      name: `Vow of ${elementToName[allowedSchool]} Mastery`,
      displayName: tr('Vow of {school} Mastery', {
        school: tr(elementToName[allowedSchool], undefined, 'element'),
      }),
      icon: vowCrystalIcon[allowedSchool],
      canStack: false,
      stats: disabledStats,
      stacks: 1,
    });
  }

  // Disable items — both sides cannot use any items (pills, concoctions, consumables)
  if (modifiers.disableItems) {
    buffs.push({
      name: 'No Items',
      displayName: tr('No Items', undefined, 'buff'),
      icon: disableItemsIcon,
      canStack: false,
      stats: {
        pillsDisabled: { value: 1, stat: undefined },
      },
      stacks: 1,
    });
  }

  // Disable droplets — both sides cannot use techniques with qi droplet costs
  if (modifiers.disableDroplets) {
    buffs.push({
      name: 'No Droplets',
      displayName: tr('No Droplets', undefined, 'buff'),
      icon: disableDropletsIcon,
      canStack: false,
      stats: {
        dropletsDisabled: { value: 1, stat: undefined },
      },
      stacks: 1,
    });
  }

  // Shadow sickness — both sides gain 1 stack of Shadow Sickness each round
  if (modifiers.shadowSickness) {
    buffs.push({
      name: 'Shadow Miasma',
      displayName: tr('Shadow Miasma', undefined, 'buff'),
      icon: shadowSicknessIcon,
      canStack: false,
      stats: undefined,
      onRoundStartEffects: [
        {
          kind: 'buffSelf',
          buff: shadowSickness,
          amount: { value: 1, stat: undefined },
        },
      ],
      stacks: 1,
    });
  }

  return buffs;
}
