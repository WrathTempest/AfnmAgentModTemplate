import { sunweavingRay } from '../../battleArts/celestial/solarCrown/sunweavingRay';
import { supernova } from '../../battleArts/celestial/solarCrown/specials/supernova';
import { flankingStep } from '../../battleArts/none/utility/flankingStep';
import { daystarAscension } from '../../battleArts/celestial/finisher/daystarAscension';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types/character';

// Art prompt: 1woman, 1girl, female character, solo, only one person, young adult xianxia cultivator, full body, natural adult proportions, fair skin, vivid blue eyes, playful confident smile, extremely long bright coral-red hair, large rounded high bun secured by a wide antique-gold band, thick loose side locks curling outward, standing and facing slightly right, lively grounded idle pose, right hand raised beside her face in a three-finger gesture, left arm extended with an open palm, fitted turquoise high-collar bodice crossed by broad coral-red bands, short coral-red outer jacket with gold trim, enormous hanging bell sleeves with peach-red patterned exteriors and deep cobalt-blue linings, wide structured red waist belt with a large gold triple-spiral buckle, ankle-length teal skirt, narrow pale-blue front panel bearing a large blue-and-white curling wave design, red white and blue strapped sandals, no weapon, no aura, no halo, no floating ornaments, no spell effects
import image from '../../../assets/npc/aeiMa.png';
import angryImage from '../../../assets/npc/aeiMa-angry.png';
import blushingImage from '../../../assets/npc/aeiMa-blushing.png';
import flushedImage from '../../../assets/npc/aeiMa-flushed.png';
import hushingImage from '../../../assets/npc/aeiMa-hushing.png';
import laughingImage from '../../../assets/npc/aeiMa-laughing.png';
import pointingImage from '../../../assets/npc/aeiMa-pointing.png';
import sensuousImage from '../../../assets/npc/aeiMa-sensuous.png';
import seriousImage from '../../../assets/npc/aeiMa-serious.png';
import shoutingImage from '../../../assets/npc/aeiMa-shouting.png';
import shruggingImage from '../../../assets/npc/aeiMa-shrugging.png';
import smilingImage from '../../../assets/npc/aeiMa-smiling.png';
import startledImage from '../../../assets/npc/aeiMa-startled.png';
import sternImage from '../../../assets/npc/aeiMa-stern.png';
import thoughtfulImage from '../../../assets/npc/aeiMa-thoughtful.png';
import wearyImage from '../../../assets/npc/aeiMa-weary.png';
import worriedImage from '../../../assets/npc/aeiMa-worried.png';
import dualCultivationIdleImage from '../../../assets/npc/aeiMa-dual-cultivation.png';
import dualCultivationSatisfactionImage from '../../../assets/npc/aeiMa-dual-cultivation-satisfaction.png';
import dualCultivationPainImage from '../../../assets/npc/aeiMa-dual-cultivation-pain.png';

import hitImage from '../../../assets/npc/aeiMa-hit.png';
import supportImage from '../../../assets/npc/aeiMa-support.png';
import offensiveImage from '../../../assets/npc/aeiMa-offensive.png';

import { aeiMaUnlocked, aeiMaName } from './aeiMaFlags';
import { flag } from '../../../util/flag';
import { getRelPathFlag } from '../../../util/getRelPathFlag';

