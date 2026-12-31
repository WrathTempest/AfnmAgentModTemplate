import { Quest } from '../../../types/quest';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { diaoShuName } from '../../characters/characterNames';
import { curator } from '../../characters/curator';
import { shiShu } from '../../characters/shiShu';
import { fourthMountainName } from '../../locations/locationNames';
import {
  blossomTextFragments,
  diaoShuMovesToWitheredBloomRuin,
  dongTiaoTranslationUnlocked,
  foundersMarkUnlocked,
  seenBlossomText,
  tapestryDiscovered,
  tapestryTranslated,
} from '../questFlags';

export const threadsOfRevelation: Quest = {
  name: 'Threads of Revelation',
  description: 'Diao Shu has asked you to investigate the Withered Bloom Ruin.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: 'Travel to the Withered Bloom Ruin in the north of the Northern Wastes, and discover what lies within.',
      completionCondition: tapestryDiscovered,
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Return to Diao Shu at the research camp in the Northern Wastes.',
      event: [
        {
          kind: 'speech',
          character: diaoShuName,
          text: `"Ah, you're back. Find anything interesting?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Tell Diao Shu about the tapestry.',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"That's fascinating! I've never seen anything like it. I wonder what it means. You had a vision when you touched it, you say? Curiouser and curiouser."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Can you help me decipher it?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'thoughtful',
          text: `"Maybe. Eventually. Translating ancient texts is a delicate process, and relies heavily on having enough samples with known texts to cross-reference. Given you've seen this example, maybe you can search the wastes for others like it. Bring any and all pieces you find back to me, and maybe I can piece it all together."`,
        },
        {
          kind: 'flag',
          flag: seenBlossomText,
          value: '1',
          global: true,
        },
      ],
    },
    {
      kind: 'flagValue',
      flag: blossomTextFragments,
      value: 2,
      hint: 'Search the wastes for two other fragments of the floral text ({value} found).',
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Return to Diao Shu at the research camp in the Northern Wastes.',
      event: [
        {
          kind: 'speech',
          character: diaoShuName,
          text: `"Ah, you're back. Did you find the fragments?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Hand her the text fragments.',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'startled',
          text: `Taking the stones, she looks them over for a long moment, before her eyes widen. "Wait. <i>This</i> is the text you found!? Why didn't you say so!? You know what this is!?" Her voice raises in frantic excitement.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Something of Dong Tiang?"`,
              condition: {
                kind: 'affinity',
                element: 'blossom',
                amount: Math.floor(maxRealmAffinity['coreFormation'] * 0.75),
              },
              hideIfDisabled: true,
              children: [
                {
                  kind: 'speech',
                  character: diaoShuName,
                  pose: 'examining',
                  text: `Diao Shu pauses, her gaze settling on you. "Well, with that much <elem>blossom</elem> this text must be singing to you. Yes, this is the language used by Dong Tiang. It was said his empire stretched all the way up to here, but we never had any proof. This is it! This is the proof!"`,
                },
              ],
            },
            {
              text: '"Uh, no?"',
              children: [
                {
                  kind: 'speech',
                  character: diaoShuName,
                  pose: 'examining',
                  text: `"This is the language used by Dong Tiang. The progenitor of the <elem>blossom</elem> arts. It was said his empire stretched all the way up to here, but we never had any proof. This is it! This is the proof!"`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          text: `"Still, these fragments won't be enough to translate these works. We need more. Much more. And I know where to get it. Head back to Shen Henda City, talk to my sister. The archives will surely have other samples, or will know where to find them. Tell her I sent you."`,
        },
      ],
    },
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: 'Return to Shen Henda City and speak to Shi Shu.',
      event: [
        {
          kind: 'speech',
          character: shiShu.name,
          text: `Shi Shu looks up at you as you approach her, placing the papers she is holding to the side atop a stack of similar ones. "Oh welcome, did you need help finding something?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Your sister sent me."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'weary',
          text: `"Diao? What does she need now? If it's another formation then tell her I'm not some sort of <i>formation dispenser</i>! I have my own work and..."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Explain the tapestry.`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `Immediately her tirade cuts off and she smiles. "Oh. Well. Now that is different. I can help with that. Do you have the fragments with you?"`,
        },
        {
          kind: 'text',
          text: 'Taking the chunks of ancient script from you, she looks them over with a critical eye.',
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'examining',
          text: `"Yes, Dong Tiang era script, there's no doubt about it. But its a strange dialect, I can't say I recognise all these symbols. An uncommon subject matter, maybe?"`,
        },
        {
          kind: 'text',
          text: 'She sits back, pushing her glasses up her nose and closing her eyes for a moment. When she opens them again, she looks at you with determination.',
        },
        {
          kind: 'speech',
          character: shiShu.name,
          text: `"I can help you with this. But I need something first. Dong Tiang's empire was vast, but his capital, where it all began, was a city known as Shucheng. Located in the site of your very sect. Your elders have been very tight-lipped on any remnants from that time, from any time in fact, but I know they have them. I want them. Bring me something from Shucheng, and I can help you."`,
        },
      ],
    },
    {
      kind: 'speakToCharacter',
      character: curator.name,
      hint: 'Return to your sect and speak to the Curator about Shucheng.',
      event: [
        {
          kind: 'speech',
          character: curator.name,
          pose: 'smiling',
          text: `"Good day, disciple." The curator says, his voice dry and raspy. "What can I do for you?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Ask about Shucheng.',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: curator.name,
          text: `"Shucheng? What do you want to know about that place?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Ask about any remaining remnants from that time.',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: curator.name,
          pose: 'serious',
          text: `"There's the old ruins of course, but they're nothing more than rock and dust, and I doubt you're asking about that. You're here by that archivist from Shen Henda, aren't you." The curator raises a mollifying hand before you can open your mouth. "No need to make excuses, she's been trying to get her hands on the sect relics for decades. Not that the sect would ever give out any of its unique possessions to an outsider, of course."`,
        },
        {
          kind: 'speech',
          character: curator.name,
          text: `"You, on the other hand, are different. You've done a lot for the sect, and I think you've earned the right to see some of our more... unique possessions. I can't give you anything, but I can show you. Come with me."`,
        },
        {
          kind: 'location',
          location: fourthMountainName,
          updatePlayerLocation: true,
        },
        {
          kind: 'flag',
          flag: `shownFourthMountain`,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: 'The curator leads you through the sect and to the lower slopes of the fourth mountain.',
        },
        {
          kind: 'speech',
          character: curator.name,
          pose: 'pointing',
          text: `"Up there is where the founder first meditated upon the truth behind qi and its utilisation. It's where she first discovered the principles of the <elem>fist</elem> arts. It's also where she left her first mark."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"The founder's mark?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: curator.name,
          text: `"An echo of her soul, left to guide those who come later. Now what is curious about this one specifically, is that it is constructed from a relic of Shucheng. You can find it up the slopes, if you're interested."`,
        },
        {
          kind: 'speech',
          character: curator.name,
          pose: 'smiling',
          text: `"And whilst you're there, why don't you challenge the mark yourself. If the founder deems you worthy, then you can receive her guidance. If not, then you can't. Simple as that. Good luck, disciple."`,
        },
      ],
    },
    {
      kind: 'event',
      hint: "Investigate the founder's mark on the fourth mountain.",
      event: {
        location: fourthMountainName,
        steps: [
          {
            kind: 'text',
            text: "You climb the mountain to the location the curator indicated. A large building stands before you, its surface covered in tightly woven script. The same floral script that you saw in the ruin in the wastes. Dong Tiang's script.",
          },
          {
            kind: 'text',
            text: "However, there's no chance you are carrying this entire building back to Shi Shu. So instead, you step up, pull out a sheet of paper, and begin to copy the script. It's slow work, but you manage to get it all before the sun sets. Hopefully, this will give her the information she needs.",
          },
          {
            kind: 'flag',
            flag: foundersMarkUnlocked,
            value: '1',
            global: true,
          },
        ],
      },
    },
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: 'Return to Shen Henda City and speak to Shi Shu.',
      event: [
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `Shi Shu looks up at you as you approach her, her eyes lighting with excitement. "Did you get it?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Not the original, but here, copies."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'examining',
          text: `She accepts the stack of papers from you, her eyes poring over your brushwork. "Yes, yes. This is it, this is what I needed. I can see here is the context I was missing to translate the remaining characters. This is a great help, thank you."`,
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'thoughtful',
          text: `"Give me some time, and I should be able to create a translation table for you to use. Now, be off, I need to get to work."`,
        },
      ],
    },
    {
      kind: 'wait',
      months: 5,
      hint: 'Wait for Shi Shu to finish translating the text.',
    },
    {
      kind: 'speakToCharacter',
      character: shiShu.name,
      hint: 'Return to Shi Shu to get the translation.',
      event: [
        {
          kind: 'speech',
          character: shiShu.name,
          text: `Shi Shu looks up at you as you approach her, setting aside a stack of papers. "Ah, good to see you. I've finished the translation. Here, take it."`,
        },
        {
          kind: 'text',
          text: 'She hands you a small journal, filled with translations of the ancient script. With this, you feel confident returning and reading the tapestry in the Withered Bloom Ruin.',
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'translationGuideObtained',
        },
        {
          kind: 'speech',
          character: shiShu.name,
          pose: 'smiling',
          text: `"I hope you find it useful."`,
        },
        {
          kind: 'flag',
          flag: dongTiaoTranslationUnlocked,
          value: '1',
          global: true,
        },
      ],
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Return to Diao Shu and show her the translation guide.',
      event: [
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'examining',
          text: `"Aha! You have the translation I see. I knew my sister would pull through, eventually. Come, come! Let us see what secrets this ancient tapestry holds. Last one there's a lazy ratascar!"`,
        },
        {
          kind: 'text',
          text: 'With that, she races off and vanishes into the wastes.',
        },
        {
          kind: 'flag',
          flag: diaoShuMovesToWitheredBloomRuin,
          value: '1',
          global: true,
        },
      ],
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Meet Diao Shu at the Withered Bloom Ruin and read the tapestry.',
      event: [
        {
          kind: 'text',
          text: 'You return to study the stone tapestry, only to find Diao Shu already there. She turns from her studies of the twisting patterns of flowers to regard you with a smile.',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Finally made it, huh? I've been waiting for you. Come, come, hand over the guide! Let's see what this old thing has to say."`,
        },
        {
          kind: 'text',
          text: 'Eagerly, she snatches the translation guide from your hands and begins frantically flicking through, mumbling to herself all the while.',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'thoughtful',
          text: `"Right. Yes. I thought so. Cryptic old fool, wasn't he. But, can't hide it from me, no sir. Here we go. Ahem.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"So, what does it say?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'laughing',
          text: `Diao Shu looks up at you, then shrugs. "Yeh, I don't know. Pretty complex all this, isn't it." She pauses for a moment as your jaw drops, then she bursts into laughter. "Ha! You should see your face! No, no, I'm just messing with you. Sort of. It's going to take me a little while to translate all this, but what I <i>can</i> make out is as follows."`,
        },
        {
          kind: 'speech',
          character: diaoShuName,
          text: `She clears her throat, then begins to speak with a theatrical voice. "Qi. Techniques. Intertwined in such a fundamental way, yet apart. Blood was all the world knew, ever since the cursed demon Gong ascended. I have brought blossom, life in its purest form. Yet they are still connected. There is a resonance between the styles, and with other, more esoteric forms I do not yet understand. I have left my discoveries in the chambers connected to this one. May they be of use, if you can attune to their truths."`,
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `Pausing, she smiles and returns to her normal tone. "What do you think, pretty interesting isn't it? Secret techniques, hidden within the ruins. <i>Treasure</i>. Want to go seek it out?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Yes, let's go."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"That's the spirit! But you be off, I'm going to translate the rest of this. I'll send it to my sister once its complete, so you can find it in the archives. Now, go on, go on. Treasure awaits!"`,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'tapestryTranslated',
        },
        {
          kind: 'flag',
          flag: tapestryTranslated,
          value: '1',
          global: true,
        },
      ],
    },
  ],
  rewards: [],
};
