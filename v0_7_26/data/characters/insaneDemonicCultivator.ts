import { Character } from '../../types';
// Art prompt: 1man, 1boy, male character, solo, only one person, young adult xianxia demonic cultivator, full body, natural adult proportions, pale skin, glowing red eyes, branching crimson markings covering the forehead and both cheeks, manic delighted grin, black hair arranged into two large rough side buns with a small central topknot, standing facing slightly right, twitchy grounded idle pose with the right fist held close to the chest and the left hand extended with crooked fingers, torn ornate cinnabar-red ritual jacket with broad ragged sleeves, dark charcoal inner garment, round brass seals and bone ornaments down the chest and belt, cropped black trousers, wrapped ankles and brown sandals
import image from '../../assets/npc/insaneDemonicCultivator.png';

import offensiveImage from '../../assets/npc/insaneDemonicCultivator-offensive.png';
import hitImage from '../../assets/npc/insaneDemonicCultivator-hit.png';

import { sunFuryTalismanII } from '../items/talisman/sunFuryTalisman';
import { consumeCorruption } from '../techniques/blood/1/consumeCorruption';
import { clottedBarrier } from '../techniques/blood/1/clottedBarrier';
import { ritualOfWounding } from '../techniques/blood/2/ritualOfWounding';
import { arterialEjection } from '../techniques/blood/1/arterialEjection';
import portraitAsset from '../../assets/npc/insaneDemonicCultivatorPortrait.png';

export const insaneDemonicCultivator: Character = {
  gender: 'male',
  name: 'Insane Demonic Cultivator',
  displayName: 'Demonic cultivator',
  allegiance: undefined,
  bio: 'A demonic cultivator who seems to have lost his mind. Attacks without warning or a care for his own safety. Only madness remains.',
  condition: '1',
  definitions: [
    {
      kind: 'enemy',
      condition: `1`,
      realm: 'meridianOpening',
      realmProgress: 'Middle',
      attackEvent: [],
      locations: [],
      encounters: [],
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            stances: [
              {
                name: 'attack',
                techniques: [clottedBarrier, ritualOfWounding, arterialEjection, consumeCorruption],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [],
            drops: [],
            talismans: [sunFuryTalismanII],
            artefacts: [],
          },
        },
      ],
    },
  ],
  portrait: portraitAsset,
  image: image,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1.094 },
  imageScale: 1,
};
