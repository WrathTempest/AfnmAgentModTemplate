import type { Buff, BuffEffect, ClothingItem, Realm } from '../../../types';
import { techniqueElements } from '../../../types/element';
import { realms } from '../../../types/realm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import icon from '../../../assets/item/clothing/crossedChambersRobe.png';

const schools = [...techniqueElements, 'origin'];
const setState = (key: string, eqn: string): BuffEffect => ({
  kind: 'setState',
  key,
  value: { value: 1, stat: undefined, eqn },
});
const reset = [
  setState('sigils', '0'),
  ...schools.map((school) => setState(`seen_${school}`, '0')),
];

const makeReleasedSigils = (boost: number): Buff => ({
  name: 'Released Sigils',
  icon,
  canStack: true,
  maxStacks: 3,
  stacks: 1,
  stats: {
    damageBoost: {
      value: boost,
      stat: undefined,
      scaling: 'stacks',
      cantUpgrade: true,
      upgradeKey: 'sigilDamage',
    },
    healingBoost: {
      value: boost,
      stat: undefined,
      scaling: 'stacks',
      cantUpgrade: true,
      upgradeKey: 'sigilHealing',
    },
    barrierBoost: {
      value: boost,
      stat: undefined,
      scaling: 'stacks',
      cantUpgrade: true,
      upgradeKey: 'sigilBarrier',
    },
    temphpBoost: {
      value: boost,
      stat: undefined,
      scaling: 'stacks',
      cantUpgrade: true,
      upgradeKey: 'sigilTemphp',
    },
  },
  afterTechniqueEffects: [{ kind: 'negate' }],
});

const makeCrossedChambers = (boost: number): Buff => ({
  name: 'Crossed Chambers',
  icon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  initialState: {
    sigils: '0',
    release: '0',
    ...Object.fromEntries(schools.map((school) => [`seen_${school}`, '0'])),
  },
  stateTooltip: 'Sigils: <num>{sigils}</num> / <num>3</num>',
  tooltip:
    'Using a technique from an unrecorded school records its schools and grants <num>1</num> <name>Sigil</name>, up to <num>3</num>.<br/>Using a recorded school instead consumes all Sigils to grant one stack of {buffSelf.buff} per Sigil for that technique, then clears the recorded schools.<br/>Hybrid techniques grant at most <num>1</num> Sigil. <name>Neutral</name> and <name>Origin</name> each count as a separate school.<br/>At the end of each round, clear all Sigils and recorded schools.',
  triggeredBuffEffects: [
    {
      trigger: 'technique.schools',
      effects: [
        setState(
          'release',
          schools.map((school) => `(seen_${school} * school_${school})`).join(' + ') + ' > 0',
        ),
        {
          kind: 'buffSelf',
          buff: makeReleasedSigils(boost),
          condition: { kind: 'condition', condition: 'release > 0' },
          amount: { value: 1, stat: undefined, eqn: 'sigils', cantUpgrade: true },
        },
        setState('sigils', '(release > 0) ? 0 : min(3, sigils + 1)'),
        ...schools.map((school) =>
          setState(`seen_${school}`, `(release > 0) ? 0 : max(seen_${school}, school_${school})`),
        ),
      ],
    },
  ],
  onRoundEffects: reset,
});

const makeRobe = (name: string, realm: Realm, boost: number): ClothingItem => ({
  kind: 'clothing',
  name,
  description:
    'Bands of pale silk cross the dark lining, joining small bronze plates sewn into the collar and cuffs. As you pass qi through the cloth, light follows one band and emerges from another beneath your opposite sleeve.',
  icon,
  stacks: 1,
  realm,
  rarity: 'incandescent',
  hiddenPotential: realms.indexOf(realm) * 2,
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    inscription: harmonyStatUpgrade('sigilDamage', 'Damage Boost per Sigil'),
    alchemical: harmonyStatUpgrade('sigilHealing', 'Healing Boost per Sigil'),
    resonance: harmonyStatUpgrade('sigilBarrier', 'Barrier Boost per Sigil'),
    eccentricDecree: harmonyStatUpgrade('sigilTemphp', 'Temporary Health Boost per Sigil'),
    enhancingEcho: harmonyStatUpgrade('stats_maxbarrier', 'Max Barrier'),
  },
  charisma: getClothingCharisma(realm, 1.5),
  stats: {
    defense: getClothingDefense(realm, 0.5),
    maxbarrier: Math.floor(getFlatHealth(realm, 'Early') * 0.3),
  },
  buffs: [{ buff: makeCrossedChambers(boost), buffStacks: { value: 1, stat: undefined } }],
});

export const crossedChambersRobe = makeRobe('Crossed Chambers Robe', 'coreFormation', 10);
export const crossedChambersRobeV = makeRobe('Crossed Chambers Robe (V)', 'pillarCreation', 13);
export const crossedChambersRobeVI = makeRobe('Crossed Chambers Robe (VI)', 'lifeFlourishing', 16);
export const crossedChambersRobes = [
  crossedChambersRobe,
  crossedChambersRobeV,
  crossedChambersRobeVI,
];
