import { StoredStance } from '../../../types/entity';
import { combatStatToName } from '../../../types/stat';
import { Buff, BuffEffect } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { techniqueMap } from '../../../data/techniques/techniques';
import {
  ANY_INSTANCE_PREFIX,
  SECOND_SPRING_INSTANCE_PREFIX,
  ENEMY_REALM_CONDITION_KEY,
  INSTANCE_COUNT_PREFIX,
  TARGET_PREFIX,
} from '../../../util/storedRuleUtils';
import { stanceConditionToName } from '../../../util/stanceConditionToName';
import { getLifeformBuffs } from '../../../util/createLifeformCombatEntity';
import { getAllLifeformTechniques } from '../../../util/lifeformToPartyMember';
import type { Translatable } from '../../../types/translatable';
import { barrierDebtBuff } from '../../../combat/barrierDebt';
import { tr } from '../../../util/translation';
import { isDancingWeaponBuff, TOTAL_WEAPON_TEMPER_CONDITION } from '../../../util/weaponTemper';

export interface CollectedTechniqueBuffs {
  /** Buffs reached via self/consume-self effects (applied to the caster). */
  selfBuffs: Buff[];
  /** Buffs reached via target/consume-target effects (applied to the enemy). */
  targetBuffs: Buff[];
}

const LIFEFORMS_CONDITION_CATEGORY = 'Lifeform';

/*
 * Walk a list of techniques (plus any directly-seeded buffs) and collect every
 * buff transitively reachable through their requirements, costs, and effect
 * trees. Buffs are classified self vs target by the effect that first reaches
 * them. Shared by the stance condition picker (which passes only the stance's
 * techniques) and the pose-variant condition tester (which passes every
 * technique in the game).
 */
