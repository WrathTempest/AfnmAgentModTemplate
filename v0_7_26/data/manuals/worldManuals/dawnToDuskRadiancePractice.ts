import { ManualItem } from '../../../types';
import { unbrokenRadiance } from '../../techniques/celestial/manual/6/unbrokenRadiance';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { shieldingSunlight } from '../../techniques/celestial/5/shieldingSunlight';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';
import { blazingResurgance } from '../../techniques/celestial/4/blazingResurgance';
import { twistingHeavens } from '../../techniques/celestial/6/twistingHeavens';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { lunarChill } from '../../techniques/celestial/3/lunarChill';
import { moonBlast } from '../../techniques/celestial/5/moonBlast';
import { soothingMoonlight } from '../../techniques/celestial/5/soothingMoonlight';
import { lunarRebuke } from '../../techniques/celestial/2/lunarRebuke';
import { nightfall } from '../../techniques/celestial/4/nightfall';
import { dayspring } from '../../techniques/celestial/3/dayspring';
import { lunarShift } from '../../techniques/celestial/4/lunarShift';
import { harmonicAttunement } from '../../techniques/celestial/5/harmonicAttunement';
import { sunBlast } from '../../techniques/celestial/5/sunBlast';
import { dawningRage } from '../../techniques/celestial/2/dawningRage';
import { solarFlare } from '../../techniques/celestial/4/solarFlare';
import { eclipticAnnihilation } from '../../techniques/celestial/3/eclipticAnnihilation';

export const dawnToDuskRadiancePracticeManual: ManualItem = {
  name: 'Dawn to Dusk Radiance Practice',
  icon: unbrokenRadiance.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: unbrokenRadiance.name,
  style: {
    name: 'Dawn to Dusk Radiance Practice',
    stances: [
      {
        name: 'Take the Watch',
        stance: [
          moonrise.name,
          moonveil.name,
          shieldingSunlight.name,
          heavenlyBlast.name,
          unbrokenRadiance.name,
          blazingResurgance.name,
          twistingHeavens.name,
          heavenlyEnhancement.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Hold the Light',
        stance: [
          guardianStar.name,
          heavenlyEnhancement.name,
          twilightFlare.name,
          chillingRadiance.name,
          lunarChill.name,
          moonBlast.name,
          soothingMoonlight.name,
          heavenlyBlast.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Keep the Night',
        stance: [
          heavenlyBlast.name,
          shieldingSunlight.name,
          moonveil.name,
          heavenlyEnhancement.name,
          unbrokenRadiance.name,
          twistingHeavens.name,
          lunarRebuke.name,
          nightfall.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
      {
        name: 'Salute the Dawn',
        stance: [
          dayspring.name,
          lunarShift.name,
          twilightFlare.name,
          harmonicAttunement.name,
          sunBlast.name,
          dawningRage.name,
          solarFlare.name,
          eclipticAnnihilation.name,
        ],
        stanceRule: { kind: 'rotation', position: 3 },
      },
    ],
  },
  description:
    "Most Celestial tutors teach the passage from day into night early in a disciple's training. The author of this manual postponed that lesson for a full year. His first pupil had to sustain sunlight through every form she knew, even when paired against a senior who could turn the heavens at will. By the end of that year she could drive a senior from the yard before he had seen her change the light even once. Her teacher gives the lunar discipline the same space in his manual and demands the same patience of its students.",
  stacks: 1,
  rarity: 'qitouched',
};
