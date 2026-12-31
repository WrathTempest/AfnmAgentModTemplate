import { GameEvent, TriggeredEvent } from '../../types/event';
import { tr } from '../../util/translation';
import { huaTongName, needleFairyName } from '../characters/characterNames';
import { tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';
import {
  herbGardenName,
  nineMountainSectName,
  secondMountainName,
} from '../locations/locationNames';
import { spiritMine } from '../locations/sect/spiritMine';
import { eyesUponTheHeavensQuest } from '../quests/eyesUponTheHeavens';
import { shadowsBeneath } from '../quests/shadowsBeneath';
import { theSpiritFields } from '../quests/theSpiritFields';
import { forewomanKuangSpokenTo, huaTongSpokenTo } from '../quests/questFlags';
import { forewomanForgingGuidanceUnlocked } from '../flags/unlockFlags';

const postMeridianOpeningBreakthroughEvent: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: `As you leave the cultivation chamber, ${tidaoFeng.name} is waiting outside for you.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'monthsSincePreviousBreakthrough < 30',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: `"Congratulations on your breakthrough, one of the fastest in the sect. You'll be garnering quite some attention for that feat."`,
            },
          ],
        },
        {
          condition: 'monthsSincePreviousBreakthrough < 60',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: `"Congratulations on your breakthrough. You reached this realm quicker than most disciples manage. The elders will be taking note."`,
            },
          ],
        },
        {
          condition: 'monthsSincePreviousBreakthrough < 120',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: `"Congratulations on your breakthrough. A solid pace, steady as the seasons turn."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: `"Congratulations on your breakthrough, at last. Persistence counts for more than haste in this sect. I hope you have learned to be patient with your foundation."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Thank you, Elder Feng"`,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: `She waves her hand. "Remarkable achievements should be acknowledged, to push others to strive for greatness."`,
            },
          ],
        },
        {
          text: `"What do I need to do for the next one?"`,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: `She lets out a little laugh. "That eagerness will serve you well."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      text: tr(
        '"For the next breakthrough, to the <rlm>Qi Condensation</rlm> realm, you\'ll need to delve the depths of the <loc>Yinying Mine</loc>. The trials and tribulations you\'ll face within will help shape you into a cultivator worthy to uphold the sect."',
      ),
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: forewomanKuangSpokenTo || forewomanForgingGuidanceUnlocked,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smug',
              text: `"Someone I hear you are already quite familiar with. I won't keep you from your work there then, but make sure to talk to Forewoman Kuang again."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'pointing',
              text: tr(
                '"Go to the <loc>{loc}</loc> and talk to the <char>Forewoman</char>. She will explain more."',
                {
                  loc: spiritMine.displayName ?? spiritMine.name,
                },
              ),
            },
          ],
        },
      ],
    },
    {
      kind: 'quest',
      quest: shadowsBeneath.name,
    },

    {
      kind: 'conditional',
      branches: [
        {
          condition: `${huaTongSpokenTo} == 0`,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              text: tr(
                '"You may also find it valuable to return to the <loc>{herbGardenName}</loc> and talk to <char>{value}</char>. They should set you up to begin the process of supplying your own crafting materials."',
                {
                  herbGardenName: herbGardenName,
                  value: huaTongName,
                },
              ),
            },
            {
              kind: 'quest',
              quest: theSpiritFields.name,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'thoughtful',
      text: tr(
        '"Oh, and one more thing." She pauses, considering. "The <char>{needleFairy}</char> on the <loc>{value}</loc> has been pestering me for someone to help with her latest research. Something about collecting stellar materials."',
        { needleFairy: needleFairyName, value: secondMountainName },
      ),
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      text: `"Go speak with her, I told her you'd handle it."`,
    },
    {
      kind: 'quest',
      quest: eyesUponTheHeavensQuest.name,
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'smiling',
      text: `"I wish you heaven's speed in your cultivation, and I will find you when you break through to the next realm. Then, you can finally settle the fate between us."`,
    },
    {
      kind: 'text',
      text: `With that, she hops onto her sword and shoots away into the sky.`,
    },
  ],
};

export const postMeridianOpeningBreakthroughEventTrigger: TriggeredEvent = {
  event: postMeridianOpeningBreakthroughEvent,
  name: 'postMeridianOpeningBreakthroughEvent',
  trigger: 'realm == meridianOpening',
  screens: ['location'],
  locations: [nineMountainSectName],
};
