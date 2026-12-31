import { Quest } from '../../../types';
import { yunHaotianName } from '../../characters/characterNames';
import { luYuShanWest1 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanWest1';
import { luYuShanWest2 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanWest2';
import { luYuShanWest3 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanWest3';
import { heavensStorm } from '../../manuals/miscManuals/heavensStorm';
import { qiuying } from '../../monsters/lifeFlourishing/qiuying';
import { luYuShanWest1Discovered, swordSectApproval } from '../questFlags';

export const celestialTurncoat: Quest = {
  name: 'Celestial Turncoat',
  description:
    'A defector of the Heavenly Sword Sect has rushed into the Lu Yushan range with one of their cultivation manuals. Search the indicated area provided by Elder Yun Haotian to recover it.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: `Explore the Lu Yushan range until you find traces of the traitor to the west.`,
      completionCondition: `${luYuShanWest1Discovered} == 1 || WesternLuYushanPassexploration3 == 1`,
    },
    {
      kind: 'event',
      event: {
        location: luYuShanWest1.name,
        steps: [
          {
            kind: 'text',
            text: `As you traverse the plateau, you begin to notice drops and pools of blood. Tracking the traitor shouldn't be difficult with this but you speed up. An eaten manual is useless to you, after all.`,
          },
          {
            kind: 'location',
            location: luYuShanWest2.name,
          },
          {
            kind: 'text',
            text: `As the blood becomes more frequent, tracks that have yet to be swept away by the harsh winds start appearing. You push yourself even harder once more. While you've closed the distance, its clear the wounds are worsening and this defector is still being chased.`,
          },
          {
            kind: 'location',
            location: luYuShanWest3.name,
          },
          {
            kind: 'text',
            text: `Your passage through this area is slightly more difficult, trees block visibility and are disorienting. Keeping a close eye on the tracks left behind you begin to notice signs of combat. Deep impact craters, countless toppled trees, and more blood. It seems whatever was chasing your quarry caught up to him.`,
          },
          {
            kind: 'location',
            location: luYuShanWest1.name,
          },
          {
            kind: 'text',
            text: `The rampaging of whatever you are closing in on has saved you from being attacked in this treacherous range, but the worry begins to build about what could scare off the other beasts. As you climb over the lip of another ledge, you finally spot your goal.`,
          },
          {
            kind: 'text',
            text: `Crumpled and dead on the ground is a male cultivator. Looming over him are two ${qiuying.name}. They are both breathing heavily and seem to have suffered injuries at the man's hands while he was fleeing. But ultimately, his luck ran out. Fortunately, you arrived before they had the chance to consume him.`,
          },
          {
            kind: 'text',
            text: `With your appearance, both beasts turn to you and take flight, a hungry look flashing in their eyes.`,
          },
          {
            kind: 'combat',
            enemies: [
              { ...qiuying, spawnCondition: { hpMult: 0.4, buffs: [] } },
              { ...qiuying, spawnCondition: { hpMult: 0.6, buffs: [] } },
            ],
            victory: [
              {
                kind: 'text',
                text: `With the felling of both birds, you step back and catch your breath. Walking over you relieve the man of his spatial ring, and take a peek inside. Luckily the manual is there, but it seems he used much of his supplies while on the run and had little beyond a small sum of spirit stones.`,
              },
              {
                kind: 'money',
                amount: `45000`,
              },
              {
                kind: 'addItem',
                item: { name: heavensStorm.name },
                amount: '1',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `You take a devastating hit and fly back to land on top of the traitor's corpse. Rolling last second, you avoid another blast intended for you which strikes the man's arm. The blast decimates the arm and subsequently his spatial ring, sending a shower of items everywhere.`,
              },
              {
                kind: 'text',
                text: `With his belongings now scattered with the destruction of his ring, you quickly grab the manual you came for. Throwing the corpse to the beasts as a distraction, you bolt away as fast as you can.`,
              },
              {
                kind: 'addItem',
                item: { name: heavensStorm.name },
                amount: '1',
              },
            ],
          },
        ],
      },
      hint: `Search the Lu Yushan range for the stolen cultivation manual.`,
    },
    {
      kind: 'speakToCharacter',
      character: yunHaotianName,
      event: [
        {
          kind: 'speech',
          character: yunHaotianName,
          pose: 'smiling',
          text: `"Oh its good to see you young {forename}. I hope you've come bearing good news of that task I gave you!" He says while chuckling.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Yes, here it is."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: yunHaotianName,
          pose: 'smiling',
          text: `"Ah... excellent! This wasn't one of our core teachings, so we'd put it off, but it does bring peace knowing its back at last. Now it is a simple task for me to shut dissenters up, and allow you entry."`,
        },
        {
          kind: 'speech',
          character: yunHaotianName,
          pose: 'laughing',
          text: `"I suppose I don't need to remind someone of your standing, but behave yourself in there!" He says while laughing heartily, before continuing. "I will of course not be granting you access to our true reserves, but you are more than welcome to interact with our disciples, trade, rest, craft, or even visit our library anytime."`,
        },
        {
          kind: 'speech',
          character: yunHaotianName,
          pose: 'smiling',
          text: `"If you really put in some effort I may be able to persuade some more benefits for you, but in the meantime, you may treat this as a second home, young one."`,
        },
        {
          kind: 'speech',
          character: yunHaotianName,
          pose: 'bowing',
          text: `"Now, I must get back to my duties, if you need anything, I'll do my best to assist. Take care, {forename}."`,
        },
        {
          kind: 'flag',
          flag: swordSectApproval,
          value: '1',
          global: true,
        },
      ],
      hint: `Return to the Heavenly Sword Sect with their manual.`,
    },
  ],
  rewards: [],
};
