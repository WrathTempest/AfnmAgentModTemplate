import { LocationEvent } from '../../types/location';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMaleCultivator2 } from '../characters/genericMaleCultivator2';
import { healingPillMap, healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { pulseHealPillPlusMap } from '../items/pills/combatPills/pulseHealPill';
import { shenHendaCityName } from '../locations/locationNames';
import { angryGenericMaleCultivator } from '../monsters/encounterEnemies/angryGenericMaleCultivator';
import { angryGenericMaleCultivator2 } from '../monsters/encounterEnemies/angryGenericMaleCultivator2';
import {
  huoKeyIIICorrupt,
  jinKeyIIICorrupt,
  muKeyIIICorrupt,
  shuiKeyIIICorrupt,
  tuKeyIIICorrupt,
} from '../mysticalRegion/keys/corruptKey';

export const luBinDisagreementEncounter: LocationEvent = {
  rarity: 'incandescent',
  condition: 'hp > maxhp*0.5 && realm == 3',
  event: [
    {
      kind: 'text',
      text: `Walking through the tomb grounds, you are forced to quickly dodge as something barrels past you. You stand to the side to see two cultivators engaged in a fight while arguing.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'shouting',
      text: `"Stop running! You snake, give what you owe me. I won't let you off if you keep running!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      pose: 'angry',
      text: `"I have already given what you asked! I found more than expected on that delve, those resources are not included in our agreement!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Stop the fight',
          children: [
            {
              kind: 'text',
              text: `Quickly acting, you stand in between the two cultivators in the lull of their battle.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Stop your fighting, what is making the two of you act like fools here?"`,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          text: 'Ignore them',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    { kind: 'setMultiCharacter', left: [genericMaleCultivator.name], right: [genericMaleCultivator2.name] },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      text: `"This rat owes me the remainder of the spoils from a mystical region delve I sponsored!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      pose: 'angry',
      text: `"That's not the case! Our agreement was for me to provide the spoils from the three treasure chambers! The region distorted for some reason and I landed in an additional chamber. I fought unprepared and staking my life, that last treasure belongs to me!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `"It was <i>my</i> key, purchased by <i>me</i>. It doesn't matter what changes occurred, you were paid to bring the rewards to me, that includes the additional one!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Split the loot and assuade the wealthy cultivator.`,
          condition: {
            kind: 'socialStatistic',
            stat: 'charisma',
            amount: 450,
          },
          children: [
            {
              kind: 'text',
              text: `You oversee the distribution of treasures, ensuring the delver keeps his additional reward, while the wealthy cultivator gets all the presumed treasures from the delve.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'angry',
              text: `"How is this any different than what he suggested? What about my investment?" The anger in his eye's growing noticeably.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"You paid for the key, with an expected return and you've received your dues. You're changing the terms by demanding more after the fact."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: genericMaleCultivator2.name,
              text: `"That's what I was trying to tell him. I wasn't going to run off with anything he was owed from our initial agreement."`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'smug',
              text: `The wealthy cultivator snorts before saying. "Fine. I at least got what I asked for, but I want nothing to do with the either of you after this."`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator2.name,
              pose: 'weary',
              text: `"At least we agree on something..."`,
            },
            { kind: 'setCharacter', character: genericMaleCultivator2.name },
            {
              kind: 'text',
              text: `The wealthy cultivator gets on his mount and departs, after which the remaining cultivator turns to you.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator2.name,
              pose: 'bowing',
              text: `"Thank you for your assistance, you handled everything very cleanly. Most people wouldn't have even bothered, so thank you. I don't know how long that would've gone on for if you didn't intervene."`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator2.name,
              pose: 'offering',
              text: `"As thanks, I'll give you these supplies. I was going to continue doing some more exploration, but I'm going to take a break now that this has happened."`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: healingPillPlusMap.qiCondensation,
                  amount: '5',
                },
                {
                  item: pulseHealPillPlusMap.qiCondensation,
                  amount: '5',
                },
              ],
            },
            {
              kind: 'dropItem',
              items: [
                {
                  item: shuiKeyIIICorrupt,
                  amount: '1',
                },
                {
                  item: huoKeyIIICorrupt,
                  amount: '1',
                },
                {
                  item: jinKeyIIICorrupt,
                  amount: '1',
                },
                {
                  item: muKeyIIICorrupt,
                  amount: '1',
                },
                {
                  item: tuKeyIIICorrupt,
                  amount: '1',
                },
              ],
              count: '3',
            },
          ],
        },
        {
          text: 'Side with the man who entered the mystical region.',
          children: [
            {
              kind: 'speech',
              character: genericMaleCultivator2.name,
              pose: 'smug',
              text: `"Hah! See that, any other person would clearly see it as I do! That final room's treasure is mine!"`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'angry',
              text: `"I don't care what some nobody involved says, I'll just take care of {him/her} before dealing with you!"`,
            },
            {
              kind: 'combat',
              enemies: [angryGenericMaleCultivator],
              victory: [
                {
                  kind: 'text',
                  text: `The angered cultivator falls back into a cloud of dust before scrambling to his feet and pointing at the other cultivator.`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator.name,
                  pose: 'stern',
                  text: `"Fine, take your treasure, but you better uphold the deal still!"`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator2.name,
                  pose: 'weary',
                  text: `"That's what I've been trying to do all along!" The cultivator sighs and turns to you. "Thank you for helping me there, it was becoming a major headache. I mean, I can't just attack my employer..."`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator2.name,
                  pose: 'offering',
                  text: `"I can't give much, but I have some pills leftover from my delve, so you can have them."`,
                },
                {
                  kind: 'addItem',
                  item: healingPillMap.qiCondensation,
                  amount: '5',
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator2.name,
                  pose: 'bowing',
                  text: `"Most people would've ignored us, so thank you again. Good luck in your mystical region delves!"`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: genericMaleCultivator.name,
                  pose: 'smug',
                  text: `"I had thought you'd be worth something, sticking your head where it doesn't belong. Next time mind your business!"`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator2.name,
                  pose: 'worried',
                  text: `"Listen, I don't know {him/her}, they interrupted on their own acc-"`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator.name,
                  pose: 'angry',
                  text: `"I don't care, get back here and give me my treasures!"`,
                },
                {
                  kind: 'text',
                  text: `The two cultivators rush off, continuing their feud. The flames of anger burning hotter with your failed intervention.`,
                },
                {
                  kind: 'favour',
                  amount: '-1',
                },
              ],
            },
          ],
        },
        {
          text: 'Side with the man who purchased the mystical region key.',
          children: [
            {
              kind: 'speech',
              character: genericMaleCultivator2.name,
              pose: 'angry',
              text: `"Are you kidding me? I'm the one who was sucked into a dangerous extra region and had to fight for my life for this treasure! I'm not giving it away! If you try to stop me, I'll beat you out of my way!"`,
            },
            {
              kind: 'combat',
              enemies: [angryGenericMaleCultivator2],
              victory: [
                {
                  kind: 'text',
                  text: `The angered cultivator stumbles back and a small amount of blood leaks from his mouth.`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator2.name,
                  pose: 'weary',
                  text: `"Okay... I get it. I'll hand over all I got from the Mystical Region. Thank you for holding back.`,
                },
                {
                  kind: 'text',
                  text: `The Mystical Region delver walks forward to hand his spatial ring over to his wealthy employer.`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator.name,
                  pose: 'smug',
                  text: `The employer sneers after checking the spatial ring. "See, why'd you have to make this so difficult? Thanks to this helpful cultivator, this got wrapped up exactly as it should've."`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator.name,
                  pose: 'offering',
                  text: `"Now, as for thanks." The wealthy cultivator approaches you and hands you a spatial ring. "I deserved these treasures anyway, but I suppose you <i>did</i> save me some time, so a reward is justified. In there is a paltry sum of spirit stones."`,
                },
                {
                  kind: 'money',
                  amount: '22000',
                },
                {
                  kind: 'text',
                  text: `Both cultivators separate and walk away, one aggrieved and the other smugly pleased.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: genericMaleCultivator2.name,
                  pose: 'angry',
                  text: `"Why do you think <i>I'M</i> the one who dove into the Mystical Region? Be glad I didn't kill you too!"`,
                },
                { kind: 'setCharacter', character: genericMaleCultivator.name },
                {
                  kind: 'text',
                  text: `Rushing away, the remaining cultivator turns to you with fury in his eyes.`,
                },
                {
                  kind: 'speech',
                  character: genericMaleCultivator.name,
                  pose: 'angry',
                  text: `"You're useless! You've wasted my time, you worthless butt-in!"`,
                },
                {
                  kind: 'text',
                  text: `The remaining cultivator flies off, chasing after the other. The renewed discourse is louder, fiercer, and much more disturbing than previously.`,
                },
                {
                  kind: 'reputation',
                  name: shenHendaCityName,
                  amount: '-1',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
