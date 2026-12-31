import { ManualItem } from '../../../types';
import { heavenlyRejection } from '../../techniques/celestial/manual/3/heavenlyRejection';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { sunrise } from '../../techniques/celestial/1/sunrise';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { lunarChill } from '../../techniques/celestial/3/lunarChill';
import { nightimeFury } from '../../techniques/celestial/3/nightimeFury';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';

export const heavenSealingFormsManual: ManualItem = {
  name: 'Heaven Sealing Forms',
  icon: heavenlyRejection.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: heavenlyRejection.name,
  style: {
    name: 'Heaven Sealing Forms',
    stances: [
      {
        name: 'Lower the Sky',
        stance: [
          heavenlyRejection.name,
          moonrise.name,
          moonveil.name,
          sunStrike.name,
          sunrise.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Bar the East',
        stance: [
          sunStrike.name,
          moonveil.name,
          sunStrike.name,
          chillingRadiance.name,
          moonrise.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Bar the West',
        stance: [
          lunarChill.name,
          sunStrike.name,
          nightimeFury.name,
          heavenlyBlast.name,
          sunrise.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "Harnessing the powers of the heavens brings forth projections of solar and lunar energies that appear almost illusory yet remain lethally real. This manual teaches the art of amplifying these celestial manifestations, intensifying their radiance until an enemy's blows grow feeble beneath the sun and their defences thin beneath the moon. By continuously feeding qi into the heavenly projections, cultivators can unleash annihilation that eclipses anything their enemies have ever witnessed.",
  stacks: 1,
  rarity: 'qitouched',
};
