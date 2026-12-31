import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/puppetRelaySpindle.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';

export const puppetRelaySpindle: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Puppet Relay Spindle',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',

  description:
    "Red silk runs through the spindle's bronze joints. A small amber core sits beneath its toothed wheel.",
  family: 'puppetRelaySpindle',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    ignoreRange: false,
    selection: { lowest: { resource: 'Vital Reserve' } },
    condition: {
      kind: 'condition',
      condition: 'target.isCreation == 0',
    },
  },
  triggeredEffects: [
    {
      trigger: 'damageTaken',
      caster: 'owner',
      condition: {
        kind: 'condition',
        condition: 'creation_supportPuppets && event.hostile && event.healthLost > 0',
      },
      cooldown: 2,
      requireUseful: true,
      accumulate: {
        amount: {
          value: 1,
          stat: undefined,
          scaling: 'event.healthLost',
        },
        threshold: {
          value: 0.1,
          stat: undefined,
          scaling: 'basePower',
        },
      },
      effects: [
        {
          kind: 'grantResource',
          resource: 'Vital Reserve',
          amount: {
            value: 2,
            stat: undefined,
          },
          normalizePower: true,
          sharedLimit: { perSecond: 1.5, burst: 3 },
          recipientCooldown: 2,
          limit: {
            perSecond: {
              value: 1,
              stat: undefined,
            },
            burst: {
              value: 2,
              stat: undefined,
            },
          },
          resourceCost: {
            resource: 'Puppet Writs',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        },
      ],
    },
  ],
  tooltip: tr(
      "When friendly puppets lose health equal to <num>{percent}%</num> of their owner's Base Power to enemy damage, the owner spends <num>{cost}</num> <name>Puppet Writ</name> to give {grantResource.amount} <name>Vital Reserve</name> to an ally within <name>Far</name> (<num>{cooldown}s</num> cooldown).",
    { percent: 10, cost: 1, cooldown: 2 },
  ),
};