const prefix = flag(aeiMaName) + '_';
const loversCondition = `${getRelPathFlag(aeiMaName, 'lovers')} == 1`;
const closeCondition = `${prefix}relationshipIndex >= 2`;
import { aeiMaNewGameDef } from './definitions/aeiMaNewGameDef';
import { aeiMa1EarlyDef } from './definitions/aeiMa1EarlyDef';
import { aeiMa1MidDef } from './definitions/aeiMa1MidDef';
import { aeiMa1LateDef } from './definitions/aeiMa1LateDef';
import { aeiMa2EarlyDef } from './definitions/aeiMa2EarlyDef';
import { aeiMa2MidDef } from './definitions/aeiMa2MidDef';
import { aeiMa2LateDef } from './definitions/aeiMa2LateDef';
import { acquaintance } from './relationship/acquaintance';
import { friends } from './relationship/friends';
import { closeFriends } from './relationship/closeFriends';
import { aeiMa3EarlyDef } from './definitions/aeiMa3EarlyDef';
import { aeiMa3MidDef } from './definitions/aeiMa3MidDef';
import { aeiMa3LateDef } from './definitions/aeiMa3LateDef';
import { swornSibling } from './relationship/swornSibling';
import { aeiMa4EarlyDef } from './definitions/aeiMa4EarlyDef';
import { aeiMa4MidDef } from './definitions/aeiMa4MidDef';
import { aeiMa4LateDef } from './definitions/aeiMa4LateDef';
import { aeiMaPartner } from './relationship/partners';
import { aeiMaDaoPartner } from './relationship/daoPartner';
import { aeiMa5MidDef } from './definitions/aeiMa5MidDef';
import { aeiMa5EarlyDef } from './definitions/aeiMa5EarlyDef';
import { aeiMa5LateDef } from './definitions/aeiMa5LateDef';
import { aeiMaTrueSibling } from './relationship/aeiMaTrueSibling';
import { aeiMaBloodSibling } from './relationship/aeiMaBloodSibling';
import { aeiMaSoulSibling } from './relationship/aeiMaSoulSibling';
import { aeiMaHeartBound } from './relationship/aeiMaHeartBound';
import portraitAsset from '../../../assets/npc/aeiMaPortrait.png';

