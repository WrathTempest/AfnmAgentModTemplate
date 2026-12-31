export const damageTypes = ['true', 'corrupt', 'disruption'] as const;
export type DamageType = (typeof damageTypes)[number];
