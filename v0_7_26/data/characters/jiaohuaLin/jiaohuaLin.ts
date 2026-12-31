import { sunweavingRay } from '../../battleArts/celestial/solarCrown/sunweavingRay';
import { unseenCalamityAtTomb } from '../../quests/moHaolang/unseenCalamityFlags';
import { tombOfLuBuLinName } from '../../locations/locationNames';
import { supernova } from '../../battleArts/celestial/solarCrown/specials/supernova';
import { cleansingBreath } from '../../battleArts/none/utility/cleansingBreath';
import { daystarAscension } from '../../battleArts/celestial/finisher/daystarAscension';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types';
import { jiaohuaLinChoker, jiaohuaLinName, jiaohuaLinUnlocked } from './jiaohuaLinFlags';
import { flag } from '../../../util/flag';
import { getRelPathFlag } from '../../../util/getRelPathFlag';

const prefix = flag(jiaohuaLinName) + '_';
const chokerCondition = `${jiaohuaLinChoker} || (${getRelPathFlag(jiaohuaLinName, 'dom')} && ${prefix}relationshipIndex >= 1)`;
// Sub and dom paths are both intimate; check either
const intimateCondition = `(${getRelPathFlag(jiaohuaLinName, 'sub')} + ${getRelPathFlag(jiaohuaLinName, 'dom')}) >= 1`;
const closeCondition = `${prefix}relationshipIndex >= 2`;

// Art prompt: 1girl, solo, adult woman, full body, standing, natural adult proportions, narrow waist, fair skin, (massive voluminous golden hair), very long hair, loose hair, swept-back hair, (dense flowing hair spreading behind entire body), green eyes, sharp eyes, sharply arched eyebrows, half-closed eyes, (self-satisfied smirk), chin tilted down, looking at viewer, gold wing-shaped tiara, upward swept gold ornaments, large red gemstone, dangling red forehead jewel, turquoise robes, fitted bodice, cleavage, gold neckline, ivory lapels, gold shoulder ornaments, (enormous wide bell sleeves:1.3), deep purple sleeve lining, broad gold embroidered sleeve rims, (wide red fabric sash with oversized round gold medallion), thick gold chains draped across hips, layered turquoise robe panels, ornate gold cloud patterns, (voluminous golden underskirt and ivory ruffled hem:1.2), flared skirt, gold shoes, arms open, elbows bent, palms up, elegantly curled fingers, gold bracelets, gemstone rings, chinese clothes, xianxia, lustrous silk, polished gold, rich colors, simple background, white background
import image from '../../../assets/npc/jiaohuaLin.png';
import jiaohuaLinAngryPose from '../../../assets/npc/jiaohuaLin-angry.png';
import jiaohuaLinBlushingPose from '../../../assets/npc/jiaohuaLin-blushing.png';
import jiaohuaLinExaminingPose from '../../../assets/npc/jiaohuaLin-examining.png';
import jiaohuaLinFlushedPose from '../../../assets/npc/jiaohuaLin-flushed.png';
import jiaohuaLinLaughingPose from '../../../assets/npc/jiaohuaLin-laughing.png';
import jiaohuaLinOfferingPose from '../../../assets/npc/jiaohuaLin-offering.png';
import jiaohuaLinPointingPose from '../../../assets/npc/jiaohuaLin-pointing.png';
import jiaohuaLinSensuousPose from '../../../assets/npc/jiaohuaLin-sensuous.png';
import jiaohuaLinSeriousPose from '../../../assets/npc/jiaohuaLin-serious.png';
import jiaohuaLinShoutingPose from '../../../assets/npc/jiaohuaLin-shouting.png';
import jiaohuaLinSmilingPose from '../../../assets/npc/jiaohuaLin-smiling.png';
import jiaohuaLinSmugPose from '../../../assets/npc/jiaohuaLin-smug.png';
import jiaohuaLinStartledPose from '../../../assets/npc/jiaohuaLin-startled.png';
import jiaohuaLinSternPose from '../../../assets/npc/jiaohuaLin-stern.png';
import jiaohuaLinThoughtfulPose from '../../../assets/npc/jiaohuaLin-thoughtful.png';
import jiaohuaLinWearyPose from '../../../assets/npc/jiaohuaLin-weary.png';
import jiaohuaLinWorriedPose from '../../../assets/npc/jiaohuaLin-worried.png';
import jiaohuaLinChokerAngryPose from '../../../assets/npc/jiaohuaLinChoker-angry.png';
import jiaohuaLinChokerBlushingPose from '../../../assets/npc/jiaohuaLinChoker-blushing.png';
import jiaohuaLinChokerExaminingPose from '../../../assets/npc/jiaohuaLinChoker-examining.png';
import jiaohuaLinChokerFlushedPose from '../../../assets/npc/jiaohuaLinChoker-flushed.png';
import jiaohuaLinChokerLaughingPose from '../../../assets/npc/jiaohuaLinChoker-laughing.png';
import jiaohuaLinChokerOfferingPose from '../../../assets/npc/jiaohuaLinChoker-offering.png';
import jiaohuaLinChokerPointingPose from '../../../assets/npc/jiaohuaLinChoker-pointing.png';
import jiaohuaLinChokerSensuousPose from '../../../assets/npc/jiaohuaLinChoker-sensuous.png';
import jiaohuaLinChokerSeriousPose from '../../../assets/npc/jiaohuaLinChoker-serious.png';
import jiaohuaLinChokerShoutingPose from '../../../assets/npc/jiaohuaLinChoker-shouting.png';
import jiaohuaLinChokerSmilingPose from '../../../assets/npc/jiaohuaLinChoker-smiling.png';
import jiaohuaLinChokerSmugPose from '../../../assets/npc/jiaohuaLinChoker-smug.png';
import jiaohuaLinChokerStartledPose from '../../../assets/npc/jiaohuaLinChoker-startled.png';
import jiaohuaLinChokerSternPose from '../../../assets/npc/jiaohuaLinChoker-stern.png';
import jiaohuaLinChokerThoughtfulPose from '../../../assets/npc/jiaohuaLinChoker-thoughtful.png';
import jiaohuaLinChokerWearyPose from '../../../assets/npc/jiaohuaLinChoker-weary.png';
import jiaohuaLinChokerWorriedPose from '../../../assets/npc/jiaohuaLinChoker-worried.png';
import chokerImage from '../../../assets/npc/jiaohuaLinChoker.png';
import portrait from '../../../assets/npc/jiaohuaLinPortrait.png';
import portraitChoker from '../../../assets/npc/jiaohuaLinChokerPortrait.png';

