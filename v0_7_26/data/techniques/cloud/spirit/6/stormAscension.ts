import { Technique } from '../../../../../types';
import {
  blizzardAspectName,
  galeAspectName,
  mistAspectName,
  monsoonAspectName,
  thunderAspectName,
} from '../../cloud';
import iconAsset from '../../../../../assets/techniques/cloud/StormAscension.png';

export const stormAscension: Technique = {
  name: 'Storm Ascension',
  icon: iconAsset,
  type: 'cloud',
  realm: 'lifeFlourishing',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Storm Ascension',
        icon: iconAsset,
        canStack: false,
        statsTooltip: `
        Damage Boost: <num>+0.25%</num> per <name>Thunder</name>
        <br/>
        Barrier Boost: <num>+0.25%</num> per <name>Gale</name>
        <br/>
        Healing Boost: <num>+0.25%</num> per <name>Mist</name>
        <br/>
        Barrier Effectiveness: <num>+0.25%</num> per <name>Monsoon</name>
        <br/>
        Cloud Boost: <num>+0.25%</num> per <name>Blizzard</name>
        <br/>`,
        stats: {
          damageBoost: {
            value: 0.25,
            stat: undefined,
            scaling: thunderAspectName,
          },
          barrierBoost: {
            value: 0.25,
            stat: undefined,
            scaling: galeAspectName,
          },
          healingBoost: {
            value: 0.25,
            stat: undefined,
            scaling: mistAspectName,
          },
          barrierMitigation: {
            value: 0.25,
            stat: undefined,
            scaling: monsoonAspectName,
          },
          cloudBoost: {
            value: 0.25,
            stat: undefined,
            scaling: blizzardAspectName,
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
