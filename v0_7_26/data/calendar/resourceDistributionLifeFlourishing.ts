import { EventStep } from '../../types/event';
import { curator } from '../characters/curator';
import { strongholdCultivationTier } from '../quests/demonicStrongholdFlags';

const lifeFlourishingDistributionMet = 'lifeFlourishingDistributionMet';

const firstYear: EventStep[] = [
  {
    kind: 'text',
    text: 'The queue at the Resource Distribution pagoda runs twenty disciples deep when you reach the foot of the steps. The boy at the end of it turns, sees you, and goes rigid. Word climbs the line ahead of you, one head turning after another, until the whole queue has folded back against the railings and left the path to the counter clear.',
  },
  {
    kind: 'text',
    text: 'The curator is bent over his ledger when you reach the counter, his brush working down a column of names. He marks one off, reaches for the next box on the shelf, and glances up. The brush stops against the paper. He sets it in its rest, plants both hands on the counter, and pushes himself slowly to his feet.',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'smiling',
    text: `"{forename}. It is so good to see you." He shakes his head. "I remember when I first wrote your name into this ledger, back when you were three lines from the bottom of it. Now look at you."`,
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'offering',
    text: `He lifts a box down from the shelf behind him, the same one every disciple in that line will carry home. A row of elixir vials, a twist of shimmering shards wrapped in paper, and a spirit fruit packed in straw. He sets it on the counter and leaves his fingers spread across the lid. "Core Formation work. The best we stock, and I could load your arms with it." His eyes move over you slowly. "But I can feel the qi standing off your skin from here. Thicker than the air in this room. A vial of this in your dantian would be a cup of water tipped into a river."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: `"Give it to someone in the line who needs it."`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            text: `"There's a girl four back with sharp elbows. I had her marked already." He lifts the box and sets it on the shelf at his side.`,
          },
        ],
      },
      {
        text: `"Keep the box. I came up here just for a greeting."`,
        children: [
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: `His hand tightens on the edge of the counter until the knuckles whiten. "Then you've made an old man's whole season."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'pointing',
    text: `He nods toward the disciples behind you. "Every one of them can still be helped along. A few elixirs, a spirit fruit, a year of hard work, and they reach the next realm. That is what these shelves are for." He turns back to you. "You are past all of that. Nothing here would make your next breakthrough any easier, and I doubt anything anywhere would. I wish you luck in conquering the seventh wall."`,
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'examining',
    text: `He picks the brush back up and turns it between ink-stained fingers. "I've nothing left to put in your hands, {forename}. But I'm behind this counter every season, and the stool still creaks the same. Come find an old man when life gives you room."`,
  },
  {
    kind: 'flag',
    flag: lifeFlourishingDistributionMet,
    value: '1',
    global: true,
  },
];

const returning: EventStep[] = [
  {
    kind: 'text',
    text: 'The line folds back against the railings before you reach the steps, the way it has every year since you crossed into Life Flourishing. The curator sets his brush down as you come to the counter.',
  },
  {
    kind: 'speech',
    character: curator.name,
    pose: 'smiling',
    text: `"{forename}." He sets both hands flat on the counter. "Same as last year. There's nothing on these shelves worth your time, and we both know it." He smiles. "Stay and talk a while anyway. Tell me how your cultivation has been going."`,
  },
];

const lifeFlourishingSteps: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${strongholdCultivationTier} >= 1`,
        children: [
          {
            kind: 'text',
            text: 'The disciples waiting at the pagoda make room for you on the steps. When you reach the counter, the curator sets his brush beside the ledger and rises to greet you.',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${lifeFlourishingDistributionMet} != 1`,
                children: [
                  {
                    kind: 'speech',
                    character: curator.name,
                    pose: 'smiling',
                    text: `"{forename}. Life Flourishing! I remember writing your name near the bottom of this ledger." He turns the ledger towards you, one finger beside your allocation. "And now your work at the ravine branch helps pay for what I hand across this counter."`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: curator.name,
                    pose: 'smiling',
                    text: `"Welcome back, {forename}. I've your allocation ready. Stay a while after you've chosen, if you have time. I'd like to hear how you've been getting on."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${strongholdCultivationTier} >= 2`,
                children: [
                  {
                    kind: 'speech',
                    character: curator.name,
                    text: `"The restored medicinal beds have brought in enough to buy Life Flourishing shards for your allocation. You'll find them in the case alongside the Pillar Creation selection."`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: curator.name,
                    text: `"The ravine branch is funding Pillar Creation shards for now. You've advanced beyond the realm we're buying for, but you're still entitled to choose from them."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'flag',
            flag: lifeFlourishingDistributionMet,
            value: '1',
            global: true,
          },
        ],
      },
      {
        condition: `${lifeFlourishingDistributionMet} != 1`,
        children: firstYear,
      },
      {
        condition: '1',
        children: returning,
      },
    ],
  },
];

export const lifeFlourishingOuter: EventStep[] = lifeFlourishingSteps;

export const lifeFlourishingInner: EventStep[] = lifeFlourishingSteps;

export const lifeFlourishingCore: EventStep[] = lifeFlourishingSteps;
