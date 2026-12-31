import { Technique } from '../../../../../types';
import { createPlant, fragrantBlossom, radiantBlossom } from '../../blossom';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/martyrLily.png';
import growingImage from '../../../../../assets/techniques/blossom/growingMartyrLily.png';

const plantName = 'Martyr Lily';
const rescueCondition = 'hp < maxhp * 0.3';

export const martyrLilyPlant = createPlant(
  {
    name: plantName,
    icon,
    tooltip: `When your health falls below <num>30%</num>, consume this plant to heal for <num>30%</num> max health.
      <br/><br/>At the end of each round lose a stack and gain {round.buffSelf.amount} of <name>Rot</name>. If the final stack is lost this way, deal {round.damage.amount} damage.`,
    triggeredBuffEffects: [
      {
        trigger: 'takeDamage',
        effects: [
          {
            kind: 'negate',
            condition: { kind: 'condition', condition: rescueCondition },
          },
          {
            kind: 'heal',
            condition: { kind: 'condition', condition: rescueCondition },
            amount: { value: 0.3, stat: 'maxhp' },
          },
        ],
      },
    ],
    onRoundEffects: [
      {
        kind: 'damage',
        condition: { kind: 'buff', buff: 'self', count: 1, mode: 'equal' },
        amount: { value: 6, stat: 'power' },
      },
    ],
  },
  [
    { blossom: radiantBlossom, amount: 6 },
    { blossom: fragrantBlossom, amount: 6 },
  ],
  growingImage,
);

export const plantMartyrLily: Technique = {
  name: 'Plant Martyr Lily',
  icon,
  type: 'blossom',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: martyrLilyPlant.growing,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    lifespan: createStacksUpgradeMap('lifespan', 'empowered', plantName, 2),
  },
};
