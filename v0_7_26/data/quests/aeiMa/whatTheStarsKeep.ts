import { Quest } from '../../../types/quest';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { fallingStarObservatoryName } from '../../locations/locationNames';

export const whatTheStarsKeep: Quest = {
  name: 'What the Stars Keep',
  description: 'Aei Ma has found something at the Falling Star Observatory. She wants you there.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: `Meet Aei Ma at the ${fallingStarObservatoryName}.`,
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'text',
            text: 'The observatory roof is open to the sky, the brass tracking rings locked in position around a single point of light low on the horizon. Aei Ma is standing at the far edge of the platform with her back to the stairs, her red hair loose and whipping in the wind off the peaks. A folded piece of paper sits on the instrument housing beside her, held down by a river stone.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'serious',
            text: `She hears you on the stairs before you reach the top. "Close the hatch behind you." She does not turn yet. "I don't want anyone else up here for this."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What's going on?"`,
                children: [
                  {
                    kind: 'text',
                    text: 'Aei Ma turns from the rail. Her jaw is set, but the hand holding the folded paper is white-knuckled.',
                  },
                ],
              },
              {
                text: 'Step up beside her.',
                children: [
                  {
                    kind: 'text',
                    text: 'She glances at you when you reach the rail, and the corner of her mouth lifts.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'serious',
            text: `Aei Ma picks up the folded paper and holds it out. It is a letter, the ink faded and the characters small and tight. "One of the archivists found this in a sealed crate last month. It was addressed to my mother." Her hand is steady. "It never reached her."`,
          },
          {
            kind: 'text',
            text: "The letter is from a cartographer operating out of the far northern ranges, written in the dry shorthand of a field report. Partway through the route descriptions, the tone changes. The writer had met a woman matching Keiai's description at a transit post two years after her disappearance, heading north with a small pack and no escort. She had given a false name. She had left before morning.",
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'worried',
            text: `"She was alive. Two years after she vanished from the city, she was alive and she chose not to come back." Aei Ma takes the letter when you lower it. She folds it once, then twice, and tucks it into her belt. "I spent a long time building a story about her. The prodigy. The free cultivator who reached the sixth realm on her own terms. The woman my father wasn't worthy of." Her jaw tightens. "I don't know what the truth is."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"She may have had reasons you don't know yet."`,
                children: [
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'thoughtful',
                    text: `"Maybe. Or maybe she was exactly who the letter makes her look like." Aei Ma stares at the horizon. "I've been chasing a ghost. I don't know if I'm angry or just tired."`,
                  },
                ],
              },
              {
                text: `"That must be hard to sit with."`,
                children: [
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'serious',
                    text: `"I've sat with worse." She says it flat, not dismissive. "But yeah. It is."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The tracking rings shift a fraction as the observatory mechanism ticks over, locking onto the same low star. The wind drops for a moment and the peak goes quiet except for the creak of the brass housing.',
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'worried',
            text: `"I didn't come up here to fall apart about it. I came up here because I needed to tell someone first." She turns her back to the rail so she is facing you, arms loose at her sides. "Before I decide what I do with it."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What are you going to do?"`,
                children: [
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'serious',
                    text: `Aei Ma looks north, past the tracking rings, past the edge of the dome. "Go find out for myself."`,
                  },
                ],
              },
              {
                text: 'Wait for her to decide.',
                children: [
                  {
                    kind: 'text',
                    text: 'She is quiet for a long time, watching the low star track westward through the gap in the dome.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: aeiMaName,
            pose: 'pointing',
            text: `"I'm going to go north eventually. The transit post the cartographer mentioned is still there. Someone might remember her." She tucks the letter deeper into her belt. "I'm not chasing the ghost anymore. I just want the truth."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"When you go, I'll come with you."`,
                children: [
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'smiling',
                    text: `The corner of her mouth lifts. "I was hoping you'd say that."`,
                  },
                ],
              },
              {
                text: `"You'll find her."`,
                children: [
                  {
                    kind: 'speech',
                    character: aeiMaName,
                    pose: 'serious',
                    text: `"Maybe. Or maybe I'll find an empty trail and a name nobody remembers." She shrugs, but the set of her jaw is steady. "Either way, I'll know."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The tracking rings creak as the mechanism ticks over again. The star has moved past the edge of the dome, and the brass housing settles into stillness. Aei Ma turns back to the rail and leans her weight on it, watching the last of the light drain from the northern horizon.',
          },
          {
            kind: 'approval',
            character: aeiMaName,
            amount: '3',
          },
        ],
      },
    },
  ],
  rewards: [],
};
