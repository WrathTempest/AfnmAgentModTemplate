import { AutoStories } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types';
import { moHaolangName } from '../moHaolangFlags';
import { formationsLearned } from '../../../../data/flags/unlockFlags';

export const moHaolangFormationTeaching: CustomCharacterInteractionBlock = {
  condition: `${formationsLearned} == 0`,
  name: 'Learn about Formations',
  tooltip: 'Mo Haolang can teach you about formations',
  icon: AutoStories,
  interaction: {
    condition: '1',
    event: [
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"Formations? You want me to teach you about formations?"`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'stern',
        text: `"Hmph. Fine. But don't expect me to go easy on you. formations are a complex art, and I'm not the patient type."`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'stern',
        text: `"Listen carefully. A formation has three parts: <gold>Sources</gold> generate qi, <gold>Nodes</gold> channel and redirect it, and <gold>Glyphs</gold> absorb qi to produce an effect. Simple enough, right?"`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I'll show you. I happen to have some practice formations right here."`,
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
            character: moHaolangName,
            pose: 'angry',
            text: `"Tch. Can't even get the simplest formation right? Hmph. Come find me when you've got the time to actually learn."`,
          },
          {
            kind: 'exit',
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'smiling',
        text: `"See? Easy. The node amplified the qi until the glyph could take it. Now let me show you something harder."`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"This next one requires you to redirect the qi. Sources don't always line up nicely with glyphs, so you'll need to use nodes to bend the qi flow. Try it."`,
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
            character: moHaolangName,
            pose: 'angry',
            text: `"Tch. Can't even get the simplest formation right? Hmph. Come find me when you've got the time to actually learn."`,
          },
          {
            kind: 'exit',
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'smiling',
        text: `"Not bad. You've got the bending down. Now for the important part - splitting qi."`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"When qi splits, it can sometimes become more than the original. It's how powerful formations work. This next puzzle requires you to split qi to activate two glyphs. You always want to split on <num>odd</num> numbers, as doing so will produce more qi than went into the node. Don't disappoint me."`,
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
            character: moHaolangName,
            pose: 'angry',
            text: `"Tch. Can't even get the simplest formation right? Hmph. Come find me when you've got the time to actually learn."`,
          },
          {
            kind: 'exit',
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'smiling',
        text: `"Not bad. You've got the basics now. Sources, nodes, glyphs - that's how formations work. Experiment with different arrangements and see what you can come up with."`,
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
        character: moHaolangName,
        text: `"If you've got questions, come find me. But don't waste my time with stupid ones."`,
      },
    ],
  },
};
