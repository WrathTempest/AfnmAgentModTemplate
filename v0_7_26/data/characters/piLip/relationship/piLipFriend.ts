import { CharacterRelationshipDefinition } from '../../../../types/character';
import { piLipName } from '../piLipFlags';

export const piLipFriend: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 12,
  name: 'Friends',
  tooltip:
    'Considers you to be a reliable friend and ally within the sect, and is willing to help you as much as he can.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"You want me to travel with you for a bit? Sure! I would love to."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Lead on."`,
      },
    ],
    duration: 3,
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 10,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 1,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.07,
            scalesWithCharisma: true,
            stat: 'power',
          },
        },
      ],
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: {
        intensity: { value: 0.05, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.05, scalesWithCharisma: true, stat: 'control' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"It's been fun, but I need to focus on my own project and my own cultivation for a bit."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"I'll see you later, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Painful past',
    tooltip: "Pi Lip seems to be in a strangely pensive mood. Talk to him to see what's wrong.",
    event: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'sad',
        text: 'You find Pi Lip sitting beneath the shade of an ancient cherry blossom tree, his jaw tight and his gaze fixed on nothing. At your approach, he flashes you a weak smile, before his eyes go distant once more.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What's wrong?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'shrugging',
                text: `Pi Lip shrugs. "Nothing, not exactly. Just thinking about the past. Sit with me?"`,
              },
            ],
          },
          {
            text: `"How are you doing?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `"Just thinking about the past. Sit with me?"`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'You sit down beside him, leaning back against the tree and looking up at the clouds drifting lazily through the sky. A few long moments pass, before Pi Lip speaks up once more.',
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Before you joined the sect, what were you doing?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Living in Liang Tiao Village."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `"A place fairly close and sheltered by the Sect then. You were lucky."`,
              },
            ],
          },
          {
            text: `"Waiting for something great to happen."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `"I know that feeling. The sense that you are destined for more, the constant unfulfilled anticipation. Like a buzzing energy, preventing you from being content with your meagre life. It used to drive me wild."`,
              },
            ],
          },
          {
            text: `"Nothing really, just getting by."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `"I think that's how most people live, just taking one day at a time, overcoming one obstacle at a time. It leaves little room for hopes or dreams. I think my parents were like that."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"Before I joined the sect, I lived in a small village nestled in the mountains of the expanse beyond Shen Henda City, far beyond the protection of any sect. Only visiting wandering cultivators brought us any kind of protection, and it was through selling goods to them that we made any kind of income. My family was no exception, and it was from a young age that I learnt to craft."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'sad',
        text: `Pi Lip's gaze drifts to the horizon. "But that vulnerability eventually proved too much," he continues, his voice dropping lower. "A falling star landed too close to the village, and there were no cultivators staying with us at the time. The heavenly beasts that spilled from within..." He shudders. "Well, at least it was quick."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'sad',
        text: `"In the aftermath, I wandered the expanse alone, searching for purpose amidst the wreckage of my past. With the only cauldron I could salvage by my side, I made a living crafting for anyone I met. I would surely have died out there, if I hadn't met <i>him</i>. Forgelord."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'm so sorry you went through that"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `"Thank you, but my story is hardly unique. The world is harsh for those without power."`,
              },
            ],
          },
          {
            text: `"You were so strong"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `"I'm not sure the aimless wandering counts as strength, but thank you nonetheless."`,
              },
            ],
          },
          {
            text: `"You met Forgelord?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                text: `Pi Lip nods. "In the flesh."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"Forgelord seemed to be impressed, or at least amused, by my attempts to craft for him. He took me under his wing, guided me, taught me. For a whole year, he dragged me from one side of the expanse to the other. It was a tough life, but it saved me. Renewed my desire to live. Kindled in me a new and burning desire to improve."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'shrugging',
        text: `"Then, on my 17th birthday, he told me to go to the Nine Mountain Sect, dumped me on the outskirts of Shen Henda City, and vanished. Just like that, without any explanation or warning. With no other options, I hitched a ride with one of the guarded sect caravans making the journey south, and now here I am."`,
      },
      {
        kind: 'text',
        text: 'Pi Lip sits back, bumping his head gently against the tree trunk, and lets out a long sigh.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `"Now, my dream is to perfect the art of artefact crafting, to produce something of power that even a mundane can wield. Then no one would have to fear the ravages of the spirit beasts, and no other child would have to go through what I did".`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `He looks over at you with a rueful smile. "Quite the lofty ambition, I know. But I wouldn't be able to live with myself if I didn't try."`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'laughing',
        text: `Pi Lip lets out a quiet laugh. "Well, that's my story. Sorry for dumping it all on you, but I do feel a bit better for having done it. Thank you for listening."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I always want to know more about you"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `Pi Lip smiles. "I'm glad you find my rambling interesting."`,
              },
            ],
          },
          {
            text: `"That's what friends are for"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `"Well, then I am extremely lucky for having such a great friend."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'progressRelationship',
        character: piLipName,
      },
      {
        kind: 'text',
        text: 'You sit together in silence as the sun sets behind the mountains, casting a golden glow upon the landscape.',
      },
    ],
  },
};
