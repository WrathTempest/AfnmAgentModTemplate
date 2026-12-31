import { Character } from '../../types/character';

// Art prompt: 1girl, solo, adult woman, xianxia scholar, full body, standing, stylized petite proportions, oversized head, fair skin, brown eyes, rectangular reddish-brown glasses, composed expression, closed mouth, one hand adjusting glasses, very long wavy black hair flowing to the side, side bun, side-parted bangs, ornate antique gold cloud-shaped headdress, dangling gold hair ornaments, long tassel earrings, coral forehead markings, layered blue and white Chinese robes, coral high collar, dark robe trim, very wide flowing blue sleeves with coral cloud-patterned borders, white inner sleeves, gold shoulder ornament, broad dark waist sash, large circular gold belt ornament, floor-length layered skirt, blue central skirt panel, gray cloud patterns along the white hem, coral open-toed sandals, detailed anime illustration, clean lineart, soft shading, plain white background
import image from '../../assets/npc/shiShu.png';
import shiShuBowingPose from '../../assets/npc/shiShu-bowing.png';
import shiShuExaminingPose from '../../assets/npc/shiShu-examining.png';
import shiShuPointingPose from '../../assets/npc/shiShu-pointing.png';
import shiShuSmilingPose from '../../assets/npc/shiShu-smiling.png';
import shiShuSmugPose from '../../assets/npc/shiShu-smug.png';
import shiShuStartledPose from '../../assets/npc/shiShu-startled.png';
import shiShuSternPose from '../../assets/npc/shiShu-stern.png';
import shiShuThoughtfulPose from '../../assets/npc/shiShu-thoughtful.png';
import shiShuWearyPose from '../../assets/npc/shiShu-weary.png';
import shiShuWorriedPose from '../../assets/npc/shiShu-worried.png';
import { shenHendaCityName } from '../locations/locationNames';
import { shiShuName } from './characterNames';
import portraitAsset from '../../assets/npc/shiShuPortrait.png';

export const shiShuUnlocked = 'shiShuUnlocked';

export const shiShu: Character = {
  gender: 'female',
  name: shiShuName,
  allegiance: 'City Archives',
  bio: "A female cultivator whose voracious pursuit of knowledge has shot her to the vaulted position of Head Librarian of the City. Though she attempts to stay neutral in the political conflicts between the sect and noble houses, she resents their suppression of particular texts and their horde of knowledge. As a result, she has become a key figure in the Shadow Cloak's plans to destabilize the realm.",
  condition: shiShuUnlocked,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: shenHendaCityName,
        },
      ],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: shiShuName,
                      pose: 'bowing',
                      text: `"Please, come in. The full collection is open to you. What do you need?"`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: shiShuName,
                      pose: 'smiling',
                      text: `"Welcome to the archives. Is there something specific you are looking for today?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiShuName,
                      pose: 'smiling',
                      text: `"Welcome to the archives, young cultivator. Knowledge is the foundation of all power. How may I assist you today?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Just browsing."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: shiShuName,
              text: `"Feel free to look around. The texts are organized by cultivation realm, and then by topic. Should you need assistance, I am here to guide you."`,
            },
          ],
        },
      ],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    bowing: shiShuBowingPose,
    examining: shiShuExaminingPose,
    pointing: shiShuPointingPose,
    smiling: shiShuSmilingPose,
    smug: shiShuSmugPose,
    startled: shiShuStartledPose,
    stern: shiShuSternPose,
    thoughtful: shiShuThoughtfulPose,
    weary: shiShuWearyPose,
    worried: shiShuWorriedPose,
  },
};
