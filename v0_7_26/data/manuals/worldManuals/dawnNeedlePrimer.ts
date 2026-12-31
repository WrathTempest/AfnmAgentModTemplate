import { ManualItem } from '../../../types';
import { moonBeam } from '../../techniques/celestial/manual/1/moonBeam';
import { sunrise } from '../../techniques/celestial/1/sunrise';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { moonveil } from '../../techniques/celestial/1/moonveil';

export const dawnNeedlePrimerManual: ManualItem = {
  name: 'Dawn Needle Primer',
  icon: moonBeam.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: moonBeam.name,
  style: {
    name: 'Dawn Needle Primer',
    stances: [
      {
        name: 'Thread the Needle',
        stance: [sunrise.name, sunStrike.name, moonBeam.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Turn to Dawn',
        stance: [moonrise.name, moonveil.name, sunStrike.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "Among the first disciples to study the victories of Lu Bu Lin, it was widely held that the moon served to restrain an enemy until the sun could strike him down. The cultivator who composed this primer found a more direct use for moonlight. Draw it fine enough and the beam will pierce a man's guard, leaving a wound that troubles him even as the light turns. The sun need only rise to find the way already open.",
  stacks: 1,
  rarity: 'qitouched',
};
