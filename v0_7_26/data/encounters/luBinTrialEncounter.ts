import { LocationEvent } from '../../types/location';
import { alpha } from '../../util/alphaBuff';
import { eccentricLong } from '../characters/eccentricLong';
import { genericWoman8 } from '../characters/genericWoman8';
import { encounterTrialRecipe } from '../items/recipes/misc/encounterTrialRecipe';
import { copperPuppet } from '../monsters/encounterEnemies/copperPuppet';
import { huoKeyIII, huoKeyIIIPlus } from '../mysticalRegion/keys/huoKey';
import { jinKeyIII, jinKeyIIIPlus } from '../mysticalRegion/keys/jinKey';
import { muKeyIII, muKeyIIIPlus } from '../mysticalRegion/keys/muKey';
import { shuiKeyIII, shuiKeyIIIPlus } from '../mysticalRegion/keys/shuiKey';
import { tuKeyIII, tuKeyIIIPlus } from '../mysticalRegion/keys/tuKey';
import { longTrialOne } from './encounterFlags';

export const luBinTrialEncounter: LocationEvent = {
  rarity: 'incandescent',
  triggerChance: 0.07,
  event: [
    {
      kind: 'text',
      text: `Walking through the tomb you hear the bustling sound of a crowd, and notice a large group gathered to the side. As you approach closer, you can hear what everyone is gathered for.`,
    },
    { kind: 'setMultiCharacter', left: [eccentricLong.name], right: [genericWoman8.name] },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'shouting',
      text: `"Come now, someone amongst you must be capable. Who wants to attempt next?"`,
    },
    {
      kind: 'text',
      text: `The crowd starts a mixed response of jeers, cheers, and boos. Eventually, a female cultivator steps up to speak.`,
    },
    {
      kind: 'speech',
      character: genericWoman8.name,
      pose: 'smug',
      text: `"Enough of your nonsense old man. Your requirements are ridiculous and inflated. Clearly no one at our level can achieve what you ask." Scoffing and infumed, the woman turns and storms away.`,
    },
    { kind: 'setCharacter', character: eccentricLong.name },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'shouting',
      text: `"Nonsense, you rabble might be inept, but that's your fault, not this old man's." The old man sees you in the crowd and his eyes glint before he shouts out once more. "You there! Step forward, I can sense that you might just be what I'm looking for!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Me...?"`,
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'pointing',
              text: `"Yes, <i>YOU</i>. Quickly get up here already."`,
            },
          ],
        },
        {
          text: `Step forward.`,
          children: [
            {
              kind: 'text',
              text: `The crowd goes wild once again, many of the members near you slapping your back in support as you walk forward.`,
            },
          ],
        },
        {
          text: `"No, I'd rather not."`,
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'weary',
              text: `"Bah, youngins these days. No spine."`,
            },
            {
              kind: 'text',
              text: `The crowd boos as you turn to leave.`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      text: `"Now that you're up here, I have two simple tests I'm giving. You can choose, are you a fierce fighter, or a more refined type?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"My combat abilities are unmatched."`,
          condition: {
            kind: 'socialStatistic',
            stat: 'battlesense',
            amount: 100,
          },
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Very fierce indeed! Well let's put that to the test then!"`,
            },
            {
              kind: 'combat',
              enemies: [copperPuppet],
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Good, yes very good! Excellent showing. You are quite the capable youngster!"`,
                },
                {
                  kind: 'text',
                  text: `The crowd shouts in excitement, 'A victory at last!' All around you see the excitement and cheers at your success!`,
                },
                {
                  kind: 'flag',
                  flag: longTrialOne,
                  global: true,
                  value: `1`,
                },
                {
                  kind: 'analytics',
                  type: 'progression',
                  eventName: 'eccentricLongMet',
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"You've satisfied this old man, and passed the test. All that's left is your reward! Given the area I imagine you must be trying to enter the tomb? You can choose from some of these keys this old man has lying around."`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"Ahh, that's unfortunate. I was hoping someone would be capable of impressing this old man. What a shame."`,
                },
                {
                  kind: 'text',
                  text: `The crowd grumbles at another defeat and more and more people scatter in annoyance and disappointment. You lower you head and quickly leave in embarassment, remembering your bold words upon stepping on the stage.`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Jin Key',
                  children: [
                    {
                      kind: 'addItem',
                      item: { name: jinKeyIIIPlus.name },
                      amount: '1',
                    },
                  ],
                },
                {
                  text: 'Huo Key',
                  children: [
                    {
                      kind: 'addItem',
                      item: { name: huoKeyIIIPlus.name },
                      amount: '1',
                    },
                  ],
                },
                {
                  text: 'Tu Key',
                  children: [
                    {
                      kind: 'addItem',
                      item: { name: tuKeyIIIPlus.name },
                      amount: '1',
                    },
                  ],
                },
                {
                  text: 'Mu Key',
                  children: [
                    {
                      kind: 'addItem',
                      item: { name: muKeyIIIPlus.name },
                      amount: '1',
                    },
                  ],
                },
                {
                  text: 'Shui Key',
                  children: [
                    {
                      kind: 'addItem',
                      item: { name: shuiKeyIIIPlus.name },
                      amount: '1',
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"It wasn't quite what I expected, but at least someone was capable enough to pass a test. I will return, and at that time I hope this region can improve by then."`,
            },
            {
              kind: 'text',
              text: `With a sweep of his sleeve, the old man flies off in a blink of an eye.`,
            },
          ],
        },
        {
          text: `"I can synthesize anything you ask me to."`,
          condition: {
            kind: 'socialStatistic',
            stat: `craftskill`,
            amount: 150,
          },
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'laughing',
              text: `Oh, confident are we? Then let's see if it's more than just talk!"`,
            },
            {
              kind: 'crafting',
              recipe: encounterTrialRecipe.name,
              basicCraftSkill: 1,
              perfectCraftSkill: 2,
              noCompanionBuff: true,
              perfect: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'shouting',
                  text: `"Excellent! Absolutely excellent! I knew I was right about you!"`,
                },
                {
                  kind: 'text',
                  text: `The crowd bursts into a booming explosion of noise! Cheers and hollers, the entire group clapping with fervor.`,
                },
                {
                  kind: 'flag',
                  flag: longTrialOne,
                  global: true,
                  value: `1`,
                },
                {
                  kind: 'analytics',
                  type: 'progression',
                  eventName: 'eccentricLongMet',
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"You've exceeded this old man's expecations, and passed the test brilliantly. All that's left is your reward! Given the area I imagine you must be trying to enter the tomb? You can choose from some of these keys this old man has lying around."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Jin Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: jinKeyIIIPlus.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Huo Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: huoKeyIIIPlus.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Tu Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: tuKeyIIIPlus.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Mu Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: muKeyIIIPlus.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Shui Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: shuiKeyIIIPlus.name },
                          amount: '1',
                        },
                      ],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"At least this trip wasn't a complete waste of time. A stunning talent stands out amongst you, hopefully the rest of you will catch up. I will return eventually, and at that time I hope to see better results."`,
                },
                {
                  kind: 'text',
                  text: `With a sweep of his sleeve, the old man flies off in a blink of an eye.`,
                },
              ],
              basic: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Splendid work. Just as I had suspected. Give it up for our young crafter here!"`,
                },
                {
                  kind: 'text',
                  text: `The crowd cheers and claps. With someone finally clearing the old mans tests, many frustrations are vented through shouts of glee.`,
                },
                {
                  kind: 'flag',
                  flag: longTrialOne,
                  global: true,
                  value: `1`,
                },
                {
                  kind: 'analytics',
                  type: 'progression',
                  eventName: 'eccentricLongMet',
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"You've satisfied this old man, and passed the test. All that's left is your reward! Given the area I imagine you must be trying to enter the tomb? You can choose from some of these keys this old man has lying around."`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Jin Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: jinKeyIII.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Huo Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: huoKeyIII.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Tu Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: tuKeyIII.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Mu Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: muKeyIII.name },
                          amount: '1',
                        },
                      ],
                    },
                    {
                      text: 'Shui Key',
                      children: [
                        {
                          kind: 'addItem',
                          item: { name: shuiKeyIII.name },
                          amount: '1',
                        },
                      ],
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"It wasn't quite what I expected, but at least someone was capable enough to pass a test. I will return, and at that time I hope this region can improve by then."`,
                },
                {
                  kind: 'text',
                  text: `With a sweep of his sleeve, the old man flies off in a blink of an eye.`,
                },
              ],
              failed: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"A shame. I can tell you have some skill, but alas, the result..."`,
                },
                {
                  kind: 'text',
                  text: `Quickly fleeing from the crowd in embarassment, you hear the jeers of the crowd slowly fade as you get away.`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          text: `"I am unmatched in both of your categories. I'll take them both on."`,
          condition: {
            kind: 'multiple',
            conditions: [
              {
                kind: 'socialStatistic',
                stat: 'craftskill',
                amount: 175,
              },
              {
                kind: 'socialStatistic',
                stat: 'battlesense',
                amount: 115,
              },
            ],
          },
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Those are extremely arrogant words, but I accept! I'll have to raise the difficulty just a hair after your display of overflowing confidence, however."`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              text: `"Then first, we shall start with the combat! Try to defeat this!"`,
            },
            {
              kind: 'combat',
              enemies: [alpha(copperPuppet)],
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'shouting',
                  text: `"Incredible! Even as strong as it was, you still emerge victorious! Maybe it wasn't just arrogance. On to the next test, can you succeed again?"`,
                },
                {
                  kind: 'text',
                  text: `The crowd is shocked and has fallen silent. None of the previous contenders faced anything close to what just appeared. Murmurs of disbelief start softly amongst some of the more powerful members.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"Quite a lackluster showing, and after all those bold claims as well. You got this old man's hopes up, but you just wasted everyone's time. Get out of here."`,
                },
                {
                  kind: 'text',
                  text: `With a scarlet red face, you rush to get away from the crowd.`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'offering',
              text: `"Now, try this recipe. You might be a skilled combatant, but are you as skilled as you say in refining as well? I will accept nothing but perfection, my pride is on the line here!"`,
            },
            {
              kind: 'crafting',
              recipe: encounterTrialRecipe.name,
              basicCraftSkill: 1,
              perfectCraftSkill: 2,
              noCompanionBuff: true,
              perfect: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'shouting',
                  text: `"Incredible! This is simply unbelievable. You are so skilled in both paths despite your age?! Your talent is almost unheard of!"`,
                },
                {
                  kind: 'text',
                  text: `After a brief moment to register the results, the crowd bursts into unprecedented levels of mayhem. Many members of the crowd could barely keep up with the fierce combat, but to then witness a total change to a stoic and focused effort in production has left them baffled and amazed.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"To be honest I had never expected anyone to do what you've done! My old pride got the best of me and I went overboard with the difficulty in my excitement and you still blew those difficulties away!"`,
                },
                {
                  kind: 'flag',
                  flag: longTrialOne,
                  global: true,
                  value: `1`,
                },
                {
                  kind: 'analytics',
                  type: 'progression',
                  eventName: 'eccentricLongMet',
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'offering',
                  text: `"You deserve a fitting reward for this accomplishment, but this old man doesn't have much. Since we're at the tomb of Lu Bin, take all these keys I brought with me, I can't use them anyway."`,
                },
                {
                  kind: 'addMultipleItem',
                  items: [
                    {
                      item: jinKeyIIIPlus,
                      amount: '1',
                    },
                    {
                      item: huoKeyIIIPlus,
                      amount: '1',
                    },
                    {
                      item: tuKeyIIIPlus,
                      amount: '1',
                    },
                    {
                      item: muKeyIIIPlus,
                      amount: '1',
                    },
                    {
                      item: shuiKeyIIIPlus,
                      amount: '1',
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'offering',
                  text: `"These old useless things aren't enough, take some of this old man's pocket change too!"`,
                },
                {
                  kind: 'money',
                  amount: '15000',
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'thoughtful',
                  text: `The old man's gaze stays on you for a moment, before sweeping across the crowd. "I'll return after some travels around the continent, I hope to see you again if fate allows. Farewell!"`,
                },
                {
                  kind: 'text',
                  text: `With a flourish, the old man flies up, and at a speed you can't follow, he disappears.`,
                },
              ],
              basic: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"Hmm, well you succeeded I suppose. I realize I might have gotten too excited earlier. I'm a bit disappointed, but you didn't fail either test per se..."`,
                },
                {
                  kind: 'text',
                  text: `The crowd snaps out of it's stupor and registers the results of the showing. Many people are shocked at your display, but after some time many of the members seem to feel it wasn't too far out of the realm of possibility. Congratulations come forth, some a bit less heartfelt than others.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'offering',
                  text: `"Despite that, this old man's word is his law. Since you didn't complete the test as I set forth, I can only give you this as a consolation prize."`,
                },
                {
                  kind: 'flag',
                  flag: longTrialOne,
                  global: true,
                  value: `1`,
                },
                {
                  kind: 'analytics',
                  type: 'progression',
                  eventName: 'eccentricLongMet',
                },
                {
                  kind: 'money',
                  amount: `10000`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"I'll eventually return, and I hope when I do, you grow into those words you said earlier. Farewell, and until next time!"`,
                },
              ],
              failed: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"I had high expectations after your bold words, but it seems you overestimated yourself somewhat. Next time assess yourself first."`,
                },
                {
                  kind: 'text',
                  text: `The crowd finally breaks from their stupor. Some weak cheers for your combat performance are heard, but many are secretly glad you didn't succeed at both.`,
                },
                {
                  kind: 'text',
                  text: `You quickly walk out of the crowd, disappointed and ashamed.`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          text: `"Your requirements are beyond me."`,
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'shouting',
              text: `"Bah, you too? The whole lot of you are hopeless."`,
            },
            { kind: 'pose', character: eccentricLong.name, pose: 'weary' },
            {
              kind: 'text',
              text: `After sighing, the old man packs his stuff up and prepares to leave while the crowd laughs and boos him.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              text: `"I will return eventually, I hope at that time this region doesn't disappoint so much." The old man takes another look at you before shaking his head and leaving.`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
  condition: `${longTrialOne} == 0 && (hp > maxhp*0.5)`,
};
