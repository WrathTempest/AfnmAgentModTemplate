import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/shatterdrift.png';
import icon from '../../../assets/locations/icon/shatterdrift.png';
import { resonantShujing } from '../../monsters/lifeFlourishing/resonantShujing';
import { apexTianshan } from '../../monsters/lifeFlourishing/apexTianshan';
import { theMechanism } from './theMechanism';
import { stonewake } from './stonewake';
import { theMechanismFound } from '../../encounters/encounterFlags';
import { alpha } from '../../../util/alphaBuff';
import { shatterdriftName } from '../locationNames';

export const shatterdrift: GameLocation = {
  name: shatterdriftName,
  battleArena: 'driftingStone',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  description:
    'Four distinct clusters of ruins cover this island, each built in a different style: tall stone walls with carved sockets and perches at graduated heights, stone pillars spaced at regular intervals with iron brackets still in place, angular crystalline panels seated in stone fittings, and stacked basalt walls with iron set into the mortar. Every doorway stands two heads taller than a person, and every stairway has treads cut for a stride half again as long. Between the districts, weapons are driven into the stone throughout, and barricades of cut stone face outward from each district toward the others.',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'YanshiYun',
  ambience: 'Wind',
  position: { x: 3884, y: -3788 },
  size: 'small',
  unlocks: [
    {
      location: stonewake,
      exploration: 3,
      distance: 4,
      event: [
        {
          kind: 'text',
          text: 'The far edge of the island breaks off in a long shelf of stone that overhangs empty air. Across the gap, larger than this island by half, another mass drifts in a slow arc. The qi density over it is visible as a slight distortion, a thrum you can feel pulling at the surrounding air.',
        },
        {
          kind: 'unlockLocation',
          location: stonewake.name,
        },
      ],
    
      waypoints: [{ x: 4076, y: -3537 }],
},
    {
      location: theMechanism,
      distance: 1,
      condition: `${theMechanismFound} == 1`,
    },
  ],
  enemies: [
    {
      enemy: resonantShujing,
      intro: [
        {
          kind: 'text',
          text: 'A crystalline beast pulls itself upright from inside a collapsed frame of crystal panels, its lattice body clicking as the intact panels around it begin to vibrate in sympathy.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: apexTianshan,
      intro: [
        {
          kind: 'text',
          text: 'Something large shifts behind the row of stacked basalt blocks on your left. A great beast rises from the shadow between them, stones falling from its shoulders, its height clearing the tops of the walls on either side.',
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: `${theMechanismFound} != 1`,
      event: [
        {
          kind: 'text',
          text: 'A crystalline beast rounds a corner ahead and you press it back to the end of a passage, where it stops. Behind it, a section of wall sits fractionally proud of the stone on either side, lighter in colour, the fill not cut to the same precision as everything else on this island. Cornered against it, the beast turns. Its crystal panels begin to vibrate at a frequency you feel through the stone under your feet.',
        },
        {
          kind: 'combat',
          enemies: [alpha(resonantShujing)],
          victory: [
            {
              kind: 'text',
              text: 'On the last blow the beast staggers back and hits the wall hard. The patched section holds for a moment, then the fill cracks apart and collapses inward.',
            },
            {
              kind: 'text',
              text: 'You step through into a low chamber. Three walls are dark stone, the same construction as everything above. The fourth wall is different. Pale, smooth, its surface covered in dense geometric lines that run from the floor to the ceiling without a break. A small opening sits at the base of the wall, leading down into the darkness below.',
            },
            {
              kind: 'unlockLocation',
              location: theMechanism.name,
            },
            {
              kind: 'flag',
              flag: theMechanismFound,
              value: '1',
              global: true,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The beast drives you back and you withdraw.',
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
  mapEvents: [],
};
