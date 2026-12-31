import { getPhysicalStatValue } from './physicalStatScaling';
import { getVitalityMultiplier } from './battleLengthToTTK';
import { LifeForm } from '../types/life';
import { CombatEntity, ConditionalCycle } from '../types/entity';
import type { StoredStance } from '../types/entity';
import type { FigmentUpgrades } from '../types/breakthrough';
import { PhysicalStatistic } from '../types/stat';
import { getMaxToxicity } from './getMaxToxicity';
import { getPlayerRealmScaling } from './getPlayerRealmScaling';
import { getExpectedDefense } from './entityUtils';
import { Realm, RealmProgress } from '../types';
import { Buff } from '../types/buff';
import { lifeformMap } from '../data/life/forms/forms';
import { essences } from '../data/life/essence/essences';
import { LifeEssenceItem } from '../types/item';
import { getInflatedRawPower } from './getExpectedPlayerPower';
import { getAffinityMultiplier } from './getAffinityMultiplier';
import { maxRealmAffinity } from './maxRealmAffinity';
import type { EntityImage } from '../types/entityImage';
import { getFigmentCombatImagesFromCustom } from './getFigmentCustomImages';
import { inlineImagesToEntityImage } from './inlineEntityImage';
import { resolveImagePack } from './resolveImagePack';
import { getBattlesenseBonus } from './getBattlesenseBonus';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { evalExp } from './evalExpNoFloor';
import { getExpectedLifeformPower } from './getExpectedLifeformPower';

/**
 * Collects all buffs from an evolution path and slotted essences
 */
export const getLifeformBuffs = (
  evolutionPath: string[],
  assignedTiers: Record<string, number> = {},
): Buff[] => {
  const buffs: Buff[] = [];
  const seenNames = new Set<string>();

  // Get buffs from ALL forms in evolution path
  evolutionPath.forEach((formName) => {
    const form = lifeformMap[formName];
    if (form) {
      form.buffs.forEach((buff) => {
        if (!seenNames.has(buff.name)) {
          buffs.push(buff);
          seenNames.add(buff.name);
        }
      });
    }
  });

  // Apply thresholds up to each essence's assigned tier on this figment.
  // Multiple thresholds may declare the same stackable buff (e.g. Marrow
  // Essence's Bone Density at tiers 1, 2, and 3). Merge them by summing
  // stacks so the figment actually receives the cumulative effect instead
  // of being silently deduped to a single threshold's worth.
  Object.entries(assignedTiers).forEach(([essenceName, assignedTier]) => {
    if (assignedTier <= 0) return;
    const essence = essences.find((e) => e.name === essenceName) as LifeEssenceItem | undefined;
    if (!essence?.thresholds) return;
    essence.thresholds.forEach((threshold) => {
      if (threshold.level > assignedTier) return;
      threshold.buffs.forEach((buff) => {
        const existing = buffs.find((b) => b.name === buff.name);
        if (existing) {
          existing.stacks = (existing.stacks ?? 0) + (buff.stacks ?? 0);
        } else {
          buffs.push({ ...buff });
        }
      });
    });
  });

  return buffs;
};

/**
 * Creates a CombatEntity from a LifeForm for use in tooltips and previews
 * @param lifeform - The current LifeForm (for image, realm, etc.)
 * @param playerRealm - Player's current realm
 * @param playerRealmProgress - Player's realm progress
 * @param evolutionPath - Optional: full evolution path for collecting all buffs
 * @param assignedTiers - Optional: per-essence assigned tier on this figment
 * @param customImages - Optional: figment-uploaded combat image package. When
 *   present it overrides every species pose image (idle + all priorities).
 */
