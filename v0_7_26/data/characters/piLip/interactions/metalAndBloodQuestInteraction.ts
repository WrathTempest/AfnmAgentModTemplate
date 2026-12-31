import { TalkCharacterInteraction } from '../../../../types';
import { getRealmQi } from '../../../../util/getMaxQi';
import { cryptOfTheFist } from '../../../locations/bodyForging/cryptOfTheFist';
import { azuriteAutomaton } from '../../../monsters/piLip/azuriteAutomaton';
import { metalAndBlood } from '../../../quests/piLip/metalAndBloodQuest';
import { metalAndBloodQuestComplete } from '../../../quests/questFlags';
import { piLipName } from '../piLipFlags';

const metalAndBloodQuestGiven = 'metalAndBloodQuestGiven';

export const metalAndBloodQuestInteraction: TalkCharacterInteraction = {
  event: [
    {
      kind: 'teamUp',
      character: piLipName,
    },
    {
      kind: 'speech',
      character: piLipName,
      text: `"{forename}, hey! Just who I wanted to see." Pi Lip says, gesturing you over with a wave. "I've found something truly fascinating, and could do with having someone I trust at my back as I look into it. You up to the challenge?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"You can count on me."`,
          children: [],
        },
        {
          text: `"Maybe another time."`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shrugging',
              text: `"Oh, that's a shame. Well, if you change your mind, I'll be here."`,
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
      character: piLipName,
      pose: 'smiling',
      text: `"I know I can." He says, smiling warmly. "Well then, come, follow me. It isn't far."`,
    },
    {
      kind: 'speech',
      character: piLipName,
      text: `As you walk side by side, Pi Lip begins to talk excitedly. "Long ago, the Azurite Empire ran on the exact same puppet-artefacts I've been trying to build, and I've been working through some of the remaining texts from that time. They were said to have stashes of puppets all over Linghe. I was curious about one in particular, and I think I've found it."`,
    },
    {
      kind: 'text',
      text: 'The two of you finally arrive at the entrance of an overgrown stone structure. Vines snake their way around decrepit stone pillars that seem to be barely holding up a sagging roof of great slabs. Worn murals decorate the stone doors at its front, barely recognisable as depictions of cultivators, beasts, and a great battle.',
    },

    {
      kind: 'choice',
      choices: [
        {
          text: '"What do you think is inside?"',
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Well, from what I've gathered, this seems to be a storage chamber for the Azurite puppet-army. There could be powerful artefacts and ancient scripts waiting for us. Secrets of crafting unseen and unknown for generations. Rare materials infused with eons of qi." A wide smile breaks out across his face. "Let's go in and find out."`,
    },
    {
      kind: 'location',
      location: cryptOfTheFist.name,
    },
    {
      kind: 'text',
      text: 'Pi Lip pushes open the creaking stone doors, revealing a musty darkness that swallows the feeble light from outside. As you step inside, a sudden feeling of foreboding washes over you.',
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'serious',
      text: `"Stay close, and we'll move carefully. Who knows what traps the ancients might've set to guard their treasures." Pi Lip says, before stepping into the darkness.`,
    },
    {
      kind: 'text',
      text: 'As you walk, your footsteps echo ominously against the stone walls. Little breaks the monotony of the simple corridor, not a side-room or rotted table, or even any sign of the small life that would normally infest something a place like this. So little, in fact, that you suddenly feel a chill run down your spine.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Look for the source of your unease.`,
          condition: {
            kind: 'socialStatistic',
            stat: 'battlesense',
            amount: 80,
          },
          children: [
            { kind: 'pose', character: piLipName, pose: 'examining' },
            {
              kind: 'text',
              text: 'It takes you but a moment to spot the tell-tale signs of a trap. The floor tiles ahead are slightly raised, and the dust on the ground is disturbed in a way that suggests something has been moving through it.',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Watch out! Trap ahead!"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'startled',
              text: `Pi Lip stops dead, his foot hovering in the air, a moment before stepping on the trap. Slowly, he draws his foot back and looks to you, his eyes wide. "G-good catch. That could have been bad, I don't want to imagine what deadly danger that could have sprung on us. I say we proceed with even more caution."`,
            },
          ],
        },
        {
          text: `Alert Pi Lip to your unease.`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'worried',
              text: `"Yeh, I feel it too. There is something... wrong with this corridor." Pi Lip says. "We should be carefu-"`,
            },
            {
              kind: 'text',
              text: 'Pi Lip stumbles forward, the floor tile beneath him sinking with an audible click. A moment passes where you both stare at one another, wide-eyed, before an series of further clicks echo through the corridor.',
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'shouting',
              text: `"Quick! Try to channel your qi into a barrier!" Pi Lip shouts, a shimmering shield springing up around him. "We need to brace ourselves!"`,
            },
            {
              kind: 'text',
              text: 'A moment later, the walls around you explode.',
            },
            { kind: 'pose', character: piLipName, pose: 'worried' },
            {
              kind: 'text',
              text: 'Thousands of tiny, razor-sharp needles fly out from every direction, slamming into your barriers like a wave of deadly metal. Pi Lip grunts beside you as he takes the same impact, the pair of you slamming together beneath the onslaught.',
            },
            {
              kind: 'changeHp',
              amount: '-hp * 0.5',
            },
            { kind: 'pose', character: piLipName, pose: 'weary' },
            {
              kind: 'text',
              text: 'Then the barrage is over. The piles of darts surrounding you shimmer, then begin to dissolve into qi, before vanishing entirely.',
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'weary',
              text: `"Ow..." Pi Lip says, nursing his arm. "I guess I need to move ahead with a lot more care. That was a close one."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Eventually, the corridor opens into a large chamber. Qi-lanterns hang from the ceiling, casting a flickering-yet-warm glow over the room. In the center stands a towering automaton, its metal frame gleaming in the fitful light. At your side, Pi Lip lets out a gasp of awe.',
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'startled',
      text: `"J-just look at it! The craftsmanship is exquisite! The detailing! The artistry! Come, {forename}, let's see if we can activate it safely." Pi Lip says, tugging your arm and pulling you into the room before you can protest.`,
    },
    {
      kind: 'text',
      text: "The moment you step over the threshold, the automaton's eyes flare to blazing life. It steps down, crashing to the stone floor with a deafening boom.",
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'worried',
      text: `"Ah. Maybe rushing in wasn't the best idea." Pi Lip mutters, before beginning to condense his qi into metallic shards. "Brace yourself, {forename}, we're in for a fight! But, uh, let's try to disable it without any excess damage!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Kinda difficult to do when it's trying to kill us!"`,
          children: [],
        },
        {
          text: `"I'll do my best!"`,
          children: [],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [azuriteAutomaton],
      victory: [
        {
          kind: 'speech',
          character: piLipName,
          pose: 'laughing',
          text: `"Yes! We did it!" Pi Lip shouts, a wide grin on his face as the automaton stumbles, then grinds to a halt. "And with minimal damage to the artefact too! I can't wait to see what secrets it holds."`,
        },
      ],
      defeat: [
        {
          kind: 'speech',
          character: piLipName,
          pose: 'shouting',
          text: `"{forename}! Hold on, I got you!" Pi Lip shouts as you fall, throwing out his hand and sending a wave of dancing weapons at the automaton. An explosion of sparks and qi fill the room as they clash, tearing each other apart in a storm of metal and light.`,
        },
        {
          kind: 'speech',
          character: piLipName,
          pose: 'weary',
          text: `Panting with exhaustion, Pi Lip lowers his arm and turns to you. "That's a shame. I really wanted to see what secrets it held. I guess I will need to just study the remains instead."`,
        },
      ],
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'thoughtful',
      text: `"Why don't you take a look around whilst I see what I can figure out here."`,
    },
    {
      kind: 'text',
      text: 'Without the threat of the attacking automaton, you can take in the contents of the room. A large cradle that once held the automaton dominates the center of the room, connected with tubing to a bank of glowing cylinders against one wall. A series of thin metal tablets are stacked against another, covered in minute, scrawling script.',
    },
    {
      kind: 'label',
      label: 'exploreRoom',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Examine the cradle',
          showCondition: 'cradleExamined == 0',
          children: [
            {
              kind: 'flag',
              flag: 'cradleExamined',
              value: '1',
              global: false,
            },
            { kind: 'pose', character: piLipName, pose: 'examining' },
            {
              kind: 'text',
              text: 'You walk over to the cradle, inspecting it closely. It is a masterpiece of intricate metalwork, with a series of faintly-glowing formations inscribed into the metal. An aura of qi pulses from where the tubing connects to its back. If you had to guess, you would say it was a charging station for the automaton.',
            },
            {
              kind: 'gotoLabel',
              label: 'exploreRoom',
            },
          ],
        },
        {
          text: 'Examine the cylinders',
          showCondition: 'cylindersExamined == 0',
          children: [
            {
              kind: 'flag',
              flag: 'cylindersExamined',
              value: '1',
              global: false,
            },
            {
              kind: 'text',
              text: 'The cylinders are warm to the touch, and glow with a soft, pulsing light. The hairs on your arms stand on end as a tingling energy runs through you from the proximity. These cylinders are filled with pure, condensed qi. You could probably siphon some off for yourself, if you wanted.',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Siphon some qi',
                  children: [
                    {
                      kind: 'text',
                      text: 'Closing your eyes, you pull some of the qi into your dantian and let it spread throughout your body. The qi feels sluggish, ancient, but intensely energizing. You feel invigorated, and ready for anything.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + getRealmQi('qiCondensation', 'Middle'),
                    },
                  ],
                },
                {
                  text: 'Leave the cylinders alone',
                  children: [
                    {
                      kind: 'text',
                      text: 'Experimenting with such ancient technology can only lead to harm. You decide to leave the cylinders alone, and move on to something else.',
                    },
                  ],
                },
              ],
            },
            {
              kind: 'gotoLabel',
              label: 'exploreRoom',
            },
          ],
        },
        {
          text: 'Examine the tablets',
          showCondition: 'tabletsExamined == 0',
          children: [
            {
              kind: 'flag',
              flag: 'tabletsExamined',
              value: '1',
              global: false,
            },
            {
              kind: 'text',
              text: 'The tablets are stacked in neat piles, with a small plaque placed above each. The script on the plaque is ancient and unfamiliar, but the tablets themselves are covered in complex arrays. Their full purpose is unclear, but you can pick out a few details from the intricate complexity. They seem to be related to modifying the automaton-artefact in some fashion, configuring the way it processes and utilizes qi.',
            },
            {
              kind: 'gotoLabel',
              label: 'exploreRoom',
            },
          ],
        },
        {
          text: 'Wait for Pi Lip to finish',
          children: [],
        },
      ],
    },
    { kind: 'pose', character: piLipName, pose: 'examining' },
    {
      kind: 'text',
      text: "You decide to wait for Pi Lip to finish his examination of the automaton, and see if he finds anything interesting. It doesn't take long for him to stand, and turn to you with a wide grin.",
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'startled',
      text: `"Now this is an impressive bit of work, I've never seen anything like it. What a marvel of craftmanship! And the qi it contains... I can't wait to see what secrets it holds. {forename}, let's get this back to my workshop so I can study it properly. Why don't you come find me in a little while. I hope I will be able to repurpose some of this learning into something we can use."`,
    },
    {
      kind: 'quest',
      quest: metalAndBlood.name,
    },
    {
      kind: 'flag',
      flag: metalAndBloodQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Once again, thank you. And I'll see you soon."`,
    },
  ],
  notifyCondition: '1',
  condition: `${metalAndBloodQuestComplete} == 0 && ${metalAndBloodQuestGiven} == 0`,
};
