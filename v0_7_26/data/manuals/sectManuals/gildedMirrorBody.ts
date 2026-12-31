import { ManualItem } from '../../../types';
import { solarArmour } from '../../techniques/celestial/manual/1/solarArmour';
import { sunrise } from '../../techniques/celestial/1/sunrise';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { moonStrike } from '../../techniques/celestial/1/moonStrike';

export const gildedMirrorBodyManual: ManualItem = {
  name: 'Gilded Mirror Body',
  icon: solarArmour.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: solarArmour.name,
  style: {
    name: 'Gilded Mirror Body',
    stances: [
      {
        name: 'Turn the Mirror',
        stance: [sunrise.name, sunStrike.name, moonStrike.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Raise the Gilt Face',
        stance: [solarArmour.name, moonStrike.name, sunStrike.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'To match the energies of the moon, only the sun will suffice. The ever-changing rotation of day and night, sun and moon, forms the foundation of all celestial techniques, and every Celestial cultivator seeks to harness these heavenly bodies to elevate their power to new heights. The first exercise teaches you to gather sunlight against your skin and hold it there as the light turns silver. Among the sect, whispers speak constantly of a higher realm, one that the most recent ascender, Progenitor Lu Bu Lin, achieved by mastering both sun and moon simultaneously, wielding their combined might in perfect balance.',
  stacks: 1,
  rarity: 'qitouched',
};
