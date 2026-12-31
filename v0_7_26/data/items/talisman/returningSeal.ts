import type { Buff, BuffEffect, Realm, TalismanItem } from '../../../types';
import { techniqueElements } from '../../../types/element';
import { realms } from '../../../types/realm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/talisman/returningSeal.png';

const schools = [...techniqueElements, 'origin'];
const setState = (key: string, eqn: string): BuffEffect => ({
  kind: 'setState',
  key,
  value: { value: 1, stat: undefined, eqn, cantUpgrade: true },
});
const reset: BuffEffect[] = [
  setState('opened', '0'),
  setState('closed', '0'),
  ...schools.map((school) => setState(`opening_${school}`, '0')),
];

const makePassage = (boost: number): Buff => ({
  name: 'Open Passage',
  icon,
  stacks: 1,
  canStack: false,
  stats: {
    damageBoost: { value: boost, stat: undefined, cantUpgrade: true, upgradeKey: 'damage' },
    healingBoost: { value: boost, stat: undefined, cantUpgrade: true, upgradeKey: 'healing' },
    barrierBoost: { value: boost, stat: undefined, cantUpgrade: true, upgradeKey: 'barrier' },
    temphpBoost: {
      value: boost,
      stat: undefined,
      cantUpgrade: true,
      upgradeKey: 'temporaryHealth',
    },
  },
  afterTechniqueEffects: [{ kind: 'negate' }],
  onRoundEffects: [{ kind: 'negate' }],
});

const makeSealBuff = (boost: number): Buff => ({
  name: 'Returning Seal',
  icon,
  stacks: 1,
  canStack: false,
  stats: undefined,
  initialState: {
    opened: '0',
    closed: '0',
    ...Object.fromEntries(schools.map((school) => [`opening_${school}`, '0'])),
  },
  tooltip:
    'Your first technique each round records its schools. When you use a technique from other schools, gain {buffSelf.buff} for that technique. When you return to a recorded school, end this effect for the round.<br/><name>Neutral</name> and <name>Origin</name> each count as a separate school.',
  triggeredBuffEffects: [
    {
      trigger: 'technique.schools',
      effects: [
        setState(
          'closed',
          `closed || (opened && (${schools.map((school) => `opening_${school} * school_${school}`).join(' + ')} > 0))`,
        ),
        {
          kind: 'buffSelf',
          buff: makePassage(boost),
          amount: { value: 1, stat: undefined, cantUpgrade: true },
          condition: { kind: 'condition', condition: 'opened > 0 && closed == 0' },
        },
        ...schools.map((school) =>
          setState(`opening_${school}`, `(opened == 0) ? school_${school} : opening_${school}`),
        ),
        setState('opened', '1'),
      ],
    },
  ],
  onRoundStartEffects: reset,
});

const makeSeal = (name: string, realm: Realm, boost: number): TalismanItem => ({
  kind: 'talisman',
  name,
  realm,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  description:
    'Three curved bronze plates surround an ivory jade disc. When you pass qi into the small node above it, pale light follows the channel around the rim and returns beneath your thumb.',
  hiddenPotential: realms.indexOf(realm) * 2,
  buffs: [{ buff: makeSealBuff(boost), buffStacks: { value: 1, stat: undefined } }],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Open Passage Damage Boost'),
    alchemical: harmonyStatUpgrade('healing', 'Open Passage Healing Boost'),
    inscription: harmonyStatUpgrade('barrier', 'Open Passage Barrier Boost'),
    resonance: harmonyStatUpgrade('temporaryHealth', 'Open Passage Temporary Health Boost'),
  },
});

export const returningSeal = makeSeal('Returning Seal', 'coreFormation', 20);
export const returningSealV = makeSeal('Returning Seal (V)', 'pillarCreation', 23);
export const returningSealVI = makeSeal('Returning Seal (VI)', 'lifeFlourishing', 26);
export const returningSeals = [returningSeal, returningSealV, returningSealVI];