export const aeiMa: Character = {
  battleLoadout: {
    martial: sunweavingRay,
    special: supernova,
    utility: flankingStep,
    finisher: daystarAscension,
    lifesaving: lastBreath,
  },
  name: aeiMaName,
  gender: 'female',
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'outerDisciple',
    rankProgression: 'simulated',
  },
  bio: 'A young female cultivator, with fiery red hair and an equally fiery personality. If there is danger to be faced, or adventure to be had, Aei Ma is there long before anyone else, throwing herself at any challenge in her relentless drive to become stronger. Her personality is abrasive and harsh, as she holds everyone to the same exacting standard she holds herself, but she slowly opens up to those that have proven themselves friends.',
  manualDescription:
    "Aei Ma fights like someone who's never once considered the possibility of losing. Her celestial techniques burn hot and fast, each one thrown with enough force to end the fight on the spot. She picked up this style by challenging things that should have killed her, and honestly, it's a miracle she's still standing. But she is. And she hits harder every time.",
  definitions: [
    aeiMaNewGameDef,
    aeiMa1EarlyDef,
    aeiMa1MidDef,
    aeiMa1LateDef,
    aeiMa2EarlyDef,
    aeiMa2MidDef,
    aeiMa2LateDef,
    aeiMa3EarlyDef,
    aeiMa3MidDef,
    aeiMa3LateDef,
    aeiMa4EarlyDef,
    aeiMa4MidDef,
    aeiMa4LateDef,
    aeiMa5EarlyDef,
    aeiMa5MidDef,
    aeiMa5LateDef,
  ],
  condition: aeiMaUnlocked,
  image: image,
  poses: {
    angry: angryImage,
    blushing: blushingImage,
    flushed: flushedImage,
    hushing: hushingImage,
    laughing: laughingImage,
    pointing: pointingImage,
    sensuous: sensuousImage,
    serious: seriousImage,
    shouting: shoutingImage,
    shrugging: shruggingImage,
    smiling: smilingImage,
    startled: startledImage,
    stern: sternImage,
    thoughtful: thoughtfulImage,
    weary: wearyImage,
    worried: worriedImage,
  },
  dualCultivationImageOverrides: [
    {
      condition: 'devMode || patreon',
      image: dualCultivationIdleImage,
      receivingImages: {
        satisfaction: dualCultivationSatisfactionImage,
        pain: dualCultivationPainImage,
      },
    },
  ],
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  supportImage: { image: supportImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1.0572 },
  relationship: [acquaintance, friends, closeFriends, swornSibling],
  relationshipPaths: {
    lovers: [aeiMaPartner, aeiMaDaoPartner, aeiMaHeartBound],
    sworn: [aeiMaTrueSibling, aeiMaBloodSibling, aeiMaSoulSibling],
  },
  auctionAppearance: {
    funds: { min: 5, max: 12 },
    maxSpend: 0.95,
    minSpend: 0,
    dialogue: [
      {
        // Lovers path: playful competition, warmth underneath
        condition: loversCondition,
        opener: {
          none: [
            'Not interested.',
            "We don't need that.",
            'Save our stones for something that matters.',
            'Pass.',
          ],
          low: [
            'One of us could use this. Probably me.',
            "I'm considering it.",
            'This has some potential.',
          ],
          medium: [
            "We both want this, don't we.",
            'I can already see you reaching for your pouch. Too slow.',
            "If you love me you'll let me have this one.",
          ],
          high: [
            '{forename}, I adore you, but this is mine.',
            'We can share it later. After I win it.',
            "You're going to forgive me for this. You always do.",
            "Don't look at me like that. Bid or get out of my way.",
          ],
        },
        bowOut: [
          "Fine. Consider it your gift from me. You're welcome.",
          "I'll let you win this one. Remember that tonight.",
          'Ugh. You owe me. In whatever currency I choose.',
          "It's yours. But I'm picking the next three things we buy.",
        ],
        bid: [
          "Bidding against my own partner. Ridiculous. I'm still not stopping.",
          'We can argue about whose money this was later.',
          "You know I can't resist a fight. Even with you.",
          'This is going to be a very entertaining walk home.',
          'Raise your paddle one more time and see what happens.',
        ],
      },
      {
        // Close relationship (close friends / sworn): comfortable rivalry, teasing
        condition: closeCondition,
        opener: {
          none: [
            'Not interested.',
            "That's not even tempting.",
            'Save your stones, {forename}. I know I will.',
            'Pass.',
          ],
          low: [
            'Maybe. Depends on whether you want it too.',
            "I'm thinking about it.",
            'Could come in handy.',
          ],
          medium: [
            'This is going to get interesting.',
            "Don't give me that look. I need things too.",
            'This one caught my eye and you know it.',
          ],
          high: [
            'Sorry, {forename}. This one is mine.',
            'I know you want it. So do I. May the better cultivator win.',
            "Don't even think about outbidding me on this.",
            "I'll arm-wrestle you for it later if you want. But I'm winning the bid now.",
          ],
        },
        bowOut: [
          'Fine, take it. But you owe me.',
          "I'll let you have this one. Don't get used to it.",
          'Not worth fighting over. Not with you, anyway.',
          "The price is stupid. It's yours.",
        ],
        bid: [
          'Friendship has limits, {forename}. This is one of them.',
          'I love you dearly but I am not backing down.',
          "You can sulk about it later. I'm taking this.",
          'Race you to the top bid. Loser buys dinner.',
          "Don't make this weird. I just want the item.",
        ],
      },
      {
        // Default (acquaintance / friend): competitive, doesn't hold back
        condition: '1',
        opener: {
          none: [
            'Not interested.',
            'Pass.',
            "That's not worth a second look.",
            "I've got better things to spend on.",
          ],
          low: ['Could be useful.', "I'm watching this one.", 'Might be worth something.'],
          medium: ["Now we're talking.", "That's actually good.", 'I want that.'],
          high: [
            "That's mine.",
            'Nobody is taking that from me.',
            "I don't care what it costs.",
            "Out of the way, I'm bidding.",
          ],
        },
        bowOut: [
          'Fine. Not worth bleeding myself dry over.',
          "I'll find another way.",
          'You can have it. This time.',
          'Costs too much. Moving on.',
        ],
        bid: [
          'Back off. I saw it first.',
          "Keep pushing and I'll keep matching you.",
          "I've beaten worse odds than an auction.",
          'Try me.',
          "I'm not stopping.",
        ],
      },
    ],
  },
};
