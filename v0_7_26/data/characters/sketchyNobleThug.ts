import { Character } from '../../types/character';

// Art prompt: 1man, male character, solo, only one person, adult faceless xianxia operative, full body, natural adult proportions, black navy and steel-grey palette, smooth blank white lower mask beneath a deep dark hood with no visible eyes, standing facing forward, alert idle pose with both gloved hands hanging open, fitted dark-blue martial tunic, layered angular black shoulder armor, silver throat plate, crossed chest straps, wide belt with a circular metal seal, loose dark trousers, armored forearms and black boots, short pointed cape panels, no weapon, no aura, no halo, no floating ornaments, no spell effects
import image from '../../assets/npc/faceless2.png';
import faceless2SternPose from '../../assets/npc/faceless2-stern.png';
import portrait from '../../assets/npc/faceless2Portrait.png';

import offensiveImage from '../../assets/npc/faceless2-offensive.png';
import hitImage from '../../assets/npc/faceless2-hit.png';

import { controlledTempest } from '../techniques/cloud/2/controlledTempest';
import { flashStorm } from '../techniques/cloud/3/flashStorm';
import { cloudTalismanII } from '../items/talisman/cloudTalisman';
import { yichanCenser } from '../items/artefacts/yichanCenser';
import { thunderClap } from '../techniques/cloud/1/thunderClap';
import { gatherClouds } from '../techniques/cloud/1/gatherClouds';
import { megavolt } from '../techniques/cloud/3/megavolt';
import { cracklingShield } from '../techniques/cloud/2/cracklingShield';
import { ballLightning } from '../techniques/cloud/2/ballLightning';

export const sketchyNobleThug: Character = {
  gender: 'neutral',
  name: 'Sketchy Noble Thug',
  displayName: 'Sketchy Thug',
  allegiance: undefined,
  bio: 'A sketchy cultivator practicing cloud techniques. Theyre hiding most discernable features, and cant be identified.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Middle',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'medium',
            battleLength: 'long',
            stances: [
              {
                name: 'attack1',
                techniques: [flashStorm, thunderClap, controlledTempest, gatherClouds, megavolt],
              },
              {
                name: 'attack2',
                techniques: [flashStorm, cracklingShield, ballLightning, gatherClouds, megavolt],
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
            ],
            rotationOverrides: [],
            drops: [],
            talismans: [cloudTalismanII],
            artefacts: [yichanCenser],
          },
        },
      ],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portrait,
  image: image,
  poses: {
    stern: faceless2SternPose,
  },
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
  imageScale: 1,
};
