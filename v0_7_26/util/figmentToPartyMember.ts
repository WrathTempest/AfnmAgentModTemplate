import {
  EnemyEntity,
  RotationStoredRule,
  OpenerStoredRule,
  ConditionalStoredRule,
  StanceRule,
  SingleStance,
  PlayerEntity,
  StoredStance,
} from '../types/entity';
import { createLifeformCombatEntity } from './createLifeformCombatEntity';
import { conditionFromStoredRule } from './storedRuleUtils';
import { lifeformMap } from '../data/life/forms/forms';
import { Technique } from '../types/technique';
import { createLifeformBaseStats } from './createLifeformBaseStats';
import { FigmentUpgrades, StoredFigment } from '../types/breakthrough';
import type { Realm, RealmProgress } from '../types/realm';
import { getFigmentCombinedChain } from './getLifeformEvolutionChain';
import { getAllLifeformTechniques } from './lifeformToPartyMember';
import { getFigmentCombatImagesFromCustom } from './getFigmentCustomImages';
import { getVariablesFromEntity } from './getVariablesFromEntity';

interface FigmentOwner {
  realm: Realm;
  realmProgress: RealmProgress;
  socialStats?: Pick<PlayerEntity['socialStats'], 'battlesense'>;
}

/**
 * Converts a Figment to an EnemyEntity for use as a party member
 * Combines techniques and buffs from the primary species and, when one is
 * configured, the secondary species. A figment with only a primary species
 * fights with its single-species kit.
 * Preserves stance rules (opener, rotation, conditional) from the figment configuration
 *
 * `upgrades` carries the global figment-upgrade pool (HP/Power/Protection/
 * Barrier Mit/Crit Mult, plus flat Enhancement). When present, the combat
 * entity scales its stats and every resolved technique gains +Enhancement,
 * so a companion figment fights with the same bonuses as an inner-world one.
 *
 * `realmOverride` / `realmProgressOverride` let the caller pin the companion to
 * a specific realm. Outer-world manifestation companions leave these undefined
 * and inherit the player realm; inner-world incursion party members pass the
 * lifeform realm so the companion scales to match the manifested main figment.
 */
