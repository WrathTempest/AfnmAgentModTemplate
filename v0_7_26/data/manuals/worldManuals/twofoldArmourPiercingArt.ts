import { ManualItem } from '../../../types';
import { heavenPiercingRods } from '../../techniques/celestial/manual/5/heavenPiercingRods';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../techniques/celestial/2/dawningRage';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';
import { nightfall } from '../../techniques/celestial/4/nightfall';
import { rotationOfTheHeavens } from '../../techniques/celestial/4/rotationOfTheHeavens';
import { celestialRod } from '../../techniques/celestial/manual/2/celestialRod';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { moonBlast } from '../../techniques/celestial/5/moonBlast';

export const twofoldArmourPiercingArtManual: ManualItem = {
  name: 'Twofold Armour Piercing Art',
  icon: heavenPiercingRods.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: heavenPiercingRods.name,
  style: {
    name: 'Twofold Armour Piercing Art',
    stances: [
      {
        name: 'Sight the Plates',
        stance: [
          moonrise.name,
          chillingRadiance.name,
          dawningRage.name,
          moonveil.name,
          heavenPiercingRods.name,
          heavenlyBlast.name,
          nightfall.name,
        ],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Heaven-Piercing Rods', check: '<=', value: 1 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Set the First Rod',
        stance: [
          rotationOfTheHeavens.name,
          moonveil.name,
          moonrise.name,
          celestialRod.name,
          heavenlyBlast.name,
          celestialRod.name,
          sunStrike.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Drive through Iron',
        stance: [
          rotationOfTheHeavens.name,
          moonBlast.name,
          moonrise.name,
          celestialRod.name,
          sunStrike.name,
          celestialRod.name,
          heavenlyBlast.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'Armourers visiting the Heavenly Sword Sect supplied a breastplate for a trial of the Celestial Rod. The first impact raised a dent which the smith judged shallow enough for the wearer to survive. Then he took the plate off the stand. The barrier behind it had broken an instant before the rod struck, and a deep split ran down the hardwood post beneath. This refinement of the rod arts grew from the effort to deliver those two blows together at will.',
  stacks: 1,
  rarity: 'qitouched',
};
