import { TalismanItem } from '../../../types/item';
import { Realm, realms } from '../../../types/realm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/talisman/nineMountainWard.png';

const makeWard = (
  name: string,
  realm: Realm,
  capacity: number,
  mitigation: number,
  resistance: number,
  restoration: number,
  upgradedFrom?: TalismanItem,
): TalismanItem => ({
  kind: 'talisman',
  name,
  description:
    'Nine overlapping jade plates hang from a braided blue cord. Fine channels join the plates through silver hinges, carrying qi around the gaps as you turn the talisman in your hand. The sect seal is cut into the back of the central plate.',
  icon,
  realm,
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  upgradedFrom,
  minimumPotential: upgradedFrom ? realms.indexOf(realm) + 1 : undefined,
  buffs: [
    {
      buff: {
        name,
        icon,
        canStack: false,
        stacks: 1,
        stats: {
          maxbarrier: { value: capacity, stat: 'maxbarrier', upgradeKey: 'capacity' },
          barrierMitigation: {
            value: mitigation,
            stat: undefined,
            upgradeKey: 'barrierMitigation',
          },
        },
        tooltip:
          'If you had barrier at the start of a hit, reduce damage to your health by {damageInterceptor.percent}. After reducing damage, this effect cannot trigger again for <num>3</num> techniques. Once per round when your barrier breaks, gain {barrier.amount} barrier.',
        stateTooltip: 'Damage reduction cooldown: <num>{cooldown}</num> techniques',
        initialState: { cooldown: '0', restoredThisRound: '0' },
        beforeTechniqueEffects: [
          {
            kind: 'setState',
            key: 'cooldown',
            mode: 'add',
            condition: { kind: 'condition', condition: 'cooldown > 0' },
            value: { value: -1, stat: undefined },
          },
        ],
        damageInterceptorEffects: [
          {
            phase: 'postBarrier',
            trigger: {
              kind: 'condition',
              condition: 'barrierAtHitStart > 0 && cooldown == 0',
            },
            damageModifier: {
              kind: 'reduce',
              percent: resistance,
              percentScaling: { value: 1, stat: undefined, upgradeKey: 'resistance' },
            },
            effects: [
              {
                kind: 'setState',
                key: 'cooldown',
                mode: 'set',
                value: { value: 3, stat: undefined, cantUpgrade: true },
              },
            ],
          },
        ],
        onRoundStartEffects: [
          {
            kind: 'setState',
            key: 'restoredThisRound',
            mode: 'set',
            value: { value: 0, stat: undefined },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'barrierBroken',
            effects: [
              {
                kind: 'barrier',
                condition: { kind: 'condition', condition: 'restoredThisRound == 0' },
                amount: {
                  value: restoration,
                  stat: 'maxbarrier',
                  upgradeKey: 'barrierRestoration',
                },
              },
              {
                kind: 'setState',
                key: 'restoredThisRound',
                mode: 'set',
                condition: { kind: 'condition', condition: 'restoredThisRound == 0' },
                value: { value: 1, stat: undefined },
              },
            ],
          },
        ],
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('capacity', 'Max Barrier'),
    alchemical: harmonyStatUpgrade(
      'barrierRestoration',
      'Barrier restored when your barrier breaks',
      {
        tooltip: 'Increase the barrier restored when your barrier breaks by <num>{change}%</num>',
      },
    ),
    resonance: harmonyStatUpgrade('barrierMitigation', 'Barrier Effectiveness'),
    inscription: harmonyStatUpgrade('resistance', 'Health damage reduction when hit with barrier', {
      threshold: 13,
      tooltip:
        'Increase health damage reduction for hits that start with barrier by <num>{change}%</num>',
    }),
  },
});

export const nineMountainWard = makeWard(
  'Nine Mountain Ward (IV)',
  'coreFormation',
  0.2,
  10,
  50,
  0.2,
);
export const nineMountainWardII = makeWard(
  'Nine Mountain Ward (V)',
  'pillarCreation',
  0.3,
  13,
  50,
  0.2,
  nineMountainWard,
);
export const nineMountainWardIII = makeWard(
  'Nine Mountain Ward (VI)',
  'lifeFlourishing',
  0.4,
  16,
  50,
  0.2,
  nineMountainWardII,
);
export const nineMountainWards = [nineMountainWard, nineMountainWardII, nineMountainWardIII];
