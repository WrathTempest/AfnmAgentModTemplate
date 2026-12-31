import { Character } from '../../types';

// Art prompt: 1man, solo male character, only one person, elderly xianxia master artificer, full body, natural adult proportions, slender upright build, light tan lined skin, long white beard and long white hair tied back with a bronze hair clasp shaped like a gear, keen blue eyes, gentle exacting expression, open idle pose with both hands lowered, layered teal, ivory, and muted gold craftsman robes, geometric shoulder plates, tool cases and measuring cords at the belt, split coat, cloth shoes
import image from '../../assets/npc/TheMaker.png';
import theMakerAngryPose from '../../assets/npc/TheMaker-angry.png';
import theMakerShoutingPose from '../../assets/npc/TheMaker-shouting.png';
import theMakerWearyPose from '../../assets/npc/TheMaker-weary.png';
import portraitAsset from '../../assets/npc/TheMakerPortrait.png';

// The First Elder's creator: an eighth realm cultivator who populated his inner
// universe with ratascar-formed true life, then shattered attempting the ninth.
// He appears only inside his own soul shard, in the threshold visions of the
// Maker shard delve. He is never named in canon; his children address him as
// "Maker", which the speech label uses.
export const theMaker: Character = {
  gender: 'male',
  name: 'The Maker',
  allegiance: undefined,
  bio: '',
  condition: '0',
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'innerGenesis',
      realmProgress: 'Late',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image,
  poses: {
    angry: theMakerAngryPose,
    shouting: theMakerShoutingPose,
    weary: theMakerWearyPose,
  },
};
