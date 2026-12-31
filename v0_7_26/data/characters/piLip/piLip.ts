import { hammerOrder } from '../../battleArts/weapon/puppetWrits/hammerOrder';
import { furnaceCommand } from '../../battleArts/weapon/puppetWrits/specials/furnaceCommand';
import { guardingBreath } from '../../battleArts/none/utility/guardingBreath';
import { adamantShell } from '../../battleArts/weapon/finisher/adamantShell';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types/character';

// Art prompt: 1man, 1boy, male character, solo, only one person, young adult xianxia artefact craftsman, full body, natural adult proportions, short compact build, fair skin, amber eyes, thick angular eyebrows, layered auburn hair, large swept fringe, short outward-curled side locks, high topknot secured by a round antique-gold hair clasp, standing and facing forward, grounded idle pose, arms crossed, gold and red brocade cross-collar inner robe, bronze sleeveless outer coat with a high collar and split knee-length panels, enormous pale-gold bell sleeves patterned with gold cloud scrolls, rows of ornate bronze clasps across the shoulders and chest, wide blue-grey sash, narrow red waist cord, bronze belt medallions and tool charms, charcoal trousers, gold and red cloth shoes, no weapon, no aura, no halo, no floating ornaments, no spell effects
import image from '../../../assets/npc/piLip.png';
import piLipAngryPose from '../../../assets/npc/piLip-angry.png';
import piLipBlushingPose from '../../../assets/npc/piLip-blushing.png';
import piLipExaminingPose from '../../../assets/npc/piLip-examining.png';
import piLipFlushedPose from '../../../assets/npc/piLip-flushed.png';
import piLipLaughingPose from '../../../assets/npc/piLip-laughing.png';
import piLipOfferingPose from '../../../assets/npc/piLip-offering.png';
import piLipPointingPose from '../../../assets/npc/piLip-pointing.png';
import piLipSadPose from '../../../assets/npc/piLip-sad.png';
import piLipSensuousPose from '../../../assets/npc/piLip-sensuous.png';
import piLipSeriousPose from '../../../assets/npc/piLip-serious.png';
import piLipShoutingPose from '../../../assets/npc/piLip-shouting.png';
import piLipShruggingPose from '../../../assets/npc/piLip-shrugging.png';
import piLipSmilingPose from '../../../assets/npc/piLip-smiling.png';
import piLipStartledPose from '../../../assets/npc/piLip-startled.png';
import piLipSternPose from '../../../assets/npc/piLip-stern.png';
import piLipThoughtfulPose from '../../../assets/npc/piLip-thoughtful.png';
import piLipWearyPose from '../../../assets/npc/piLip-weary.png';
import piLipWorriedPose from '../../../assets/npc/piLip-worried.png';

import hitImage from '../../../assets/npc/piLip-hit.png';
import supportImage from '../../../assets/npc/piLip-support.png';
import offensiveImage from '../../../assets/npc/piLip-offensive.png';

import { piLipUnlocked, piLipName } from './piLipFlags';
import { flag } from '../../../util/flag';
import { getRelPathFlag } from '../../../util/getRelPathFlag';

