import { EventStep } from '../../types';
import { formationMasterName } from '../characters/characterNames';
import { formationsLearned } from '../flags/unlockFlags';

export const formationTutorSteps: EventStep[] = [
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'smiling',
    text: `"A sect disciple is curious about the art of formations? Don't you all have your secret techniques, and reserved inheritences? Bah, enough! I'm getting upset just thinking about it."`,
  },
  {
    kind: 'speech',
    character: formationMasterName,
    text: `"Whatever the case, you asked about formations? It's a complex art so I can't explain everything at once. However, I can show you the basics if you want. A moment."`,
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'offering',
    text: `He focuses and his spatial ring shines for a moment, before he pulls out a small stone plate. "Aha! It's not much, but it should be enough to get you started. This is an educational puzzle, it will teach you the basics of how formations work."`,
  },
  {
    kind: 'speech',
    character: formationMasterName,
    text: `"Formations are the art of manipulating qi in a structured manner. What your soul does instinctively when you use a technique? That is what we seek to inscribe into a formation."`,
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'pointing',
    text: `"A formation is comprised of three things. <gold>Sources</gold> of qi, <gold>Nodes</gold> to channel the qi, and <gold>Glyphs</gold> to absorb the qi to produce an effect. By arranging these three components in different ways, you can create a huge variety of results."`,
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'offering',
    text: `"Here, try this simple formation. Your goal is to enhance the qi enough that the glyph activates."`,
  },
  {
    isTutorial: true,
    kind: 'formationPuzzle',
    flagPrefix: 'tutor1',
    displayName: 'First Light',
    layout: `
      a3
      .
      s1
    `,
    pool: {
      nodes: [{ nodeId: 'addTwo', count: 1 }],
      glyphs: [],
    },
    winCondition: [{ glyph: 'a3', minActivated: 1 }],
    success: [],
    failure: [
      {
        kind: 'speech',
        character: formationMasterName,
        text: `"Ah, thats a shame. But don't worry, formations are a complex art. Come find me if you want to try again."`,
      },
      {
        kind: 'exit',
      },
    ],
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'smiling',
    text: `"Very nicely done. As you can see, nodes are essential to empowering the qi until it can activate glyphs. A source is rarely enough on its own."`,
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'offering',
    text: `He pulls another stone plate from his spatial ring, this one with more markings on it. "Try this one next. In this one, you will need to redirect the qi until it reaches the glyph."`,
  },
  {
    isTutorial: true,
    kind: 'formationPuzzle',
    flagPrefix: 'tutor2',
    displayName: 'The Bend',
    layout: `
      #  .  a3
      .  .  .
      s3 .  #
    `,
    pool: {
      nodes: [
        { nodeId: 'turnLeft', count: 5 },
        { nodeId: 'turnRight', count: 5 },
      ],
      glyphs: [],
    },
    winCondition: [{ glyph: 'a3', minActivated: 1 }],
    success: [],
    failure: [
      {
        kind: 'speech',
        character: formationMasterName,
        text: `"Ah, thats a shame. But don't worry, formations are a complex art. Come find me if you want to try again."`,
      },
      {
        kind: 'exit',
      },
    ],
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'smiling',
    text: `"Very nice, very nice. It is rare for a formation to line up the qi nicely with the glyphs. You will often have to use nodes to redirect and bend the qi where you need it to go."`,
  },
  {
    kind: 'speech',
    character: formationMasterName,
    text: `"Now for probably the most important lesson of all. Splitting qi. Qi, when split, can sometimes become more than its original self. A careful eye for these opportunities is how the most powerful of formations are made. You always want to split on <num>odd</num> numbers, as doing so will produce more qi than went into the node. Here, give it a try."`,
  },
  {
    isTutorial: true,
    kind: 'formationPuzzle',
    flagPrefix: 'tutor3',
    displayName: 'Twin Wells',
    layout: `
      a3 #  a3
      .  .  .
      .  .  .
      .  s4 .
    `,
    pool: {
      nodes: [
        { nodeId: 'addOne', count: 1 },
        { nodeId: 'splitTwo', count: 1 },
        { nodeId: 'turnRight', count: 1 },
        { nodeId: 'turnLeft', count: 1 },
      ],
      glyphs: [],
    },
    winCondition: [{ glyph: 'a3', minActivated: 2 }],
    success: [],
    failure: [
      {
        kind: 'speech',
        character: formationMasterName,
        text: `"Ah, thats a shame. But don't worry, formations are a complex art. Come find me if you want to try again."`,
      },
      {
        kind: 'exit',
      },
    ],
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'smiling',
    text: `"Fantastically done! These are the fundementals of formation work, but each formation is different. Experiment with different arrangements of nodes and sources, and see what you can come up with! Formations are a powerful tool, and I can't wait to see what you do with them!"`,
  },
  {
    kind: 'flag',
    flag: formationsLearned,
    value: '1',
    global: true,
  },
  {
    kind: 'text',
    text: 'You can now <span style="color: gold">inscribe formations</span>.',
  },
  {
    kind: 'speech',
    character: formationMasterName,
    pose: 'smiling',
    text: `"Come see me again if you want to practice what you've learned, or if you have any questions about formations. I'm always happy to talk about them!"`,
  },
];
