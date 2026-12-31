import { GameEvent, TriggeredEvent } from '../../types/event';
import { shiShu, shiShuUnlocked } from '../characters/shiShu';
import { shenHendaCityName, shenHendaLibraryName } from '../locations/locationNames';

const libraryEnter: GameEvent = {
  location: shenHendaLibraryName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > 4',
          children: [
            {
              kind: 'text',
              text: 'As you step through the great doors of the Lower City Archives, the scratch of brushes falters. Two junior clerks near the entrance look up at once, then away. Across the room, a smartly dressed woman quickly sets aside a sheaf of papers without looking down, her eyes on you.',
            },
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'bowing',
              text: `"An uncommon visit." She says, rising from her desk and bowing to you. "I am Shi Shu, head archivist. The upper stacks are open to you, though not everything there is catalogued. I can guide you to what I know of. We also hold restricted texts that seldom see eyes of your cultivation. Should you wish to see them, you need only ask."`,
            },
          ],
        },
        {
          condition: 'realm > 2',
          children: [
            {
              kind: 'text',
              text: 'As you enter the imposing building that is the Lower City Archives, an overwhelming sense of history and knowledge washes over you. The shelves are filled with books, scrolls, and tablets, lines upon lines stretching up out of sight. A junior archivist behind a nearby desk catches sight of you, straightens in her chair, and goes back to her work with slightly more care.',
            },
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'bowing',
              text: `"Welcome to the Archives." Says a woman, rising from behind her desk and nodding to you. "I am the head archivist. Cultivators of your standing often find the third floor useful. We keep the higher-realm texts there, sorted by discipline. If you have something specific in mind, tell me and I will take you there myself."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'As you enter the imposing building that is the Lower City Archives, an overwhelming sense of history and knowledge washes over you. The shelves are filled with books, scrolls, and tablets, lines upon lines stretching up out of sight. So many, in fact, that it leaves you frozen with indecision. Where do you even start?',
            },
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'smiling',
              text: `"Welcome to the Archives, young one. I am Shi Shu, the head archivist." Says a woman, from behind a desk to your side. "If you have anything specific you're looking for, I can help you find it. Otherwise, feel free to browse at your leisure."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Do you have any books on history?"`,
          children: [
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'pointing',
              text: `"Here, we have books on everything." She says with a smile. "If you want to learn about history, I would suggest starting with the 'Annals of Li Wei'. You may find it on the shelves to your right, just beyond the pillar there."`,
            },
          ],
        },
        {
          text: `"Do you have any books on cultivation?"`,
          children: [
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'pointing',
              text: `"Here, we have books on everything." She says with a smile. "If you want to learn about cultivation, I would suggest starting with the 'Collected Writings of the Upper City', especially 'The Path of Ascension'. You can find it beyond the second pillar on the right."`,
            },
          ],
        },
        {
          text: `"I'm not sure where to start."`,
          children: [
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'thoughtful',
              text: `"In that case, might I suggest the volumes of the 'Linghe Primer'. It will give you a good grounding in all you need to know." She says with a smile. "You can find it on the shelf to your left, just beyond the door."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'flag',
      flag: shiShuUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm > 4',
          children: [
            {
              kind: 'speech',
              character: shiShu.name,
              text: `"The upper stacks are yours. I will have a reading room cleared, should you need the quiet."`,
            },
          ],
        },
        {
          condition: 'realm > 2',
          children: [
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'smiling',
              text: `"Please, enjoy. The third floor is quieter if you need space to focus. Come find me if anything catches your eye."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: shiShu.name,
              pose: 'smiling',
              text: `"Please, enjoy. And if you have any questions, don't hesitate to ask."`,
            },
          ],
        },
      ],
    },
  ],
};

export const libraryEnterTrigger: TriggeredEvent = {
  event: libraryEnter,
  name: 'libraryEnterTrigger',
  trigger: '1',
  locations: [shenHendaCityName],
  screens: ['library'],
};
