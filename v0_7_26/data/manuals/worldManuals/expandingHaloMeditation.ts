import { ManualItem } from '../../../types';
import { celestialMagnification } from '../../techniques/celestial/manual/6/celestialMagnification';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { blazingResurgance } from '../../techniques/celestial/4/blazingResurgance';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { eternalHeavens } from '../../techniques/celestial/6/eternalHeavens';
import { shieldingSunlight } from '../../techniques/celestial/5/shieldingSunlight';
import { twistingHeavens } from '../../techniques/celestial/6/twistingHeavens';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { soothingMoonlight } from '../../techniques/celestial/5/soothingMoonlight';
import { rotationOfTheHeavens } from '../../techniques/celestial/4/rotationOfTheHeavens';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { nightimeFury } from '../../techniques/celestial/3/nightimeFury';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { sunrise } from '../../techniques/celestial/1/sunrise';
import { moonStrike } from '../../techniques/celestial/1/moonStrike';

export const expandingHaloMeditationManual: ManualItem = {
  name: 'Expanding Halo Meditation',
  icon: celestialMagnification.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: celestialMagnification.name,
  style: {
    name: 'Expanding Halo Meditation',
    stances: [
      {
        name: 'Light the Court',
        stance: [
          moonrise.name,
          blazingResurgance.name,
          heavenlyEnhancement.name,
          eternalHeavens.name,
          shieldingSunlight.name,
          twistingHeavens.name,
          moonveil.name,
          soothingMoonlight.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Trace the Inner Ring',
        stance: [
          rotationOfTheHeavens.name,
          celestialMagnification.name,
          moonveil.name,
          chillingRadiance.name,
          moonveil.name,
          heavenlyEnhancement.name,
          shieldingSunlight.name,
          nightimeFury.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Widen the Arc',
        stance: [
          rotationOfTheHeavens.name,
          celestialMagnification.name,
          heavenlyEnhancement.name,
          twistingHeavens.name,
          heavenlyBlast.name,
          sunStrike.name,
          shieldingSunlight.name,
          sunrise.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Close the Circle',
        stance: [
          rotationOfTheHeavens.name,
          celestialMagnification.name,
          sunrise.name,
          heavenlyEnhancement.name,
          shieldingSunlight.name,
          nightimeFury.name,
          moonStrike.name,
          moonveil.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "After Lu Bu Lin's ascension it became fashionable at the court of House Lin to receive a challenger with a halo of light already gathered about one's person. Younger cultivators took pains to make theirs visible from the far end of the hall. A court tutor had a more practical reason for insisting on the custom. Every measure of sunlight or moonlight held in that halo gave force to the Celestial arts performed within it. Those who mistook the display for mere ceremony generally made the mistake only once.",
  stacks: 1,
  rarity: 'qitouched',
};