import hitImage from '../../../assets/npc/jiaohuaLin-hit.png';
import offensiveImage from '../../../assets/npc/jiaohuaLin-offensive.png';

import { jiaohuaLin4LateDef } from './definitions/jiaohuaLin4LateDef';
import { jiaohuaLin5LateDef } from './definitions/jiaohuaLin5LateDef';

import { acquaintance } from './relationship/acquaintance';
import { friendly } from './relationship/friendly';
import { closeFriends } from './relationship/closeFriends';
import { confidant } from './relationship/confidant';
import { partner } from './relationship/partner';

import { companionSub } from './relationship/companionSub';
import { daoPartnerSub } from './relationship/daoPartnerSub';
import { heartBoundSub } from './relationship/heartBoundSub';

import { companionDom } from './relationship/companionDom';
import { daoPartnerDom } from './relationship/daoPartnerDom';
import { heartBoundDom } from './relationship/heartBoundDom';

import { trueSibling } from './relationship/trueSibling';
import { bloodSibling } from './relationship/bloodSibling';
import { soulSibling } from './relationship/soulSibling';
import jiaohuaLinE21908f380DualCultivationIdleAsset from '../../../assets/npc/jiaohuaLin-dual-cultivation-e21908f380.png';
import jiaohuaLinE21908f380DualCultivationPainAsset from '../../../assets/npc/jiaohuaLin-dual-cultivation-e21908f380-pain.png';
import jiaohuaLinE21908f380DualCultivationSatisfactionAsset from '../../../assets/npc/jiaohuaLin-dual-cultivation-e21908f380-satisfaction.png';
import chokerSessionIdle from '../../../assets/npc/jiaohuaLinChoker-dual-cultivation.png';
import chokerSessionPain from '../../../assets/npc/jiaohuaLinChoker-dual-cultivation-pain.png';
import chokerSessionSatisfaction from '../../../assets/npc/jiaohuaLinChoker-dual-cultivation-satisfaction.png';