const prefix = flag(piLipName) + '_';
const loversCondition = `${getRelPathFlag(piLipName, 'lovers')} == 1`;
const closeCondition = `${prefix}relationshipIndex >= 2`;
import { piLipNewGameDef } from './definitions/piLipNewGameDef';
import { piLipAcquaintance } from './relationship/piLipAcquaintance';
import { piLipFriend } from './relationship/piLipFriend';
import { piLipCloseFriend } from './relationship/piLipCloseFriend';
import { piLip1EarlyDef } from './definitions/piLip1EarlyDef';
import { piLip1LateDef } from './definitions/piLip1LateDef';
import { piLip1MidDef } from './definitions/piLip1MidDef';
import { piLip2EarlyDef } from './definitions/piLip2EarlyDef';
import { piLip2LateDef } from './definitions/piLip2LateDef';
import { piLip2MidDef } from './definitions/piLip2MidDef';
import { piLip3EarlyDef } from './definitions/piLip3EarlyDef';
import { piLip3LateDef } from './definitions/piLip3LateDef';
import { piLip3MidDef } from './definitions/piLip3MidDef';
import { piLipSwornSibling } from './relationship/piLipSwornSibling';
import { piLip4EarlyDef } from './definitions/piLip4EarlyDef';
import { piLip4MidDef } from './definitions/piLip4MidDef';
import { piLip4LateDef } from './definitions/piLip4LateDef';
import { piLipPartner } from './relationship/piLipPartner';
import { piLipDaoPartner } from './relationship/piLipDaoPartner';
import { piLip5EarlyDef } from './definitions/piLip5EarlyDef';
import { piLip5MidDef } from './definitions/piLip5MidDef';
import { piLip5LateDef } from './definitions/piLip5LateDef';
import { piLipTrueSibling } from './relationship/piLipTrueSibling';
import { piLipBloodSibling } from './relationship/piLipBloodSibling';
import { piLipSoulSibling } from './relationship/piLipSoulSibling';
import { piLipHeartBound } from './relationship/piLipHeartBound';
import portraitAsset from '../../../assets/npc/piLipPortrait.png';
import piLipE21908f380DualCultivationIdleAsset from '../../../assets/npc/piLip-dual-cultivation.png';
import piLipE21908f380DualCultivationPainAsset from '../../../assets/npc/piLip-dual-cultivation-pain.png';
import piLipE21908f380DualCultivationSatisfactionAsset from '../../../assets/npc/piLip-dual-cultivation-satisfaction.png';

