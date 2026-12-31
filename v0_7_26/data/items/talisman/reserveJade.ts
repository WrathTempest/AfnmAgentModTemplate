import type { Buff, BuffEffect, Realm, TalismanItem } from '../../../types';
import { realms } from '../../../types/realm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/talisman/reserveJade.png';

const setState = (key: string, eqn: string): BuffEffect => ({
  kind: 'setState',
  key,
  value: { value: 1, stat: undefined, eqn, cantUpgrade: true },
});
const releasing = { kind: 'condition', condition: 'release > 0' } satisfies NonNullable<
  BuffEffect['condition']
>;

const makeReserve = (rate: number): Buff => ({
  name: 'Reserve Jade',
  icon,
  stacks: 1,
  canStack: false,
  stats: undefined,
  initialState: { reserve: '0', gained: '0', release: '0', used: '0', restoring: '0' },
  stateTooltip:
    'Stored healing: <num>{reserve}</num><br/>Used this round: <num>{used}</num> / <num>1</num>',
  tooltip:
    'Store {triggered.[0].[0].value.percent} of excess healing, up to {triggered.[0].[1].value.max.percent} of <name>Max Health</name>.<br/>Once per round, when you lose health and remain above <num>0</num>, spend stored healing to restore the health lost.',
  triggeredBuffEffects: [
    {
      trigger: 'healthHealed',
      effects: [
        {
          kind: 'setState',
          key: 'gained',
          value: {
            value: rate,
            stat: undefined,
            eqn: 'max(0, rawHeal - healAmount)',
            upgradeKey: 'storageRate',
          },
          condition: { kind: 'condition', condition: 'restoring == 0' },
        },
        {
          kind: 'setState',
          key: 'reserve',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'reserve + gained',
            cantUpgrade: true,
            max: { value: 0.9, stat: 'maxhp', upgradeKey: 'capacity' },
          },
          condition: { kind: 'condition', condition: 'restoring == 0' },
        },
      ],
    },
    {
      trigger: 'takeDamage',
      effects: [
        setState(
          'release',
          '(used == 0 && hp > 0 && reserve > 0) ? max(0, min(reserve, original_hp - hp, maxhp - hp)) : 0',
        ),
        { ...setState('used', '1'), condition: releasing },
        { ...setState('restoring', '1'), condition: releasing },
        { ...setState('reserve', 'reserve - release'), condition: releasing },
        {
          kind: 'heal',
          amount: { value: 1, stat: undefined, eqn: 'release', cantUpgrade: true },
          affectedByHealingBoost: false,
          condition: { kind: 'condition', condition: 'release > 0 && hp > 0' },
        },
        setState('restoring', '0'),
        setState('release', '0'),
      ],
    },
  ],
  onRoundStartEffects: [setState('used', '0')],
});

const makeJade = (name: string, realm: Realm, rate: number): TalismanItem => ({
  kind: 'talisman',
  name,
  realm,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  description:
    'A hollow piece of pale green jade rests inside three bronze ribs. You can see a shallow pool of golden light through its polished face, rising as warmth passes from your palm into the stone.',
  hiddenPotential: realms.indexOf(realm) * 2,
  buffs: [{ buff: makeReserve(rate), buffStacks: { value: 1, stat: undefined } }],
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('storageRate', 'Excess Healing Stored'),
    inscription: harmonyStatUpgrade('capacity', 'Healing Reserve Capacity'),
  },
});

export const reserveJade = makeJade('Reserve Jade', 'coreFormation', 0.3);
export const reserveJadeV = makeJade('Reserve Jade (V)', 'pillarCreation', 0.33);
export const reserveJadeVI = makeJade('Reserve Jade (VI)', 'lifeFlourishing', 0.36);
export const reserveJades = [reserveJade, reserveJadeV, reserveJadeVI];
