import type { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/none/shedShadow.png';
import { shadowSickness } from '../../../../mine/shadowSickness';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { blackCovenantVfx } from '../../../../vfx/signatures/woundShadow';
import { blackCovenantSprite } from '../../../../vfx/sprites/woundShadow';

const healthPercentPerSickness = 10;

export const blackCovenantBuff: Buff = {
  name: 'Black Covenant',
  icon,
  canStack: true,
  maxStacks: 5,
  stacks: 1,
  stats: undefined,
  vfxState: {
    layers: [
      {
        sprite: blackCovenantSprite,
        layer: 'front',
        x: 0,
        y: 0,
        width: 110,
        height: 130,
        alpha: 0.65,
        frame: 4,
        loop: false,
      },
    ],
  },
  tooltip: `When <name>Normal Damage</name> would reduce your health, prevent that health loss and lose a stack. Gain <num>1</num> <name>Shadow Sickness</name> per <num>${healthPercentPerSickness}%</num> of your base maximum health prevented, rounded up.`,
  damageInterceptorEffects: [
    {
      phase: 'preHealth',
      damageTypes: ['normal'],
      damageModifier: { kind: 'reduce', percent: 100 },
      effects: [
        {
          kind: 'buffSelf',
          buff: shadowSickness,
          amount: {
            value: 1,
            stat: undefined,
            eqn: `ceil(absorbed / (base_maxhp * ${healthPercentPerSickness / 100}))`,
          },
        },
        { kind: 'add', amount: { value: -1, stat: undefined } },
      ],
    },
  ],
};

export const blackCovenant: Technique = {
  // Keep the saved technique identity so existing unlocks and stances survive.
  name: 'Shed Shadow',
  displayName: 'Black Covenant',
  icon,
  vfx: [blackCovenantVfx],
  type: 'none',
  noneType: 'Shadow',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: blackCovenantBuff,
      vfx: [blackCovenantVfx],
      amount: { value: 3, stat: undefined, upgradeKey: 'charges' },
    },
  ],
  upgradeMasteries: {
    charges: createUpgradeMapSimple(
      'charges',
      'incandescent',
      'Gain <num>{change}</num> additional <name>Black Covenant</name> stacks.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 1,
        transcendent: 2,
      },
    ),
  },
};
