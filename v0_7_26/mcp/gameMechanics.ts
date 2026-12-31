const mechanicsFields = [
  'effects',
  'triggeredEffects',
  'stats',
  'requirements',
  'costs',
  'itemCosts',
  'toxicityCost',
  'dropletCost',
  'poolCost',
  'stabilityCost',
  'successChance',
  'cooldown',
  'buffCost',
  'buffRequirement',
  'conditionRequirement',
  'firstActionOnly',
  'minStability',
  'combatBuffs',
  'craftingBuffs',
  'buffs',
  'techniques',
  'scaling',
  'onFusion',
  'onRefine',
  'onSupport',
  'onStabilize',
];
export function mechanics(definition: object) {
  return Object.fromEntries(
    mechanicsFields
      .filter((key) => Object.hasOwn(definition, key))
      .map((key) => [key, Object.getOwnPropertyDescriptor(definition, key)?.value]),
  );
}