export const figmentToPartyMember = (
  figment: StoredFigment,
  player: FigmentOwner,
  upgrades?: FigmentUpgrades,
  realmOverride?: Realm,
  realmProgressOverride?: RealmProgress,
  gameFlags: Record<string, number> = {},
): EnemyEntity | null => {
  // A primary species is required; the secondary is optional.
  if (!figment.primarySpecies) return null;

  const primaryForm = lifeformMap[figment.primarySpecies];
  if (!primaryForm) return null;

  const combinedChain = getFigmentCombinedChain(figment.primarySpecies, figment.secondarySpecies);
  // Include essence threshold techniques (not just evolution-chain techniques)
  // so figment stances that reference essence-granted techniques resolve them.
  const rawChainTechniques = getAllLifeformTechniques(combinedChain, figment.assignedTiers ?? {});
  const enhancementBoost = upgrades?.enhancement ?? 0;
  const allTechniques: Technique[] =
    enhancementBoost > 0
      ? rawChainTechniques.map((tec) => ({
          ...tec,
          enhancement: (tec.enhancement ?? 0) + enhancementBoost,
        }))
      : rawChainTechniques;

  // Convert stored stances to actual stances with techniques
  const stances = figment.stances.map((s) => ({
    ...s,
    techniques: s.techniques
      .map((techName) => allTechniques.find((t) => t.name === techName))
      .filter((t): t is Technique => t !== undefined),
  }));

  // Filter and sort stances by their rule type (same logic as playerToEnemyEntity)
  const rotationStances = figment.stances.filter((e) => e.stanceRule?.kind === 'rotation');
  rotationStances.sort(
    (a, b) =>
      ((a.stanceRule as RotationStoredRule).position ?? 0) -
      ((b.stanceRule as RotationStoredRule).position ?? 0),
  );

  const openerStances = figment.stances.filter((e) => e.stanceRule?.kind === 'opener');
  openerStances.sort(
    (a, b) =>
      ((a.stanceRule as OpenerStoredRule).position ?? 0) -
      ((b.stanceRule as OpenerStoredRule).position ?? 0),
  );

  const conditionalStances = figment.stances.filter((e) => e.stanceRule?.kind === 'conditional');

  // Build stanceRotation from rotation stances
  const stanceRotation: StanceRule[] = rotationStances.map(
    (e): SingleStance => ({
      kind: 'single',
      stance: e.name,
    }),
  );

  // If no rotation stances defined, fall back to cycling through all stances
  const finalStanceRotation: StanceRule[] =
    stanceRotation.length > 0
      ? stanceRotation
      : stances.map((s): SingleStance => ({ kind: 'single', stance: s.name }));

  // Build rotationOverrides from opener and conditional stances
  const rotationOverrides: SingleStance[] = [
    ...openerStances.map(
      (e): SingleStance => ({
        kind: 'single',
        stance: e.name,
        condition: '1',
      }),
    ),
    ...conditionalStances.map(
      (e): SingleStance => ({
        kind: 'single',
        stance: e.name,
        condition: conditionFromStoredRule(e.stanceRule as ConditionalStoredRule),
        repeatable: true,
      }),
    ),
  ];

  const realm = realmOverride ?? player.realm;
  const realmProgress = realmProgressOverride ?? player.realmProgress;
  // Pass the stored stances and cycles through to the combat entity so the
  // runtime stance selector can use the same `selectNextStoredStance` path
  // as the player/manifested form. Without this, the party member would fall
  // back to the legacy `stanceRotation`/`rotationOverrides` walk and behave
  // inconsistently with the manifested form (issue #7241).
  const playerStyleStances: StoredStance[] = figment.stances;
  const playerStyleCycles = figment.currentStyle?.conditionalCycles;
  const combatEntity = createLifeformCombatEntity(
    primaryForm,
    createLifeformBaseStats(realm),
    realm,
    realmProgress,
    combinedChain,
    figment.assignedTiers,
    upgrades,
    player.socialStats?.battlesense,
    figment.customImages,
    gameFlags,
    playerStyleStances,
    playerStyleCycles,
  );

  // A figment's uploaded image package overrides the primary species art on
  // the wrapper too, so any non-preconfigured consumer stays consistent. Mirror
  // the combat entity's variant resolution using the same combat-entity context.
  const customCombat = getFigmentCombatImagesFromCustom(
    figment.customImages,
    figment.customImages?.variants?.length
      ? { ...gameFlags, ...getVariablesFromEntity(combatEntity).asRecord() }
      : gameFlags,
  );

  // Get display name: custom name, auto-generated name, or primary species role
  const displayName = figment.customName ?? figment.autoName ?? primaryForm.role ?? 'Companion';

  // Set up stances on combat entity (initial stance will be set by updatePartyMemberStance at combat start)
  combatEntity.name = displayName;
  combatEntity.companionSpecies = figment.primarySpecies;
  combatEntity.stance = stances[0] ?? { name: '', techniques: [] };
  combatEntity.stances = stances;
  combatEntity.stanceRotation = finalStanceRotation;
  combatEntity.rotationOverrides = rotationOverrides;
  combatEntity.usedOverrides = rotationOverrides.map(() => false);
  combatEntity.isPartyMember = true;
  combatEntity.partyMemberIndex = 0;
  // playerStyleStances / playerStyleCycles / enemyStanceData are set inside
  // `createLifeformCombatEntity` when the entity is built, so updatePartyMemberStance
  // can detect the unified selector path on every combat.

  // Create the enemy entity wrapper with preconfigured combat entity
  const enemyEntity: EnemyEntity = {
    name: displayName,
    image: customCombat?.image ?? primaryForm.image,
    supportImage: customCombat?.supportImage ?? primaryForm.supportImage,
    defensiveImage: customCombat?.defensiveImage ?? primaryForm.defensiveImage,
    utilityImage: customCombat?.utilityImage ?? primaryForm.utilityImage,
    aggressiveImage: customCombat?.aggressiveImage ?? primaryForm.aggressiveImage,
    offensiveImage: customCombat?.offensiveImage ?? primaryForm.offensiveImage,
    hitImage: customCombat?.hitImage ?? primaryForm.hitImage,
    imageScale: 1,
    realm: realmOverride ?? primaryForm.realm,
    realmProgress: realmProgressOverride ?? 'Late',
    difficulty: 'medium',
    battleLength: 'medium',
    stances,
    stanceRotation: finalStanceRotation,
    rotationOverrides,
    // Mirror the player-style stances on the wrapper so any consumer that
    // inspects the EnemyEntity config (e.g. updateEnemyStance) sees the same
    // configuration as the player/manifested form. The combat entity already
    // carries these directly for updatePartyMemberStance.
    playerStyleStances: figment.stances,
    playerStyleCycles: figment.currentStyle?.conditionalCycles,
    drops: [],
    hideFromCompendium: true,
    preconfiguredCombatEntity: combatEntity,
  };

  return enemyEntity;
};
