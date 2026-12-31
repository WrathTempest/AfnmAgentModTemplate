import { Character } from '../../../types/character';
// Art prompt: 1man, solo male character, only one person, young adult xianxia demonic sect cultivator, full body, natural adult proportions, lean build, pale skin with cool undertones, long emerald-black hair secured with a carved jade hair clasp, luminous green eyes, controlled unsettling smile, elegant idle stance with hands relaxed at his sides, layered deep green and black ritual robes, angular shoulder guards, pale serpent patterns, jade medallion belt, fitted trousers, dark boots
import image from '../../../assets/npc/yanMu.png';
import yanMuPointingPose from '../../../assets/npc/yanMu-pointing.png';
import yanMuShoutingPose from '../../../assets/npc/yanMu-shouting.png';
import yanMuSternPose from '../../../assets/npc/yanMu-stern.png';
import { yanMuName } from '../characterNames';
import portraitAsset from '../../../assets/npc/yanMuPortrait.png';

export const yanMu: Character = {
  name: yanMuName,
  allegiance: 'Demonic',
  bio: 'Former elder of the Jade Serpent, cast out for the practice of demonic cultivation against the disciples of his own sect. Once a promising core disciple close to the elders, ground down by the Bloom until even his junior peers could match him in spar. He found the Tianglong in the depths of the forest, traded what he had stolen from his sect for what they would teach, and broke the conditions they set the moment he was outside the ruin. His breakthrough to Life Flourishing was paid with the wrong substrate, and the fracture in his mind widens by the week.',
  image,
  poses: {
    pointing: yanMuPointingPose,
    shouting: yanMuShoutingPose,
    stern: yanMuSternPose,
  },
  portrait: portraitAsset,
  imageScale: 0.85,
  condition: '1',
  gender: 'male',
  definitions: [
    {
      kind: 'neutral',
      condition: '0',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      encounters: [],
      locations: [],
    },
  ],
};
