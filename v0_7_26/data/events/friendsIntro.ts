import { GameEvent, TriggeredEvent } from '../../types/event';
import { aeiMa } from '../characters/aeiMa/aeiMa';
import { aeiMaUnlocked } from '../characters/aeiMa/aeiMaFlags';
import { piLip } from '../characters/piLip/piLip';
import { piLipUnlocked } from '../characters/piLip/piLipFlags';
import { thirdMountainName } from '../locations/locationNames';
import { festivalInductionActive, festivalManualChosen } from '../tutorial/festivalFlags';
import { luGian } from '../characters/luGian';
import { festivalStarterManualChoices } from './festivalStarterManual';
import { tutorialComplete } from '../quests/questFlags';
import { sectPromotionQuest } from '../quests/sectPromotionQuest';
import { tr } from '../../util/translation';
import {
  outerToInnerPromotionRule,
} from '../sect/sectPromotionSchedule';

export const friendsIntroEvent: GameEvent = {
  location: thirdMountainName,
  steps: [
    {
      kind: 'text',
      text: 'As you cross the courtyard, two young cultivators approach you from the steps of a pavilion. The man raises a hand to catch your attention, while the red-haired woman beside him looks you over.',
    },
    { kind: 'setMultiCharacter', left: [piLip.name], right: [aeiMa.name] },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'smiling',
      text: `"Hey! {forename}, {fullname}, isn't it? We heard Elder Feng brought in another new disciple. We're new here too, so we came to introduce ourselves."`,
    },
    {
      kind: 'speech',
      character: aeiMa.name,
      text: `"And to check if you're someone we can trust." The woman says with a hard-edged smile.`,
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'smiling',
      text: `"Yes, uh... Quite. I'm ${piLip.name}, and she's ${aeiMa.name}. Nice to meet you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Nice to meet you too"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'stern',
      text: `Pi Lip turns to Aei Ma. "There we go, {he/she} seems nice enough. You satisfied?"`,
    },
    {
      kind: 'speech',
      character: aeiMa.name,
      pose: 'shrugging',
      text: `Aei Ma shrugs. "We shall see."`,
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'shrugging',
      text: `"Bah." He turns back to you. "Don't worry about her, she's been like this for the entire couple months I've known her. You get used to it."`,
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'serious',
      text: `"Anyway, the reason we wanted to introduce ourselves is that we want to work together. You may not have realised it yet, but the sect is cut-throat. If you fall behind, there will always be other disciples willing to stomp you down to get ahead. Without a powerful backer or family, you become an easy target. That's the situation all three of us are in."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Tidao Feng brought me here"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: aeiMa.name,
      pose: 'stern',
      text: `"I wouldn't trust her even as far as I can throw her." Aei Ma spits out. "She's just like the rest, she'd sell your soul in an instant if it'd push her towards her next breakthrough. <i>That</i> is the reality of the cultivation world."`,
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'serious',
      text: `"As she said, the only people you can trust are those who need you as much as you need them. So... are you in?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'll think about it"`,
          children: [
            {
              kind: 'speech',
              character: piLip.name,
              pose: 'worried',
              text: `"That's alright, it is a lot to take in. Just... don't rule us out, okay?"`,
            },
          ],
        },
        {
          text: `"I'm in"`,
          children: [
            {
              kind: 'approval',
              character: piLip.name,
              amount: '1',
            },
            {
              kind: 'approval',
              character: aeiMa.name,
              amount: '1',
            },
            {
              kind: 'speech',
              character: piLip.name,
              pose: 'smiling',
              text: `"Perfect. Together, I know we can reach the top."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'smiling',
      text: `"Just come find us if you want some help, and I hope we can do the same to you, on occasion. I'm a crafter at heart, so once I get strong enough I can produce some items for you, if you want."`,
    },
    {
      kind: 'speech',
      character: aeiMa.name,
      text: `"And if you want to get truly strong? Come with me beyond the sect mountains and fight. I know there are some crazy treasures to be found out in the world, and I want them all."`,
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'thoughtful',
      text: `"Oh, and a tip. You can get the really good stuff as you are promoted in the sect. Maybe you can even reach the rank of Elder. For your first promotion, you just need to do enough missions to earn entry to the tournament."`,
    },
    {
      kind: 'speech',
      character: aeiMa.name,
      text: tr(
        '"It is held here on Third Mountain, in month {month}, every {years} years. The top {places} get promoted. That is what I am training for. You should too."',
        {
          month: outerToInnerPromotionRule.schedule.month,
          years: outerToInnerPromotionRule.schedule.recurrenceYears,
          places: outerToInnerPromotionRule.maximumPromotions,
        },
      ),
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'serious',
      text: `"Then we do it again for Core Disciple. We'll have to complete more missions and enter another tournament. That one tests crafting as well as fighting. I'll be ready for the cauldron, at least."`,
    },
    { kind: 'quest', quest: sectPromotionQuest.name },
    {
      kind: 'flag',
      flag: piLipUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'flag',
      flag: aeiMaUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: piLip.name,
      pose: 'smiling',
      text: `"Right. So... see you around."`,
    },
  ],
};

export const friendsIntroEventTrigger: TriggeredEvent = {
  event: friendsIntroEvent,
  name: 'friendsIntroEvent',
  trigger: `${tutorialComplete} && ${piLipUnlocked} == 0 && ${aeiMaUnlocked} == 0`,
  screens: ['location'],
  locations: [thirdMountainName],
};

export const festivalFriendsIntroEvent: GameEvent = {
  ...friendsIntroEvent,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${festivalInductionActive} && realm >= bodyForging && ${festivalManualChosen} == 0`,
          children: [
            {
              kind: 'speech',
              character: luGian.name,
              text: `You find Lu Gian beside the pavilion on Third Mountain. He closes the register as you approach and draws six manuals from his spatial ring. "Choose one. Read it quickly and don't waste my time."`,
            },
            { kind: 'choice', choices: festivalStarterManualChoices },
            { kind: 'flag', flag: festivalManualChosen, value: '1', global: true },
            {
              kind: 'speech',
              character: luGian.name,
              pose: 'stern',
              text: `"That one? Fine. Manuals often detail a stance you can use. It's a good starting point, but don't become reliant on it. A true cultivator makes their own path."`,
            },
            {
              kind: 'speech',
              character: luGian.name,
              pose: 'stern',
              text: `"Since the Fifth Elder wants me to make something of you, I'll give you a hint that might save your life." Lu Gian crosses his arms. "Cultivation inspires competition and partnership. Don't neglect your peers, and respect your rivals."`,
            },
            {
              kind: 'speech',
              character: luGian.name,
              pose: 'smug',
              text: `"Last week, a few others joined the sect through more... traditional means." Lu Gian sneers. "Consider them your cohort. I would expect them to find you first. They will have heard of your arrival, along with half the mountains." He points a finger at your chest. "Do not embarrass the sect, or you will be my problem to deal with."`,
            },
            {
              kind: 'text',
              text: 'With a sharp flick of his wrist, Lu Gian dismisses you and walks away. You store the manual in your spatial ring and depart.',
            },
          ],
        },
      ],
    },
    ...friendsIntroEvent.steps,
  ],
};

export const festivalFriendsIntroTrigger: TriggeredEvent = {
  event: festivalFriendsIntroEvent,
  name: 'festivalFriendsIntro',
  trigger: `${festivalInductionActive} && realm > 0 && ${piLipUnlocked} == 0 && ${aeiMaUnlocked} == 0`,
  screens: ['location'],
  locations: [thirdMountainName],
};