export const piLip: Character = {
  battleLoadout: {
    martial: hammerOrder,
    special: furnaceCommand,
    utility: guardingBreath,
    finisher: adamantShell,
    lifesaving: lastBreath,
  },
  name: piLipName,
  gender: 'male',
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'outerDisciple',
    rankProgression: 'simulated',
  },
  bio: 'A brown haired young male cultivator with a particular interest in crafting artefacts. He does not like to leave the safe confines of the various settlements of the region, preferring to source the materials for his research from the various markets and request boards. He is friendly and welcoming, and always willing to help.',
  manualDescription:
    "Pi Lip spent years studying how things break. That knowledge translates uncomfortably well to combat. His weapon techniques find the stress points in a defence and work them open with a smith's patience. He doesn't look like much of a fighter, and he'd probably agree with you. Then he'd take you apart anyway.",
  definitions: [
    piLipNewGameDef,
    piLip1EarlyDef,
    piLip1MidDef,
    piLip1LateDef,
    piLip2EarlyDef,
    piLip2MidDef,
    piLip2LateDef,
    piLip3EarlyDef,
    piLip3MidDef,
    piLip3LateDef,
    piLip4EarlyDef,
    piLip4MidDef,
    piLip4LateDef,
    piLip5EarlyDef,
    piLip5MidDef,
    piLip5LateDef,
  ],
  relationship: [piLipAcquaintance, piLipFriend, piLipCloseFriend, piLipSwornSibling],
  relationshipPaths: {
    lovers: [piLipPartner, piLipDaoPartner, piLipHeartBound],
    sworn: [piLipTrueSibling, piLipBloodSibling, piLipSoulSibling],
  },
  condition: piLipUnlocked,
  auctionAppearance: {
    funds: { min: 8, max: 16 },
    maxSpend: 0.8,
    minSpend: 0.1,
    dialogue: [
      {
        // Lovers path: sweet, apologetic, can't help himself
        condition: loversCondition,
        opener: {
          none: [
            "Nah, that's not useful for either of us.",
            "I'll save our stones for something better.",
            'Not worth it.',
            "Let's wait for the next one.",
          ],
          low: [
            'Hmm. One of us could probably use this.',
            "That's not bad, actually.",
            'I could maybe do something with that.',
          ],
          medium: [
            "{forename}, don't be cross with me, but I want this.",
            "Oh no. You want this too, don't you.",
            "This is really good material. I'm going to have to bid.",
          ],
          high: [
            "I'm sorry. I'm so sorry. But I need this. You know what I could make with it!",
            "Please don't be mad. I'll craft you something even better, I promise!",
            "You're a lifesaver in so many ways, {forename}. Let me be selfish just this once.",
            "I've been looking for this for months. I'll make it up to you!",
          ],
        },
        bowOut: [
          "It's yours. You owe me dinner though.",
          "Fine, fine. I'll find the materials somewhere else.",
          "Take it. But I'm keeping a tally, just so you know.",
          "You win. I'll pretend I didn't want it that badly.",
        ],
        bid: [
          "I know, I know. But you've seen my workshop. You know I need this!",
          "We'll laugh about this later. Probably.",
          "I can't help it, {forename}. When I see good material, I just can't walk away.",
          'I love you. I also really love this item. One of those is negotiable right now.',
          "We can argue about it on the walk home. I'm still bidding.",
        ],
      },
      {
        // Close relationship (close friend / sworn): warm, a bit sheepish
        condition: closeCondition,
        opener: {
          none: [
            'Nah, nothing useful in that.',
            'Not worth the stones.',
            'I can get better from the guild.',
            "I'll pass.",
          ],
          low: [
            'There might be something in that for the forge.',
            'I could work with it. Maybe.',
            "That's not bad.",
          ],
          medium: [
            "Hey, {forename}, fair warning. I'm going to bid on this.",
            "Good stuff. Don't take it personally if I go for it.",
            "You know how I get about materials. I'm interested.",
          ],
          high: [
            "Look, {forename}, I'll owe you one. But I really need this.",
            "I'll craft something for you if you let me have this. Deal?",
            "Sorry, but this is exactly what I've been hunting for. I have to go for it.",
            "You're a good friend. Please let me have this.",
          ],
        },
        bowOut: [
          'Yours. Put it to good use, yeah?',
          'The price got too steep. No hard feelings.',
          "I'll find it somewhere else. It's fine.",
          'You want it more than me. Go ahead.',
        ],
        bid: [
          'Sorry, {forename}. I really do need it though.',
          'Trust me, what I can build from this is worth the awkwardness.',
          "I've run the numbers three times. It's still worth it.",
          "You know I wouldn't do this if I didn't have to.",
          "I'm not trying to be difficult. I just need the material.",
        ],
      },
      {
        // Default (acquaintance / friend): friendly, practical, earnest
        condition: '1',
        opener: {
          none: [
            "Can't use that. Pass.",
            "Not what I'm after.",
            'Nah, not for me.',
            "I'll wait for something better.",
          ],
          low: [
            'There might be something in that.',
            "That's not bad. Worth watching.",
            'I could work with it at the right price.',
          ],
          medium: [
            "Hey, that's actually pretty good!",
            'Good material. I want a closer look.',
            "I'm interested in this one.",
          ],
          high: [
            "That's exactly what I need! You have no idea how long I've been looking.",
            "Oh, this is great. I'm definitely going for it.",
            "I need this for the forge. I'm not letting it go.",
            "You're a lifesaver. Well, this item is. I need it.",
          ],
        },
        bowOut: [
          "Too steep for me. I'll find one somewhere else.",
          "The price doesn't add up anymore. I'm out.",
          'Not worth stretching my budget that far.',
          'Ah well. There are other markets.',
        ],
        bid: [
          "I know what I can make with this. That's why I keep bidding.",
          "I've done the math. It's still worth it to me.",
          'Sorry, but I really do need this one.',
          "I came here looking for exactly this. I'm not stopping now.",
          "You'd understand if you saw my workshop. Trust me.",
        ],
      },
    ],
  },
  image: image,
  poses: {
    angry: piLipAngryPose,
    blushing: piLipBlushingPose,
    examining: piLipExaminingPose,
    flushed: piLipFlushedPose,
    laughing: piLipLaughingPose,
    offering: piLipOfferingPose,
    pointing: piLipPointingPose,
    sad: piLipSadPose,
    sensuous: piLipSensuousPose,
    serious: piLipSeriousPose,
    shouting: piLipShoutingPose,
    shrugging: piLipShruggingPose,
    smiling: piLipSmilingPose,
    startled: piLipStartledPose,
    stern: piLipSternPose,
    thoughtful: piLipThoughtfulPose,
    weary: piLipWearyPose,
    worried: piLipWorriedPose,
  },
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1.0874 },
  supportImage: { image: supportImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  dualCultivationImageOverrides: [
    {
      condition: 'devMode || patreon',
      image: piLipE21908f380DualCultivationIdleAsset,
      receivingImages: {
        pain: piLipE21908f380DualCultivationPainAsset,
        satisfaction: piLipE21908f380DualCultivationSatisfactionAsset,
      },
    },
  ],
};