export const collectBuffsFromTechniques = (
  techniques: Technique[],
  seedBuffs: Buff[] = [],
): CollectedTechniqueBuffs => {
  const selfBuffs: Buff[] = [];
  const targetBuffs: Buff[] = [];
  const visited = new Set<string>();

  const collectBuffInfo = (buff: Buff | string | undefined, isTarget: boolean) => {
    // Newer interceptors can match a category of buffs via `statFilter`, so
    // `buff` itself may be omitted. Nothing to collect in that case, since
    // the matching happens dynamically at combat time.
    if (buff === undefined) return;
    if (typeof buff === 'string') return;

    if (visited.has(buff.name)) return;
    visited.add(buff.name);

    if (isTarget) {
      targetBuffs.push(buff);
    } else {
      selfBuffs.push(buff);
    }

    // Excess droplet cost can create Barrier Debt directly during combat,
    // without a buff effect referencing it. Make that runtime buff selectable
    // whenever a reachable buff can grant the stat.
    if (buff.stats?.excessDropletsBarrierCost) {
      collectBuffInfo(barrierDebtBuff, isTarget);
    }

    const processBuffEffects = (effects: BuffEffect[] | undefined) => {
      if (!effects) return;
      effects.forEach((effect) => {
        if (effect.kind === 'defer') {
          processBuffEffects(effect.effects);
        } else if (effect.kind === 'buffSelf' || effect.kind === 'consumeSelf') {
          if (typeof effect.buff === 'string' || 'name' in effect.buff) {
            collectBuffInfo(effect.buff, false);
          }
        } else if (effect.kind === 'buffTarget' || effect.kind === 'consumeTarget') {
          collectBuffInfo(effect.buff, true);
        } else if (effect.kind === 'convertSelf') {
          collectBuffInfo(effect.source, false);
          collectBuffInfo(effect.target, false);
        } else if (effect.kind === 'merge') {
          if (effect.sourceBuff) collectBuffInfo(effect.sourceBuff, false);
          collectBuffInfo(effect.targetBuff, false);
        }
      });
    };
    // Each buff's own buff-effect fields are walked above. The walk recurses
    // into the buffs referenced by buffSelf/buffTarget/consumeSelf/consumeTarget/
    // convertSelf/merge effects, so a passive that creates a child buff via
    // buffSelf ends up seeding the child's own buff effects too.

    processBuffEffects(buff.beforeTechniqueEffects);
    processBuffEffects(buff.afterTechniqueEffects);
    processBuffEffects(buff.onStackGainEffects);
    processBuffEffects(buff.onRoundEffects);
    processBuffEffects(buff.onRoundStartEffects);
    processBuffEffects(buff.onCombatStartEffects);

    if (buff.triggeredBuffEffects) {
      for (const triggeredEffect of buff.triggeredBuffEffects) {
        processBuffEffects(triggeredEffect.effects);
      }
    }

    if (buff.interceptBuffEffects) {
      for (const interceptEffect of buff.interceptBuffEffects) {
        // Intercepts sit on the holder, so by default the trigger buff is a self condition.
        collectBuffInfo(interceptEffect.buff, false);
        processBuffEffects(interceptEffect.effects);
      }
    }

    if (buff.blockTriggerEffects) {
      for (const blockEffect of buff.blockTriggerEffects) {
        processBuffEffects(blockEffect.effects);
      }
    }

    if (buff.damageInterceptorEffects) {
      for (const interceptorEffect of buff.damageInterceptorEffects) {
        processBuffEffects(interceptorEffect.effects);
      }
    }

    if (buff.techniqueAmplifierEffects) {
      for (const amplifierEffect of buff.techniqueAmplifierEffects) {
        processBuffEffects(amplifierEffect.effects);
      }
    }

    if (buff.buffAmplifierEffects) {
      for (const amplifierEffect of buff.buffAmplifierEffects) {
        processBuffEffects(amplifierEffect.effects);
      }
    }

    if (buff.guardianIntercept?.onDestroyed) {
      processBuffEffects(buff.guardianIntercept.onDestroyed);
    }
  };

  // Walk a single technique's buff references: requirements, costs, and
  // direct effects. The recursive collectBuffInfo above then walks each
  // referenced buff's own effect tree (sub-buffs / create-buff tree) so
  // every transitively reachable buff is seeded.
  const walkTechnique = (technique: Technique) => {
    technique.requirements?.forEach((e) => collectBuffInfo(e.buff, false));
    technique.costs?.forEach((e) => collectBuffInfo(e.buff, false));

    for (const effect of technique.effects) {
      if (effect.kind === 'buffSelf' || effect.kind === 'consumeSelf') {
        collectBuffInfo(effect.buff, false);
      } else if (effect.kind === 'buffTarget' || effect.kind === 'consumeTarget') {
        collectBuffInfo(effect.buff, true);
      } else if (effect.kind === 'convertSelf') {
        collectBuffInfo(effect.source, false);
        collectBuffInfo(effect.target, false);
      } else if (effect.kind === 'mergeSelf') {
        collectBuffInfo(effect.source, false);
        collectBuffInfo(effect.target, false);
      }
    }

    // Effect masteries are stored separately from a technique's authored
    // effects, but they can apply the same buffs during combat. Include them
    // so stance conditions can refer to buffs the slotted techniques can gain
    // through their unlocked masteries.
    technique.mastery?.forEach((mastery) => {
      if (mastery.kind === 'effect') {
        mastery.effects.forEach((effect) => {
          if (effect.kind === 'buffSelf' || effect.kind === 'consumeSelf') {
            collectBuffInfo(effect.buff, false);
          } else if (effect.kind === 'buffTarget' || effect.kind === 'consumeTarget') {
            collectBuffInfo(effect.buff, true);
          } else if (effect.kind === 'convertSelf') {
            collectBuffInfo(effect.source, false);
            collectBuffInfo(effect.target, false);
          } else if (effect.kind === 'mergeSelf') {
            collectBuffInfo(effect.source, false);
            collectBuffInfo(effect.target, false);
          }
        });
      }
    });
  };

  seedBuffs.forEach((buff) => collectBuffInfo(buff, false));
  techniques.forEach((technique) => walkTechnique(technique));

  return { selfBuffs, targetBuffs };
};

