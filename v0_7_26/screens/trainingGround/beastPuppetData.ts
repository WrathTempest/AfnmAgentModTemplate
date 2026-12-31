import { cloneDeep } from 'lodash';
import type { EnemyEntity } from '../../types/entity';
import type { PuppetType } from '../../types/trainingGround';
import { realmProgress, realms, type Realm, type RealmProgress } from '../../types/realm';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { jurenzai } from '../../data/monsters/bodyForging/jurenzai';
import { shizheCollosus } from '../../data/monsters/bodyForging/shizheCollosus';
import { fistAncestor } from '../../data/monsters/bodyForging/fistAncestor';
import { blossomAncestor } from '../../data/monsters/bodyForging/blossomAncestor';
import { kuihou } from '../../data/monsters/exaltedEnemies/kuihou';
import { hanyanGuYuan } from '../../data/monsters/meridianOpening/hanyanGuYuan';
import { bifangManifestation } from '../../data/monsters/meridianOpening/bifangManifestation';
import { xingKuilei } from '../../data/monsters/meridianOpening/xingKuilei';
import { nuyaoSpellsinger } from '../../data/monsters/qiCondensation/nuyaoSpellsinger';
import { empoweredGuimancer } from '../../data/monsters/qiCondensation/empoweredGuimancer';
import { shougezhe } from '../../data/monsters/qiCondensation/shougezhe';
import { siwangZhiling } from '../../data/monsters/qiCondensation/siwangZhiling';
import { bloomingApocalypse } from '../../data/monsters/coreFormation/bloomingApocalypse';
import { crimsontideSovereign } from '../../data/monsters/coreFormation/crimsontideSovereign';
import { eclipseLord } from '../../data/monsters/coreFormation/eclipseLord';
import { stormheartTempest } from '../../data/monsters/coreFormation/stormheartTempest';
import { linghuangWeaverEmperor } from '../../data/monsters/pillarCreation/linghuangWeaver';
import { shujingOscillatorEmperor } from '../../data/monsters/pillarCreation/shujingOscillator';
import { tianshanJunwangEmperor } from '../../data/monsters/pillarCreation/tianshanJunwang';
import { yumaoEmperor } from '../../data/monsters/pillarCreation/yumao';
import { breachmawWyrm } from '../../data/monsters/lifeFlourishing/breachmawWyrm';
import { fengHao } from '../../data/monsters/lifeFlourishing/fengHao';
import { huiren } from '../../data/monsters/lifeFlourishing/huiren';
import { theUnfinished } from '../../data/monsters/soulshard/theUnfinished';

// Only authored encounters belong here. The kill flag uses the original enemy
// name, so a challenge cannot unlock its own entry.
const selectedBeasts: { beast: EnemyEntity; description: string }[] = [
  // Body Forging: Spirit Well guardians and the two crypt Ancestors.
  {
    beast: shizheCollosus,
    description: 'Brief defensive pauses separate fast attacks from a much heavier strike.',
  },
  {
    beast: jurenzai,
    description: 'The number of attacks you face each round grows the longer it survives.',
  },
  {
    beast: fistAncestor,
    description: 'Your attacks weaken and incoming hits hurt more before a heavy finishing blow.',
  },
  {
    beast: blossomAncestor,
    description: 'Its damage and barrier grow with each action, followed by a burst of thorn attacks.',
  },
  // Meridian Opening: named challenge and quest encounters.
  {
    beast: kuihou,
    description: 'Growing protection makes it hard to hurt while poison weakens and injures you.',
  },
  {
    beast: hanyanGuYuan,
    description: 'It heals between attacks and weakens your damage when pressed close to defeat.',
  },
  {
    beast: bifangManifestation,
    description: 'Expect extra damage on nearly every action and mounting weakness from its roar.',
  },
  {
    beast: xingKuilei,
    description: 'Its defenses and stored power rise together before a large delayed strike.',
  },
  // Qi Condensation: the notable predators and soul beasts.
  {
    beast: nuyaoSpellsinger,
    description: 'Its songs can weaken you, expose you, or make your own techniques hurt you.',
  },
  {
    beast: empoweredGuimancer,
    description: 'Every technique can carry an extra hit; expect barriers and reduced damage output.',
  },
  {
    beast: shougezhe,
    description: 'Long strings of hits end with weakness, vulnerability, or a crushing blow.',
  },
  {
    beast: siwangZhiling,
    description: 'Your damage drops sharply before it switches to a round of heavy strikes.',
  },
  // Core Formation: four contrasting Northern Wastes world bosses.
  {
    beast: bloomingApocalypse,
    description: 'Its damage and barriers escalate with time, leading to dangerous bursts.',
  },
  {
    beast: crimsontideSovereign,
    description: 'Bleeding punishes each technique, and it heals and shields heavily at low health.',
  },
  {
    beast: eclipseLord,
    description: 'Expect alternating heavy damage and protection, followed by a larger burst.',
  },
  {
    beast: stormheartTempest,
    description: 'Its attacks grow sharply more dangerous the longer the storm is allowed to build.',
  },
  // Pillar Creation: the four island Emperors.
  {
    beast: linghuangWeaverEmperor,
    description: 'Its pressure can shift between extra attacks, stronger protection, and healing.',
  },
  {
    beast: shujingOscillatorEmperor,
    description: 'Damage barely lands in its defensive phase; its exposed phase hits much harder.',
  },
  {
    beast: tianshanJunwangEmperor,
    description: 'Your damage is suppressed while its defenses and heavy strikes build.',
  },
  {
    beast: yumaoEmperor,
    description: 'It shields and heals repeatedly before unleashing heavy damage as its health falls.',
  },
  // Life Flourishing: three world bosses and the Needle Fairy delve boss.
  {
    beast: breachmawWyrm,
    description: 'Its attacks escalate during the fight, and a fiercer second phase follows.',
  },
  {
    beast: fengHao,
    description: 'Heavy elemental bursts and healing continue through a second full health bar.',
  },
  {
    beast: huiren,
    description: 'Barriers and healing prolong the fight before a burst; the next phase adds debuffs.',
  },
  {
    beast: theUnfinished,
    description: 'It mixes steady damage with barriers and healing, then grows more dangerous when wounded.',
  },
];

