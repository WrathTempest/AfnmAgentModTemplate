import { TalismanItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import { flag } from '../../../util/flag';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/HeliolunarEclipseheart.png';

const eclipseCondition = `${flag(sunlight.name)} > 0 && ${flag(moonlight.name)} > 0`;

const makeEclipseheartBuff = (name: string, lightStacks: number, healValue: number): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `At the end of the round:
        <br />
        If you have no <name>Moonlight</name> lose <num>15%</num> of your health as <name>True Damage</name> and gain {round.[2].amount} of <name>Moonlight</name>.
        <br />
        If you have no <name>Sunlight</name> lose <num>15%</num> of your health as <name>True Damage</name> and gain {round.[3].amount} of <name>Sunlight</name>.
        <br />
        After each technique, if you have both <name>Sunlight</name> and <name>Moonlight</name>, heal for {afterTechnique.[0].amount} health.`,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      condition: {
        kind: 'condition',
        condition: `${moonlight.name} == 0`,
      },
      amount: {
        value: 0.15,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'damageSelf',
      condition: {
        kind: 'condition',
        condition: `${sunlight.name} == 0`,
      },
      amount: {
        value: 0.15,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      condition: {
        kind: 'condition',
        condition: `${moonlight.name} == 0`,
      },
      amount: {
        value: lightStacks,
        stat: undefined,
        upgradeKey: 'lightStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      condition: {
        kind: 'condition',
        condition: `${sunlight.name} == 0`,
      },
      amount: {
        value: lightStacks,
        stat: undefined,
        upgradeKey: 'lightStacks',
      },
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'heal',
      condition: { kind: 'condition', condition: eclipseCondition },
      amount: {
        value: healValue,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
  ],
  onRoundStartEffects: [],
  stacks: 1,
});

const eclipseheartDescription =
  "The Heliolunar Heartstone, crafted in the memory of Emperor Lu Bu Lin's century-long journey beyond the clouds, pulses with the raw power of sun and stars. Those who master the Heartstone may glimpse fragments of a cosmic wisdom, but beware, the same celestial knowledge that elevated the Emperor to unparalleled power also left him forever changed, his gaze fixed on some unknowable point beyond the firmament.";

export const heliolunarEclipseheart: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeEclipseheartBuff('Heliolunar Eclipseheart', 1, 0.2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Heliolunar Eclipseheart',
  description: eclipseheartDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const heliolunarEclipseheartPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeEclipseheartBuff('Heliolunar Eclipseheart+', 2, 0.3),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Heliolunar Eclipseheart+',
  description: eclipseheartDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const heliolunarEclipseheartS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeEclipseheartBuff('Heliolunar Eclipseheart S', 3, 0.4),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Heliolunar Eclipseheart S',
  description: eclipseheartDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('heal', 'Healing', {
        tooltip:
          'Increase <name>Healing</name> gained after each technique by <num>{change}%</num>',
      }),
    resonance: harmonyStatStep('lightStacks', 'Sunlight', 6, {
        step: 1,
        tooltip:
          'Increase <name>Sunlight</name> and <name>Moonlight</name> restored by <num>{change}</num>',
      }),
  },
};
