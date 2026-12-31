export const realms = [
  'mundane',
  'bodyForging',
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
  'pillarCreation',
  'lifeFlourishing',
  'worldShaping',
  'innerGenesis',
  'soulAscension',
] as const;

export type Realm = (typeof realms)[number];

export const realmProgress = ['Early', 'Middle', 'Late'] as const;

export type RealmProgress = (typeof realmProgress)[number];

export const realmScaling: { [realm in Realm]: number } = {
  mundane: 0.5,
  bodyForging: 1,
  meridianOpening: 2.5,
  qiCondensation: 5,
  coreFormation: 8.5,
  pillarCreation: 13.0,
  lifeFlourishing: 18.5,
  worldShaping: 25.0,
  innerGenesis: 32.5,
  soulAscension: 40,
};

export const realmToTier: { [realm in Realm]: string } = {
  mundane: '-',
  bodyForging: 'I',
  meridianOpening: 'II',
  qiCondensation: 'III',
  coreFormation: 'IV',
  pillarCreation: 'V',
  lifeFlourishing: 'VI',
  worldShaping: 'VII',
  innerGenesis: 'VIII',
  soulAscension: 'IX',
};

export const realmToName: { [realm in Realm]: string } = {
  mundane: 'Mundane',
  bodyForging: 'Body Forging',
  meridianOpening: 'Meridian Opening',
  qiCondensation: 'Qi Condensation',
  coreFormation: 'Core Formation',
  pillarCreation: 'Pillar Creation',
  lifeFlourishing: 'Life Flourishing',
  worldShaping: 'World Shaping',
  innerGenesis: 'Inner Genesis',
  soulAscension: 'Soul Transference',
};