const setBeastPuppetStances = (beast: EnemyEntity, realm: Realm): void => {
  const stances = beast.puppetStances?.[realm];
  if (!stances) throw new Error(`Missing ${realm} beast puppet stances: ${beast.name}`);
  beast.stances = stances;
  delete beast.puppetStances;
};

const effectKindsWithAmounts = new Set([
  'damage',
  'damageSelf',
  'barrier',
  'heal',
  'temporaryHealth',
  'repair',
]);

/** Scale combat values without changing stack counts, hit counts or conditions. */
const scaleCombatValues = (
  value: unknown,
  multiplier: number,
  seen: WeakSet<object>,
  inStats = false,
  effectKind?: string,
  field?: string,
): void => {
  if (value === null || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);

  if (Array.isArray(value)) {
    for (const item of value) scaleCombatValues(item, multiplier, seen, inStats, effectKind);
    return;
  }

  if (
    'value' in value &&
    typeof value.value === 'number' &&
    'stat' in value &&
    (inStats ||
      value.stat != null ||
      (field === 'amount' && effectKindsWithAmounts.has(effectKind ?? '')))
  ) {
    value.value *= multiplier;
  }

  const kind = 'kind' in value && typeof value.kind === 'string' ? value.kind : effectKind;
  for (const [key, child] of Object.entries(value)) {
    scaleCombatValues(child, multiplier, seen, inStats || key === 'stats', kind, key);
  }
};

export const getBeastPuppetLevel = (
  baseRealm: Realm,
  baseProgress: RealmProgress,
  playerRealm: Realm,
  playerRealmProgress: RealmProgress,
): { realm: Realm; progress: RealmProgress } => {
  const isHigherRealm = realms.indexOf(playerRealm) > realms.indexOf(baseRealm);
  const isHigherProgress =
    playerRealm === baseRealm &&
    realmProgress.indexOf(playerRealmProgress) > realmProgress.indexOf(baseProgress);
  return isHigherRealm || isHigherProgress
    ? { realm: playerRealm, progress: playerRealmProgress }
    : { realm: baseRealm, progress: baseProgress };
};

export const createBeastPuppet = (
  base: EnemyEntity,
  tier: number,
  playerRealm: Realm,
  playerRealmProgress: RealmProgress,
): EnemyEntity => {
  const level = getBeastPuppetLevel(
    base.realm,
    base.realmProgress,
    playerRealm,
    playerRealmProgress,
  );
  const beast = cloneDeep(base);
  beast.realm = level.realm;
  beast.realmProgress = level.progress;
  if (getTechniqueSlots(level.realm) > getTechniqueSlots(base.realm)) {
    setBeastPuppetStances(beast, level.realm);
  } else {
    delete beast.puppetStances;
  }
  const multiplier = 1 + (tier - 1) * 0.25;

  beast.name = `${base.name} Puppet (Tier ${tier})`;
  beast.isBeastPuppet = true;
  beast.displayName = beast.name;
  beast.drops = [];
  beast.qiDroplets = 0;
  beast.statMultipliers = {
    hp: (base.statMultipliers?.hp ?? 1) * multiplier,
    power: (base.statMultipliers?.power ?? 1) * multiplier,
  };

  const seen = new WeakSet<object>();
  for (const stance of beast.stances) {
    for (const technique of stance.techniques) {
      scaleCombatValues(technique.effects, multiplier, seen);
    }
  }
  scaleCombatValues(beast.spawnCondition?.buffs, multiplier, seen);
  beast.phases = beast.phases?.map((nextPhase) =>
    createBeastPuppet(nextPhase, tier, playerRealm, playerRealmProgress),
  );

  return beast;
};

export const beastPuppetTypes: PuppetType[] = selectedBeasts.map(({ beast, description }) => ({
  id: `beast-${beast.name}`,
  name: beast.name,
  description,
  image: beast.image,
  baseMultiplier: 1,
  multiplierGrowth: 0.25,
  isBeast: true,
  baseRealm: beast.realm,
  baseRealmProgress: beast.realmProgress,
  createPuppet: (tier, realm, progress) => createBeastPuppet(beast, tier, realm, progress),
}));

export const isBeastPuppetUnlocked = (
  puppet: PuppetType,
  flags: Record<string, number>,
): boolean => {
  const defeatedNames = [
    puppet.name,
    `${puppet.name} Alpha`,
    `${puppet.name} Alpha+`,
    `Twisted ${puppet.name}`,
    `Twisted ${puppet.name} Alpha`,
    `Twisted ${puppet.name} Alpha+`,
  ];
  return defeatedNames.some((name) => Boolean(flags[`kill${name}`]));
};