export const jiaohuaLin: Character = {
  battleLoadout: {
    martial: sunweavingRay,
    special: supernova,
    utility: cleansingBreath,
    finisher: daystarAscension,
    lifesaving: lastBreath,
  },
  name: jiaohuaLinName,
  gender: 'female',
  allegiance: 'Noble Lin',
  bio: '',
  manualDescription:
    "House Lin's celestial tradition runs deep, and Jiaohua Lin is its finest student. Sunrise techniques scorch. Moonrise techniques freeze. The real danger is in the transitions: opponents who brace for one get caught by the other. She makes it look effortless, which is the most unsettling part.",
  definitions: [jiaohuaLin4LateDef, jiaohuaLin5LateDef],
  locationOverrides: [{ condition: unseenCalamityAtTomb, location: tombOfLuBuLinName }],
  relationship: [acquaintance, friendly, closeFriends, confidant, partner],
  relationshipPaths: {
    sub: [companionSub, daoPartnerSub, heartBoundSub],
    dom: [companionDom, daoPartnerDom, heartBoundDom],
    sworn: [trueSibling, bloodSibling, soulSibling],
  },
  condition: jiaohuaLinUnlocked,
  auctionAppearance: {
    funds: { min: 12, max: 22 },
    maxSpend: 0.85,
    minSpend: 0.2,
    dialogue: [
      {
        // Intimate path (sub or dom): playful, entitled warmth
        condition: intimateCondition,
        opener: {
          none: [
            'Boring.',
            "I've seen better in my family's display cases.",
            "Oh, that's disappointing. Next!",
            "No, no, that won't do at all.",
          ],
          low: [
            'Hmm. Maybe. Let me think about it.',
            "It's not bad. Not great, but not bad.",
            'I suppose it has some charm.',
          ],
          medium: [
            'Oh, {forename}, we both want this, I can tell.',
            "Now this is actually lovely. I'm going for it.",
            "Don't be upset with me, but I need this.",
          ],
          high: [
            'Oh, this is wonderful! Sorry, {forename}, but I have to have it.',
            "I need this more than you do. We'll sort it out later, yes?",
            '{forename}, darling, just let me have this one.',
            "I'm not leaving without it. You can spoil me some other way.",
          ],
        },
        bowOut: [
          "Fine, fine. You're lucky I like you.",
          "Take it. But you're buying me something nice later.",
          "Ugh, the price is ridiculous. It's yours.",
          "I'll just have my family send for one. It's fine.",
        ],
        bid: [
          'I know, I know. But I really do want it, {forename}!',
          "Oh, come on. You know I'm not going to stop.",
          "We can discuss this at home. I'm still bidding.",
          "You're wonderful and I adore you and I am not backing down.",
          "I'll make it up to you. But this is mine.",
        ],
      },
      {
        // Close relationship (close friends / confidant): warm, direct, a touch entitled
        condition: closeCondition,
        opener: {
          none: [
            "That's dull. Next.",
            "Oh, that's not worth anyone's time.",
            "I'll pass on this one.",
            'My family has crates of those gathering dust.',
          ],
          low: [
            'Hmm, it could be useful.',
            "Not bad. I'll keep watching.",
            'There might be something to this.',
          ],
          medium: [
            "Oh, this is good, {forename}. I hope you don't want it too.",
            "I'm going to bid on this. Fair warning.",
            "This is exactly the sort of thing I've been looking for!",
          ],
          high: [
            "Oh, {forename}, I need this. Please don't make me fight you for it.",
            'This is incredible! I have to have it.',
            "I'm sorry, but I am absolutely going for this.",
            "You understand, don't you? I can't let this go.",
          ],
        },
        bowOut: [
          "Too expensive. I'll find one another way.",
          'Oh well. Congratulations to whoever gets it.',
          'I know when to stop. Mostly.',
          "That's more than I can justify, even to myself.",
        ],
        bid: [
          "I know we're friends, {forename}, but I really do want this!",
          "Sorry! I just can't help myself.",
          'I promise this is the last time I raise. Probably.',
          'You know how I get when I see something I want.',
          "I've already decided. You might as well save your stones.",
        ],
      },
      {
        // Default (acquaintance / friendly): bright, confident, slightly imperious
        condition: '1',
        opener: {
          none: ["That's dull.", "I've seen better.", 'Oh, no. Absolutely not.', "I'll pass."],
          low: [
            'Hmm. It has some potential.',
            "Not bad, actually. Let's see where the price goes.",
            'I might be interested.',
          ],
          medium: [
            'Oh, this is quite good!',
            "Now that's more like it.",
            "I want a closer look at that. I'm interested.",
          ],
          high: [
            "Oh, this is exactly what I've been searching for!",
            'I need that. How exciting!',
            "I'm taking this home with me.",
            'What a find! Nobody else is getting this.',
          ],
        },
        bowOut: [
          "Too rich for my taste. I'll find one elsewhere.",
          'Oh well. Another time.',
          "I know my limits. That's past them.",
          'My family can source one for less. Goodbye.',
        ],
        bid: [
          'Do you have any idea how useful this is? Of course I keep bidding.',
          "I came here for something good, and I found it. I'm not stopping now.",
          "I don't often lose auctions. I don't plan to start today.",
          "I want it, I can afford it, and I'm not leaving without it.",
          "Keep raising. I'll match you.",
        ],
      },
    ],
  },
  image: image,
  poses: {
    angry: jiaohuaLinAngryPose,
    blushing: jiaohuaLinBlushingPose,
    examining: jiaohuaLinExaminingPose,
    flushed: jiaohuaLinFlushedPose,
    laughing: jiaohuaLinLaughingPose,
    offering: jiaohuaLinOfferingPose,
    pointing: jiaohuaLinPointingPose,
    sensuous: jiaohuaLinSensuousPose,
    serious: jiaohuaLinSeriousPose,
    shouting: jiaohuaLinShoutingPose,
    smiling: jiaohuaLinSmilingPose,
    smug: jiaohuaLinSmugPose,
    startled: jiaohuaLinStartledPose,
    stern: jiaohuaLinSternPose,
    thoughtful: jiaohuaLinThoughtfulPose,
    weary: jiaohuaLinWearyPose,
    worried: jiaohuaLinWorriedPose,
  },
  imageOverride: [
    {
      condition: chokerCondition,
      image: chokerImage,
      poses: {
        angry: jiaohuaLinChokerAngryPose,
        blushing: jiaohuaLinChokerBlushingPose,
        examining: jiaohuaLinChokerExaminingPose,
        flushed: jiaohuaLinChokerFlushedPose,
        laughing: jiaohuaLinChokerLaughingPose,
        offering: jiaohuaLinChokerOfferingPose,
        pointing: jiaohuaLinChokerPointingPose,
        sensuous: jiaohuaLinChokerSensuousPose,
        serious: jiaohuaLinChokerSeriousPose,
        shouting: jiaohuaLinChokerShoutingPose,
        smiling: jiaohuaLinChokerSmilingPose,
        smug: jiaohuaLinChokerSmugPose,
        startled: jiaohuaLinChokerStartledPose,
        stern: jiaohuaLinChokerSternPose,
        thoughtful: jiaohuaLinChokerThoughtfulPose,
        weary: jiaohuaLinChokerWearyPose,
        worried: jiaohuaLinChokerWorriedPose,
      },
      portrait: portraitChoker,
    },
  ],
  portrait: portrait,
  hitImage: { image: hitImage, scale: 1.141 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  dualCultivationImageOverrides: [
    {
      condition: 'devMode || patreon',
      image: jiaohuaLinE21908f380DualCultivationIdleAsset,
      receivingImages: {
        pain: jiaohuaLinE21908f380DualCultivationPainAsset,
        satisfaction: jiaohuaLinE21908f380DualCultivationSatisfactionAsset,
      },
    },
    {
      condition: `(devMode || patreon) && (${chokerCondition})`,
      image: chokerSessionIdle,
      receivingImages: {
        pain: chokerSessionPain,
        satisfaction: chokerSessionSatisfaction,
      },
    },
  ],
};