export const buildConditionDisplayNamesFromStances = (
  stances: StoredStance[],
  hasQiDroplets: boolean,
  // Walk all built-in lifeform buffs (from the evolution path) and all
  // essence-threshold buffs (from the figment's per-essence assigned tiers)
  // so the stance condition picker can target any of them, not only buffs
  // already applied by a stance's techniques.
  evolutionPath?: string[],
  assignedTiers?: Record<string, number>,
  /**
   * Extra buff sources from outside stance techniques (pillar shard combat
   * buffs, condensation-art buffs, the player's persistent month-buffs, etc.).
   * Same recursive walk as the lifeform/technique path, so children reachable
   * via buffSelf / convertSelf / merge also appear in the picker.
   * Empty by default; pass when the surrounding UI knows the realm context.
   */
  extraSeedBuffs?: Buff[],
  /** Known techniques with their unlocked mastery effects applied. */
  masteredTechniques?: Technique[],
): {
  conditionKeys: string[];
  conditionDisplayNames: Record<string, Translatable>;
  conditionCategories: Record<string, string>;
} => {
  const conditionKeys: string[] = [
    combatStatToName.hp,
    stanceConditionToName['Temporary Health'],
    stanceConditionToName['Total Health'],
    combatStatToName.toxicity,
    combatStatToName.barrier,
    // Current Power, after weakness has been applied. Surfaced so a stance/cycle
    // can gate on whether Power has scaled up (or down) past a threshold.
    // Power can be negative, so the numeric value field must accept it.
    combatStatToName.power,
    stanceConditionToName['Enemy Health'],
    stanceConditionToName['Enemy Barrier'],
    // Element-specific boost stats (stored as percent values). Lets a stance/cycle
    // fire once a particular element's boost reaches a threshold (e.g. "Weapon
    // Boost is at least 500" for a puppet that snapshots its HP).
    combatStatToName.weaponBoost,
    combatStatToName.fistBoost,
    combatStatToName.blossomBoost,
    combatStatToName.cloudBoost,
    combatStatToName.bloodBoost,
    combatStatToName.celestialBoost,
  ];

  if (hasQiDroplets) {
    conditionKeys.push(combatStatToName.qiDroplets);
    conditionKeys.push(stanceConditionToName['Missing Qi Droplets']);
    conditionKeys.push(stanceConditionToName['Qi Droplets Used']);
  }

  // Always present in combat entity stats (initialised to 0 in every entity),
  // and increased by enchantments such as the "Part Recovery" clothing
  // enchantment. Exposed unconditionally so it can gate the use of Formation
  // Part items in stance conditions and auto-use slots.
  conditionKeys.push(combatStatToName.formationPartRecovery);
  conditionKeys.push(combatStatToName.pillReplication);
  conditionKeys.push(stanceConditionToName['Active Pill Effects']);

  // Current combat round (1-based; see storedRuleUtils > buildSingleConditionExpression).
  // Surfaced unconditionally so stance cycles / auto-use items can match on it
  // even when no other realm-specific sources are active.
  conditionKeys.push(stanceConditionToName.Round);

  conditionKeys.push(stanceConditionToName['Enemy Count']);

  conditionKeys.push(ENEMY_REALM_CONDITION_KEY);

  // Gather the techniques the stances use, plus (for figments) the techniques
  // and built-in buffs the lifeform/essences always grant. The latter are not
  // applied by any stance technique, so the technique walk alone would miss
  // them.
  const techniques: Technique[] = [];
  const masteredTechniqueByName = new Map(
    masteredTechniques?.map((technique) => [technique.name, technique]),
  );
  stances.forEach((stance) => {
    stance.techniques.forEach((techniqueName) => {
      const technique = masteredTechniqueByName.get(techniqueName) ?? techniqueMap[techniqueName];
      if (technique) techniques.push(technique);
    });
  });

  const seedBuffs: Buff[] = [];
  let lifeformSeedBuffs: Buff[] = [];
  let lifeformTechniques: Technique[] = [];
  if (evolutionPath || assignedTiers) {
    lifeformSeedBuffs = getLifeformBuffs(evolutionPath ?? [], assignedTiers ?? {});
    lifeformTechniques = getAllLifeformTechniques(evolutionPath ?? [], assignedTiers ?? {});
    seedBuffs.push(...lifeformSeedBuffs);
    techniques.push(...lifeformTechniques);
  }
  // Caller-provided realm-specific buffs (pillar shards, condensation arts,
  // persistent buffs). Walked by collectBuffsFromTechniques below so child
  // buffs reached via buffSelf / convertSelf / merge also land in the picker.
  if (extraSeedBuffs && extraSeedBuffs.length > 0) {
    seedBuffs.push(...extraSeedBuffs);
  }

  const { selfBuffs, targetBuffs } = collectBuffsFromTechniques(techniques, seedBuffs);
  const lifeformBuffs = collectBuffsFromTechniques(lifeformTechniques, lifeformSeedBuffs);

  if ([...selfBuffs, ...targetBuffs].some(isDancingWeaponBuff)) {
    conditionKeys.push(TOTAL_WEAPON_TEMPER_CONDITION);
  }

  const buffNames = new Set<string>();
  const debuffNames = new Set<string>();
  // Self buffs that both stack and allow multiple instances, surfaced as "(Any) X" conditions
  // ("does any single instance sit at a given stack count?").
  const maturePlantNames = new Set<string>();
  const anyInstanceBuffNames = new Set<string>();
  const instanceCountBuffNames = new Set<string>();
  const flags = new Set<string>();
  // Buff-type aggregations live on the entity that carries the buff, so a
  // self-side buffType (e.g. a guardian group on the player) and a
  // target-side buffType (a debuff group, like 'Sealed Meridian', applied
  // to the opponent) must be exposed through different condition keys.
  // The bare name resolves against the player's own variables; the
  // 'Target: X' variant resolves against the opponent's. Without splitting,
  // a target-side buffType picked bare resolves to 0 on the player every
  // time and any "< N" / "> N" stance condition with it stays permanently
  // true, looping the same stance every round (issue: 'Sealed Meridian'
  // condition does not exist and ignores the actual 1st/2nd/3rd seal
  // stacks on the opponent, re-triggering the stance).
  const selfBuffTypes = new Set<string>();
  const targetBuffTypes = new Set<string>();
  const guardianBuffTypes = new Set<string>();
  const conditionDisplayNames: Record<string, Translatable> = {};
  const conditionCategories: Record<string, string> = {};
  const markLifeformCondition = (key: string): void => {
    conditionCategories[key] = LIFEFORMS_CONDITION_CATEGORY;
  };
  const recordBuffDisplayName = (buff: Buff): void => {
    conditionDisplayNames[buff.name] = buff.displayName ?? buff.name;
  };

  for (const buff of selfBuffs) {
    recordBuffDisplayName(buff);
    if (buff.flag) {
      flags.add(buff.flag);
      const displayName = stanceConditionToName[buff.flag];
      conditionDisplayNames[buff.flag] = displayName
        ? tr(displayName, undefined, 'stanceCondition')
        : buff.flag;
    }
    if (buff.buffType && buff.buffType !== 'Formation') selfBuffTypes.add(buff.buffType);
    if (buff.guardianIntercept && buff.buffType) guardianBuffTypes.add(buff.buffType);
  }
  for (const buff of targetBuffs) {
    recordBuffDisplayName(buff);
    if (buff.flag) {
      flags.add(buff.flag);
      const displayName = stanceConditionToName[buff.flag];
      conditionDisplayNames[buff.flag] = displayName
        ? tr(displayName, undefined, 'stanceCondition')
        : buff.flag;
    }
    if (buff.buffType && buff.buffType !== 'Formation') targetBuffTypes.add(buff.buffType);
    if (buff.guardianIntercept && buff.buffType) guardianBuffTypes.add(buff.buffType);
  }
  selfBuffs.forEach((buff) => {
    buffNames.add(buff.name);
    if (buff.canStack && buff.allowMultipleInstances) {
      anyInstanceBuffNames.add(buff.name);
      if (buff.buffType === 'Plant') maturePlantNames.add(buff.name);
    }
    if (buff.allowMultipleInstances) instanceCountBuffNames.add(buff.name);
  });
  targetBuffs.forEach((buff) => debuffNames.add(buff.name));

  for (const buff of lifeformBuffs.selfBuffs) {
    markLifeformCondition(buff.name);
    if (buff.flag) markLifeformCondition(buff.flag);
    if (buff.buffType && buff.buffType !== 'Formation') {
      markLifeformCondition(buff.buffType);
    }
    if (buff.guardianIntercept && buff.buffType) {
      markLifeformCondition(`Weakest ${buff.buffType}`);
      markLifeformCondition(`Average ${buff.buffType}`);
    }
    if (buff.canStack && buff.allowMultipleInstances) {
      markLifeformCondition(`${ANY_INSTANCE_PREFIX}${buff.name}`);
    }
    if (buff.allowMultipleInstances) {
      markLifeformCondition(`${INSTANCE_COUNT_PREFIX}${buff.name}`);
    }
  }
  for (const buff of lifeformBuffs.targetBuffs) {
    markLifeformCondition(`${TARGET_PREFIX}${buff.name}`);
    if (buff.flag) markLifeformCondition(buff.flag);
    if (buff.buffType && buff.buffType !== 'Formation') {
      markLifeformCondition(`${TARGET_PREFIX}${buff.buffType}`);
    }
    if (buff.guardianIntercept && buff.buffType) {
      markLifeformCondition(`Weakest ${buff.buffType}`);
      markLifeformCondition(`Average ${buff.buffType}`);
    }
  }

  const sortedGuardianTypes = Array.from(guardianBuffTypes).sort((a, b) => a.localeCompare(b));
  for (const gType of sortedGuardianTypes) {
    conditionKeys.push(`Weakest ${gType}`);
    conditionKeys.push(`Average ${gType}`);
  }

  const sortAndAdd = (set: Set<string>, prefix?: string) => {
    const arr = Array.from(set).sort((a, b) => a.localeCompare(b));
    conditionKeys.push(...(prefix ? arr.map((name) => `${prefix}${name}`) : arr));
  };

  sortAndAdd(flags);
  sortAndAdd(selfBuffTypes);
  sortAndAdd(targetBuffTypes, TARGET_PREFIX);
  sortAndAdd(buffNames);
  sortAndAdd(anyInstanceBuffNames, ANY_INSTANCE_PREFIX);
  if (maturePlantNames.size > 0) conditionKeys.push(SECOND_SPRING_INSTANCE_PREFIX + 'Plant');
  sortAndAdd(maturePlantNames, SECOND_SPRING_INSTANCE_PREFIX);
  sortAndAdd(instanceCountBuffNames, INSTANCE_COUNT_PREFIX);
  sortAndAdd(debuffNames, TARGET_PREFIX);

  return { conditionKeys, conditionDisplayNames, conditionCategories };
};

export const buildConditionKeysFromStances = (
  stances: StoredStance[],
  hasQiDroplets: boolean,
  evolutionPath?: string[],
  assignedTiers?: Record<string, number>,
  extraSeedBuffs?: Buff[],
  masteredTechniques?: Technique[],
): string[] => {
  return buildConditionDisplayNamesFromStances(
    stances,
    hasQiDroplets,
    evolutionPath,
    assignedTiers,
    extraSeedBuffs,
    masteredTechniques,
  ).conditionKeys;
};
