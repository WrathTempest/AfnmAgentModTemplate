import { CharacterRelationshipDefinition } from '../../../../types/character';
import { maxRealmAffinity } from '../../../../util/maxRealmAffinity';
import { piLipName } from '../piLipFlags';

export const piLipCloseFriend: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 15,
  name: 'Close Friends',
  tooltip:
    'A deep bond has formed between you, built on shared experiences and mutual understanding. Pi Lip seems to light up whenever you are around.',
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
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 14,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 2,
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
        intensity: { value: 0.07, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.07, scalesWithCharisma: true, stat: 'control' },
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
    name: 'Midnight Creation',
    tooltip: 'Pi Lip has been missing from his usual spots. Perhaps you should check his workshop.',
    event: [
      {
        kind: 'text',
        text: "You find Pi Lip's workshop dark and quiet, unusual for this time of day. As you approach, however, you notice a faint light flickering from within, accompanied by the sound of someone muttering under their breath.",
      },
      {
        kind: 'text',
        text: 'Through the window, you can see Pi Lip hunched over his workbench, surrounded by discarded attempts and failed prototypes. His usually neat appearance is dishevelled, and dark circles ring his eyes.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Knock gently on the door',
            children: [
              {
                kind: 'text',
                text: 'Pi Lip startles at the sound, nearly dropping the delicate array piece in his hands.',
              },
            ],
          },
          {
            text: 'Enter quietly',
            children: [
              {
                kind: 'text',
                text: 'You slip inside, but Pi Lip is so focused he only notices your presence when you stop up right beside him.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'startled',
        text: `"{forename}?" He blinks rapidly, as if trying to clear his vision. "What are you... what time is it?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"It's the middle of the night. How long have you been at this?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'startled',
                text: `"Is it?" He glances out the window, genuine surprise crossing his features. "I... I just needed to get this right."`,
              },
            ],
          },
          {
            text: `"You missed dinner. I was worried."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'worried',
                text: `"Oh." His expression softens for a moment. "I'm sorry, I just... I needed to get this right."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: "You move closer to examine his work. The bench is covered in intricate array patterns, each more complex than the last. In the center sits what appears to be a talisman, but the arrays etched into its surface are unlike anything you've seen before - they seem to pulse with an almost organic rhythm.",
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"It's a protective talisman," he explains, his exhaustion momentarily forgotten as enthusiasm creeps into his voice. "But not just any protection - it's designed to activate automatically when the wearer is in danger, even if they have no cultivation base of their own."`,
      },
      {
        kind: 'text',
        text: 'As you lean closer, you notice something strange about the array patterns. They seem familiar somehow, angular and harsh, all edges and twisting lines.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'These patterns look like Azurite script',
            condition: {
              kind: 'affinity',
              element: 'weapon',
              amount: Math.floor(maxRealmAffinity.qiCondensation * 0.75),
            },
            children: [
              { kind: 'pose', character: piLipName, pose: 'startled' },
              {
                kind: 'text',
                text: "Pi Lip's eyes widen slightly, and he quickly shuffles some papers over the arrays.",
              },
              {
                kind: 'speech',
                character: piLipName,
                pose: 'startled',
                text: `"You can read these? I... yes, they're based on some diagrams Forgelord showed me. He said they were the key to creating truly autonomous artifacts, ones that could think and act on their own."`,
              },
            ],
          },
          {
            text: 'Ask about the strange patterns',
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `"They're... special. Forgelord showed them to me, said they were the secret to creating artifacts with true autonomy. The ability to think and act on their own."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'serious',
        text: `His voice drops lower, almost conspiratorial. "But there's something strange about them. The way they pulse with qi, it's almost like... like they're alive. Sometimes I swear I can hear whispers when I work with them too long."`,
      },
      {
        kind: 'text',
        text: 'He runs a hand through his dishevelled hair, leaving it standing even more on end.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'worried',
        text: `"I've been trying to modify them, make them safer. The original diagrams..." He shudders slightly. "They required something I'm not willing to use. But if I can crack this, find another way to power the arrays..."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What did they require?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `He shakes his head. "I... I'd rather not say. But I swear I'll find another way. There has to be one."`,
              },
            ],
          },
          {
            text: 'Place a hand on his shoulder',
            children: [
              {
                kind: 'text',
                text: 'He tenses for a moment at your touch, then slowly relaxes, leaning ever so slightly into the contact.',
              },
              {
                kind: 'speech',
                character: piLipName,
                pose: 'sad',
                text: `"I have to find another way," he whispers, almost to himself.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"I keep getting stuck on the activation array. Without the... original power source, I can't get it to respond quickly enough. I've been trying to compensate with more complex <elem>weapon</elem> resonance patterns, but it's just not..." His words are interrupted by a massive yawn.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You need rest. The work will still be here tomorrow."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'weary',
                text: `"But I'm so close, I can feel it. Just a few more..." He sways slightly where he sits.`,
              },
            ],
          },
          {
            text: `"A fresh mind will see the solution more clearly."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'weary',
                text: `"I suppose you're right..." He looks longingly at his work. "Just a few more minutes..."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'You gently but firmly pull him away from the workbench. He resists for only a moment before allowing you to guide him to his feet.',
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Thank you," he mumbles, and you're not sure if he means for the intervention or something else. "Would you... would you mind coming back tomorrow? To help me test it when it's done?" There's something in his voice, a slight catch.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Of course. I'll always be here when you need me."`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'smiling' },
              {
                kind: 'text',
                text: 'A soft smile spreads across his face, and he quickly looks down at his feet, before another yawn rips its way free.',
              },
            ],
          },
          {
            text: `"I'd like that."`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'blushing' },
              {
                kind: 'text',
                text: 'His tired eyes light up, and he quickly looks away, but not before you catch the hint of a smile. Then another giant yawn bursts forth.',
              },
            ],
          },
          {
            text: `"Maybe, if I have time."`,
            children: [
              { kind: 'pose', character: piLipName, pose: 'weary' },
              {
                kind: 'text',
                text: 'He sways slightly with exhaustion, his smile faltering for just a moment. Then another giant yawn overtakes him.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'weary',
        text: `"I guess I really do need some rest." He looks around the workshop, then back at you. "Thank you for coming, for checking on me. You're always there, when I need it. I swear to be there for you to, {forename}. Whenever you need me."`,
      },
      {
        kind: 'progressRelationship',
        character: piLipName,
      },
      { kind: 'pose', character: piLipName, pose: 'examining' },
      {
        kind: 'text',
        text: 'As you help him clean up, you notice him quickly rolling up a particular diagram and tucking it away. You barely get a glimpse of the complex array patterns on it, all centered on a single core point, where the power source should be. But something about it sticks in your mind, even hours later when you have returned to your own chambers.',
      },
      {
        kind: 'text',
        text: 'That core looked like a person.',
      },
    ],
  },
};
