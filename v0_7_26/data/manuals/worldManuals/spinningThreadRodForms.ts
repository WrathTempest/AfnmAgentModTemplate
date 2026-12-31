import { ManualItem } from '../../../types';
import { celestialRod } from '../../techniques/celestial/manual/2/celestialRod';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { sunrise } from '../../techniques/celestial/1/sunrise';

export const spinningThreadRodFormsManual: ManualItem = {
  name: 'Spinning Thread Rod Forms',
  icon: celestialRod.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: celestialRod.name,
  style: {
    name: 'Spinning Thread Rod Forms',
    stances: [
      {
        name: 'Wind the Spindle',
        stance: [moonrise.name, moonveil.name, sunStrike.name, celestialRod.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Draw the Thread',
        stance: [sunStrike.name, celestialRod.name, sunStrike.name, sunrise.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "A visiting Weapon cultivator mistook the rod above a Heavenly Sword disciple's shoulder for a dancing weapon. He watched a whole exchange expecting it to strike at its master's gesture. Only when the disciple had turned from moon to sun and back several times did the rod fall of its own accord. This manual teaches that patient form of Celestial combat. Whilst the cultivator fights, each turn of the heavens winds another measure of light about the rod. A skilled disciple can have several hanging over his shoulder before the first one falls.",
  stacks: 1,
  rarity: 'qitouched',
};