export const createLifeformCombatEntity = (
  lifeform: LifeForm,
  baseStats: Record<PhysicalStatistic, number>,
  realm: Realm,
  realmProgress: RealmProgress,
  evolutionPath?: string[],
  assignedTiers?: Record<string, number>,
  upgrades?: FigmentUpgrades,
  battlesense?: number,
  customImages?: EntityImage,
  gameFlags: Record<string, number> = {},
  /**
   * When provided, the combat entity carries the player-style stored stances
   * directly so the runtime stance selector (`updatePartyMemberStance` and
   * `updateEnemyStance`) can route through the shared `selectNextStoredStance`
   * algorithm. Mirrors the `playerStyleStances` field on `EnemyEntity`.
   */
  playerStyleStances?: StoredStance[],
  playerStyleCycles?: ConditionalCycle[],
): CombatEntity => {
  const scaling = getPlayerRealmScaling(realm, realmProgress);

  // Get all buffs from evolution path and assigned essence tiers
  const allBuffs = evolutionPath
    ? getLifeformBuffs(evolutionPath, assignedTiers ?? {})
    : [...lifeform.buffs];

  const basePower = Math.floor(getPhysicalStatValue('power', baseStats) * scaling);
  const inflatedPower = getInflatedRawPower(realm, realmProgress);

  const scalingDiff = inflatedPower / basePower;
  const power = getExpectedLifeformPower(realm, realmProgress, baseStats);

  let statScaling = scaling;
  if (scalingDiff > 1) {
    const scalingFactor = (scalingDiff - 1) * 0.2 + 1;
    statScaling *= scalingFactor;
  }

  // Resolve the species art through the shared pipeline: the inline pose fields
  // become an EntityImage, and resolveImagePack fills every empty slot via the
  // closest-priority derivation.
  const speciesPack = resolveImagePack(inlineImagesToEntityImage(lifeform));
  const supportImg = {
    image: speciesPack.support,
    scale: speciesPack.supportScale,
    imageOffset: speciesPack.supportOffset,
  };
  const defensiveImg = {
    image: speciesPack.defensive,
    scale: speciesPack.defensiveScale,
    imageOffset: speciesPack.defensiveOffset,
  };
  const utilityImg = {
    image: speciesPack.utility,
    scale: speciesPack.utilityScale,
    imageOffset: speciesPack.utilityOffset,
  };
  const aggressiveImg = {
    image: speciesPack.aggressive,
    scale: speciesPack.aggressiveScale,
    imageOffset: speciesPack.aggressiveOffset,
  };
  const offensiveImg = {
    image: speciesPack.offensive,
    scale: speciesPack.offensiveScale,
    imageOffset: speciesPack.offensiveOffset,
  };
  const hitImg = {
    image: speciesPack.hit,
    scale: speciesPack.hitScale,
    imageOffset: speciesPack.hitOffset,
  };

  // A figment's uploaded image package replaces the species art entirely.
  // First pass resolves the active variant against the game flags only; the
  // entity's live combat variables are not derived yet, so we re-resolve at the
  // end so variant conditions can react to combat state (hp, barriers, etc.).
  const customCombat = getFigmentCombatImagesFromCustom(customImages, gameFlags);

  const affinity = getAffinityMultiplier(maxRealmAffinity[realm]);
  const vitalityMultiplier = getVitalityMultiplier(realm, realmProgress);
  const entity: CombatEntity = {
    vitalityMultiplier,
    entityType: 'Lifeform',
    noneTypeAffinities: { Illusion: affinity, Omen: affinity, Scholar: affinity },
    image: customCombat?.image ?? speciesPack.idle,
    supportImage: customCombat?.supportImage ?? supportImg,
    defensiveImage: customCombat?.defensiveImage ?? defensiveImg,
    utilityImage: customCombat?.utilityImage ?? utilityImg,
    aggressiveImage: customCombat?.aggressiveImage ?? aggressiveImg,
    offensiveImage: customCombat?.offensiveImage ?? offensiveImg,
    hitImage: customCombat?.hitImage ?? hitImg,
    realm: realm,
    realmProgress: realmProgress,
    renderScale: 1,

    stats: {
      maxhp: Math.floor(getPhysicalStatValue('maxhp', baseStats) * statScaling),
      hp: 0,
      maxbarrier: Math.floor(getPhysicalStatValue('maxbarrier', baseStats) * statScaling),
      barrier: 0,
      maxtoxicity: getMaxToxicity(realm),
      toxicity: 0,
      resistance: getPhysicalStatValue('resistance', baseStats),
      pillsPerRound: 0,
      itemEffectiveness: 100,
      power: power,
      artefactCritChance: 0,
      artefactpower: Math.floor(getPhysicalStatValue('artefactpower', baseStats) * statScaling),
      critchance: getPhysicalStatValue('critchance', baseStats),
      critmultiplier: getPhysicalStatValue('combatCritMultiplier', baseStats),
      defense: getExpectedDefense(realm, realmProgress),
      protection: 0,
      dr: 0,
      barrierDR: 0,
      barrierDegenReduction: 0,
      barrierMitigation: 0,
      lifesteal: 0,
      vulnerability: 0,
      weakness: 0,
      fistBoost: 0,
      blossomBoost: 0,
      weaponBoost: 0,
      cloudBoost: 0,
      bloodBoost: 0,
      celestialBoost: 0,
      noneBoost: 0,
      fistAffinity: 0,
      blossomAffinity: 0,
      weaponAffinity: 0,
      cloudAffinity: 0,
      bloodAffinity: 0,
      celestialAffinity: 0,
      noneAffinity: 0,
      qiDroplets: 0,
      fistDisabled: 0,
      bloodDisabled: 0,
      blossomDisabled: 0,
      cloudDisabled: 0,
      celestialDisabled: 0,
      weaponDisabled: 0,
      noneDisabled: 0,
      fistResistance: 0,
      blossomResistance: 0,
      weaponResistance: 0,
      cloudResistance: 0,
      bloodResistance: 0,
      celestialResistance: 0,
      damageBoost: 0,
      healingBoost: 0,
      barrierBoost: 0,
      overheal: 0,
      vitalOverheal: 0,
      barrierBleed: 0,
      lifeToBarrier: 0,
      barrierBleedImmunity: 0,
      formationPartRecovery: 0,
      pillReplication: 0,
      overcrit: 0,
      overcritCapBonus: 0,
      pillsDisabled: 0,
      dropletsDisabled: 0,
      temphp: 0,
      temphpBoost: 0,
      temphpDecayReduction: 0,
      excessDropletsCost: 0,
      excessDropletsBarrierCost: 0,
      dropletCostReduction: 0,
      dropletBoost: 0,
      openerBoost: 0,
      finisherBoost: 0,
    },

    buffs: allBuffs,
    artefacts: [],
    messages: [],
    animations: [],
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    playerStyleStances,
    playerStyleCycles,
    enemyStanceData: playerStyleStances
      ? {
          playerStanceIndex: 0,
          usedPlayerStanceOpeners: [],
          lastPlayerStance: '',
          lastCycleKey: undefined,
        }
      : undefined,
    effectTracking: {},
    battlesenseBonus:
      battlesense !== undefined && battlesense > 0
        ? getBattlesenseBonus(battlesense) / 100
        : undefined,
    // Fills part of the barrier when combat opens, same as the player. No pool
    // override needed: a lifeform's maxbarrier is derived from its dantian, so
    // it is a real pool rather than the inflated one character enemies carry.
    startingBarrierPercent: getPhysicalStatValue('startBarrier', baseStats),
  };

  // Apply global figment upgrades from incursion victories. Each percent
  // upgrade is capped upstream at 30 (one point per incursion pick). HP and
  // Power have meaningful base values derived from the lifeform's flesh and
  // muscles, so multiplying by (1 + N/100) gives a real percentage boost.
  // Protection and BarrierMit start at 0 for a freshly-created lifeform, so
  // multiplying 0 by anything keeps them at 0 and the upgrade does nothing
  // (issue #6295). They are added as raw points instead so the upgrade is
  // always visible. Crit Multiplier is stored in percentage points (150 means
  // 150%), so each upgrade point adds one point, as advertised.
  if (upgrades) {
    const hpMult = 1 + (upgrades.hp ?? 0) / 100;
    const powerMult = 1 + (upgrades.power ?? 0) / 100;
    entity.stats.maxhp = Math.floor(entity.stats.maxhp * hpMult);
    entity.stats.power = Math.floor(entity.stats.power * powerMult);
    entity.stats.protection += upgrades.protection ?? 0;
    entity.stats.barrierMitigation += upgrades.barrierMit ?? 0;
    // Round critmultiplier to 2 decimals so the accumulated Figment/buff
    // additions never surface as floating-point noise in the stats display
    // (issue #6368).
    entity.stats.critmultiplier =
      Math.round((entity.stats.critmultiplier + (upgrades.critMult ?? 0)) * 100) / 100;
  }

  entity.stats.maxhp = Math.floor(entity.stats.maxhp * vitalityMultiplier);
  entity.stats.maxbarrier = Math.floor(entity.stats.maxbarrier * vitalityMultiplier);
  entity.stats.hp = entity.stats.maxhp;

  // Set maxqiDroplets to initial qiDroplets at creation time
  entity.maxqiDroplets = entity.stats.qiDroplets;

  // Evaluate initialState expressions for passive buffs assigned directly to the entity.
  // These bypass createBuff, so we must seed internalState here using entity stats.
  if (entity.buffs.some((b) => b.initialState)) {
    const entityVars = getVariablesFromEntity(entity);
    entity.buffs = entity.buffs.map((buff) => {
      if (!buff.initialState) return buff;
      const internalState: Record<string, number> = {};
      for (const [key, expression] of Object.entries(buff.initialState)) {
        try {
          internalState[key] = evalExp(expression, entityVars);
        } catch {
          internalState[key] = 0;
        }
      }
      return { ...buff, internalState };
    });
  }

  // Re-resolve the uploaded custom-image variant now that the entity has live
  // combat variables, merged on top of the game flags (locals win on collision
  // so a flag named `hp` cannot mask the entity's `hp`). If a different variant
  // matches, refresh the figment's pose images. Skips entirely when there are no
  // variants to switch between.
  if (customImages?.variants?.length) {
    // Keep the raw package on the entity so the combat render layer can
    // re-resolve the active variant live as the figment's hp/barriers change.
    entity.customImages = customImages;
    const liveResolved = getFigmentCombatImagesFromCustom(customImages, {
      ...gameFlags,
      ...getVariablesFromEntity(entity).asRecord(),
    });
    if (liveResolved) {
      entity.image = liveResolved.image;
      entity.supportImage = liveResolved.supportImage;
      entity.defensiveImage = liveResolved.defensiveImage;
      entity.utilityImage = liveResolved.utilityImage;
      entity.aggressiveImage = liveResolved.aggressiveImage;
      entity.offensiveImage = liveResolved.offensiveImage;
      entity.hitImage = liveResolved.hitImage;
    }
  }

  return entity;
};
