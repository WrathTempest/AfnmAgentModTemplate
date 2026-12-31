import { Quest } from '../../types';
import { purityFlameIV } from '../items/flames/purityFlame';
import { purityCave } from '../locations/pillarCreation/luYuShanLocations/purityCave';
import { fengjiao } from '../monsters/pillarCreation/fengjiao';
import { purityCaveDiscovered, purityFlameAcquired } from './questFlags';

export const flameOfPurity: Quest = {
  name: 'Flame of Purity',
  description:
    'The Forge Spirit has given you a hint as to where to find a heaven defying crafting flame.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: `Explore to the north until you unlock the ${purityCave.name}.`,
      completionCondition: `${purityCaveDiscovered} == 1 || luYuShanCenter1exploration1 == 1 || luYuShanCenter2exploration1 == 1`,
    },
    {
      kind: 'event',
      hint: 'Explore the cave to figure out what the forgelord found.',
      completionCondition: purityFlameAcquired,
      event: {
        location: purityCave.name,
        steps: [
          {
            kind: 'conditional',
            branches: [
              {
                condition: `firstTimePurityQuest != 1`,
                children: [
                  {
                    kind: 'text',
                    text: `You arrive at the entrance of the cave and peer inside. Countless rivers of magma flow along a narrow path downward. The deeper you look the more magma amasses, and small pools of molten rock appear. Whatever the Forgelord found here he described as 'heaven defying', and the environment is fierce enough to warrant that calibre.`,
                  },
                  {
                    kind: 'text',
                    text: `You walk into the cave. As the path descends, the magma rivers spread and pool into lakes of molten rock. By the time you can no longer see the entrance, the floor is largely submerged, and you are leaping from stone to stone to continue deeper.`,
                  },
                  {
                    kind: 'text',
                    text: `Landing on a pillar, you pause when a blinding light illuminates the entire cave. Despite it coming from your right, the intensity is so strong that you are dazed and can't see for a few moments. Just as your vision returns, the lava explodes and a mass of flames rushes straight at you.`,
                  },
                  {
                    kind: 'flag',
                    flag: 'firstTimePurityQuest',
                    value: `1`,
                    global: true,
                  },
                ],
              },
              {
                condition: `1`,
                children: [
                  {
                    kind: 'text',
                    text: `Quickly making your way to where you saw the blinding light, you return to the pillar you previously battled on. Just as before the lava erupts, and a Fengjiao rushes up to attack you.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'combat',
            enemies: [fengjiao],
            victory: [
              {
                kind: 'text',
                text: `With a final screech the Fengjiao slowly dissipates into wisps of smoke and flame. Turning to the location of the previously blinding light you make your way over.`,
              },
              {
                kind: 'text',
                text: `Just as you raise your arm to strike the magma and find the source of the flash, it appears once more. You pull your sleeve across your face against the glare and squint through it: a small flame, no larger than your fist, burning white and motionless above the magma.`,
              },
              {
                kind: 'text',
                text: `Gingerly reaching forward, you envelop the flame and draw it into your spatial ring.`,
              },
              {
                kind: 'addItem',
                item: { ...purityFlameIV },
                amount: `1`,
              },
              {
                kind: 'flag',
                flag: purityFlameAcquired,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: `progression`,
                eventName: `purityFlameGained`,
              },
              {
                kind: 'text',
                text: `The ring warms against your fingers the moment the flame settles inside, its white light pulsing once before dimming to a faint glow. Removed from the magma, it has already lost something. Perhaps it can be restored.`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: `Burned all over and on multiple occasions nearly falling into the magma below, you are forced to flee from the Fengjiao.`,
              },
              {
                kind: 'exit',
                preventQuestStepCompletion: true,
              },
            ],
          },
        ],
      },
    },
  ],
  failureCondition: purityFlameAcquired,
  rewards: [],
};
