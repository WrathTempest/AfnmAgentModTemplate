import { Character } from '../../types';
// Art prompt: 1spirit, solo nonhuman character, only one subject, xianxia sentient flame spirit, asymmetrical upright teardrop silhouette made from translucent celadon-green fire, darker emerald outer flames, warm orange core burning inside a circular jade seal, two small hornlike flame tips, faint drifting sparks, watchful idle hover, no body, no clothing, no background effects beyond a restrained glow
import imageAsset from '../../assets/npc/CeladonFlame.png';
import celadonFlameShoutingPose from '../../assets/npc/CeladonFlame-shouting.png';
import portraitAsset from '../../assets/npc/CeladonFlamePortrait.png';
import { tr } from '../../util/translation';

export const celadonFlameCharacter: Character = {
  name: 'celadonFlameCharacter',
  displayName: tr('Celadon Flame', undefined, 'character'),
  allegiance: undefined,
  condition: '0',
  gender: 'neutral',
  definitions: [
    {
      realm: 'soulAscension',
      realmProgress: 'Late',
      kind: 'neutral',
      condition: '1',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: imageAsset,
  poses: {
    shouting: celadonFlameShoutingPose,
  },
};
