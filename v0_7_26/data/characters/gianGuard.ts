import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, long black hair, topknot, medium gray tunic, cross-collar, layered shoulder armor, pointed pauldrons, light gray diagonal sash, silver throat clasp, wide belt, round belt seal, split overskirt, fitted trousers, armored forearms, gray boots, clenched hands, feet apart, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../assets/npc/gianGuard.png';
import gianGuardBowingPose from '../../assets/npc/gianGuard-bowing.png';
import gianGuardSmilingPose from '../../assets/npc/gianGuard-smiling.png';
import gianGuardSternPose from '../../assets/npc/gianGuard-stern.png';
import gianGuardWorriedPose from '../../assets/npc/gianGuard-worried.png';

import offensiveImage from '../../assets/npc/gianGuard-offensive.png';
import hitImage from '../../assets/npc/gianGuard-hit.png';

import { skyfallBow } from '../items/artefacts/skyfallBow';
import { suppressingGale } from '../techniques/cloud/2/suppressingGale';
import { windCutter } from '../techniques/cloud/1/windCutter';
import { basicCloudTalismanIII } from '../items/talisman/cloudTalisman';
import { gatherClouds } from '../techniques/cloud/1/gatherClouds';
import { galeShroud } from '../techniques/cloud/2/galeShroud';
import { hurricaneFury } from '../techniques/cloud/3/hurricaneFury';
import { risingGale } from '../techniques/cloud/3/risingGale';
import { flashStorm } from '../techniques/cloud/3/flashStorm';
import { emboldeningShroud } from '../techniques/cloud/2/emboldeningShroud';
import portraitAsset from '../../assets/npc/gianGuardPortrait.png';

export const gianGuard: Character = {
  gender: 'male',
  name: 'gianGuard',
  displayName: 'Guard',
  allegiance: 'Noble Gian',
  bio: 'A guard working for the Great House of Gian. As cold and heartless as the house he serves, he will do anything his masters order, no matter how heinous, without even the vaguest question.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'mediumhard',
            battleLength: 'long',
            stances: [
              {
                name: 'setup',
                techniques: [gatherClouds, galeShroud, suppressingGale, gatherClouds, galeShroud],
              },
              {
                name: 'attack1',
                techniques: [hurricaneFury, risingGale, windCutter, windCutter, windCutter],
              },
              {
                name: 'attack2',
                techniques: [
                  flashStorm,
                  risingGale,
                  galeShroud,
                  suppressingGale,
                  emboldeningShroud,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack1',
              },
              {
                kind: 'single',
                stance: 'attack2',
              },
              {
                kind: 'single',
                stance: 'attack2',
              },
            ],
            rotationOverrides: [
              {
                kind: 'single',
                condition: '1',
                stance: 'setup',
              },
            ],
            drops: [],
            talismans: [basicCloudTalismanIII],
            artefacts: [skyfallBow],
          },
        },
      ],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    bowing: gianGuardBowingPose,
    smiling: gianGuardSmilingPose,
    stern: gianGuardSternPose,
    worried: gianGuardWorriedPose,
  },
  hitImage: { image: hitImage, scale: 1.2 },
  offensiveImage: { image: offensiveImage, scale: 1.2 },
  imageScale: 1.2,
};
