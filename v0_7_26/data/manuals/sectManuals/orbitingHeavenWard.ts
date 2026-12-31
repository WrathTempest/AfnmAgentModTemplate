import { ManualItem } from '../../../types';
import { orbitingWard } from '../../techniques/celestial/manual/4/orbitingWard';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { blazingResurgance } from '../../techniques/celestial/4/blazingResurgance';
import { dawningRage } from '../../techniques/celestial/2/dawningRage';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { rotationOfTheHeavens } from '../../techniques/celestial/4/rotationOfTheHeavens';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { nightimeFury } from '../../techniques/celestial/3/nightimeFury';
import { middayRejuvenation } from '../../techniques/celestial/2/middayRejuvenation';

export const orbitingHeavenWardManual: ManualItem = {
  name: 'Orbiting Heaven Ward',
  icon: orbitingWard.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: orbitingWard.name,
  style: {
    name: 'Orbiting Heaven Ward',
    stances: [
      {
        name: 'Mark the Boundary',
        stance: [
          moonrise.name,
          blazingResurgance.name,
          orbitingWard.name,
          dawningRage.name,
          heavenlyBlast.name,
          sunStrike.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Guard at Night',
        stance: [
          rotationOfTheHeavens.name,
          chillingRadiance.name,
          heavenlyBlast.name,
          moonveil.name,
          sunStrike.name,
          nightimeFury.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Draw the Circle',
        stance: [
          rotationOfTheHeavens.name,
          heavenlyBlast.name,
          nightimeFury.name,
          sunStrike.name,
          moonveil.name,
          orbitingWard.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Relieve the Watch',
        stance: [
          rotationOfTheHeavens.name,
          sunStrike.name,
          moonveil.name,
          heavenlyBlast.name,
          nightimeFury.name,
          middayRejuvenation.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "Lu Bu Lin's ascension showcased the might of the celestial arts, inspiring countless cultivators to follow in his footsteps in hope of reaching such heights. Yet this school of thought remains young compared to ancient traditions, and comprehensive manuals have yet to emerge.\n\nThis particular text arose from a free cultivator's modest success. Upon nearing the end of his life, he gifted it to the Nine Mountain Sect in exchange for the protection of the sect's dome over his village.",
  stacks: 1,
  rarity: 'qitouched',
};
