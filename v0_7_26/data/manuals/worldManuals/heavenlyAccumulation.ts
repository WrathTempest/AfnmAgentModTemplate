import { ManualItem } from '../../../types';
import { celestialReservoir } from '../../techniques/celestial/manual/4/celestialReservoir';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { blazingResurgance } from '../../techniques/celestial/4/blazingResurgance';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { deepenShadows } from '../../techniques/celestial/1/deepenShadows';
import { dawnFlash } from '../../techniques/celestial/3/dawnFlash';
import { celestialAlignment } from '../../techniques/celestial/4/celestialAlignment';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { eclipticBlast } from '../../techniques/celestial/2/eclipticBlast';

export const heavenlyAccumulationManual: ManualItem = {
  name: 'Heavenly Accumulation',
  icon: celestialReservoir.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: celestialReservoir.name,
  style: {
    name: 'Heavenly Accumulation',
    stances: [
      {
        name: 'Set the Screen',
        stance: [
          guardianStar.name,
          moonrise.name,
          blazingResurgance.name,
          heavenlyEnhancement.name,
          deepenShadows.name,
          dawnFlash.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Gather the Light',
        stance: [
          guardianStar.name,
          celestialReservoir.name,
          heavenlyEnhancement.name,
          deepenShadows.name,
          celestialAlignment.name,
          intensifyLight.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Deepen the Shadow',
        stance: [
          guardianStar.name,
          heavenlyEnhancement.name,
          twilightFlare.name,
          deepenShadows.name,
          intensifyLight.name,
          dawnFlash.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Cast the Image',
        stance: [
          guardianStar.name,
          heavenlyEnhancement.name,
          intensifyLight.name,
          deepenShadows.name,
          eclipticBlast.name,
          eclipticBlast.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'At the Heavenly Sword Sect it was once a mark of distinction for a novice to turn from sun to moon faster than his tutor could count. One teacher put an end to the custom in his own yard by entering a pupil who had scarcely mastered the change at all. She held the same light through several forms. When at last she gathered it, the other pupils had to shade their eyes. This volume preserves the exercises her teacher drew from those intervening movements.',
  stacks: 1,
  rarity: 'qitouched',
};
