import { ManualItem } from '../../../types';
import { harmonicPulse } from '../../techniques/celestial/manual/5/harmonicPulse';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { blazingResurgance } from '../../techniques/celestial/4/blazingResurgance';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { soothingMoonlight } from '../../techniques/celestial/5/soothingMoonlight';
import { shieldingSunlight } from '../../techniques/celestial/5/shieldingSunlight';
import { deepenShadows } from '../../techniques/celestial/1/deepenShadows';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { harmonicAnnihilation } from '../../techniques/celestial/5/harmonicAnnihilation';
import { harmonicAttunement } from '../../techniques/celestial/5/harmonicAttunement';

export const twinLampResonanceManual: ManualItem = {
  name: 'Twin Lamp Resonance',
  icon: harmonicPulse.icon,
  realm: 'pillarCreation',
  kind: 'manual',
  highlightTechnique: harmonicPulse.name,
  style: {
    name: 'Twin Lamp Resonance',
    stances: [
      {
        name: 'Set the Lamps',
        stance: [
          moonrise.name,
          blazingResurgance.name,
          heavenlyEnhancement.name,
          soothingMoonlight.name,
          shieldingSunlight.name,
          deepenShadows.name,
          harmonicPulse.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Trim the Wicks',
        stance: [
          guardianStar.name,
          twilightFlare.name,
          heavenlyEnhancement.name,
          intensifyLight.name,
          deepenShadows.name,
          shieldingSunlight.name,
          soothingMoonlight.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Match the Flames',
        stance: [
          guardianStar.name,
          heavenlyEnhancement.name,
          intensifyLight.name,
          soothingMoonlight.name,
          shieldingSunlight.name,
          deepenShadows.name,
          harmonicAnnihilation.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Strike the Beat',
        stance: [
          guardianStar.name,
          heavenlyEnhancement.name,
          soothingMoonlight.name,
          shieldingSunlight.name,
          harmonicAttunement.name,
          twilightFlare.name,
          harmonicAnnihilation.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Close the Vigil',
        stance: [
          guardianStar.name,
          heavenlyEnhancement.name,
          deepenShadows.name,
          shieldingSunlight.name,
          soothingMoonlight.name,
          intensifyLight.name,
          harmonicAnnihilation.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'Whether Lu Bu Lin truly held sun and moon in perfect balance remains a matter of some dispute. Two instructors of the Heavenly Sword Sect agreed to put the question to their pupils. One taught them to sustain sunlight, the other to deepen moonlight, and both attended the evening practice to see what became of their lessons. The disciples whose two lights were most evenly matched struck with such force that the instructors agreed on a joint manual, though they never did settle their original dispute.',
  stacks: 1,
  rarity: 'qitouched',
};
