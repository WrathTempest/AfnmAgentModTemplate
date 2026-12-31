import type { BattleTreasureItem } from '../../../types/item';
import icon from '../../../assets/item/battleTreasures/bloodweftBanner.png';
import { formationVfx } from '../../vfx/techniques/formation';
import { tr } from '../../../util/translation';
import { flag } from '../../../util/flag';

export const bloodweftBanner: BattleTreasureItem = {
  kind: 'battle_treasure',
  name: 'Bloodweft Banner',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',

  description:
    "Gold threads cross the banner's crimson silk. Small bronze weights hold its lower corners straight.",
  family: 'bloodweftBanner',
  colour: '#cab582',
  vfx: [formationVfx],
  allowTriggeredTreasures: false,
  grantsFinisherQi: false,

  targetting: {
    target: 'ally',
    range: 'close',
    count: 1,
    ignoreRange: false,
    condition: {
      kind: 'condition',
      condition: 'target.isCreation == 0 && target.' + flag('Crimson Burden') + ' > 0',
    },
    named: {
      patient: {
        target: 'ally',
        range: 'close',
        count: 1,
        ignoreRange: false,
        selection: { lowest: 'healthPercent' },
        condition: {
          kind: 'condition',
          condition: 'target.isCreation == 0 && target.hp < target.maxhp',
        },
      },
    },
  },
  triggeredEffects: [
    {
      trigger: 'selfHarm',
      condition: {
        kind: 'condition',
        condition: 'isCreation == 0 && event.selfSacrifice && event.healthLost > 0',
      },
      requireUseful: true,
      effects: [
        {
          kind: 'sequence',
          asCaster: true,
          recipientCooldown: 1,
          effects: [
            {
              kind: 'heal',
              targetting: 'patient',
              amount: {
                value: 1,
                stat: undefined,
                eqn:
                  'min(event.healthLost * min(0.4, ' +
                  flag('Crimson Burden') +
                  ' * 0.05), basePower * 0.25)',
              },
            },
          ],
        },
      ],
    },
  ],
  tooltip: tr(
    "When an ally sacrifices health, another ally with <name>Crimson Burden</name> within <name>Close</name> heals a different Close ally for <num>{percent}%</num> of the sacrifice per stack, capped at <num>{lossCap}%</num> of the sacrifice and <num>{powerCap}%</num> of the healer's Base Power (<num>{cooldown}s</num> cooldown per healer).",
    { percent: 5, lossCap: 40, powerCap: 25, cooldown: 1 },
  ),
};
