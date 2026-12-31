import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/theMechanism.png';
import icon from '../../../assets/locations/icon/theMechanism.png';
import { getNumericReward } from '../../../util/getNumericReward';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { theMechanismName } from '../locationNames';

export const theMechanism: GameLocation = {
  name: theMechanismName,
  battleArena: 'mechanismFloor',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  description:
    'A sealed chamber within the oldest layer of the ruins, its walls unbroken from floor to ceiling and covered in the same dense geometric lines as everything else cut from this pale stone. At the center of the far wall, a series of geometric forms are set into the surface, each one continuous with the stone around it, each one oriented toward a shallow depression in the floor directly below.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'YanshiYun',
  ambience: 'Crypt',
  position: { x: 4182, y: -3608 },
  size: 'tiny',
  unlocks: [],
  enemies: [],
  events: [
    {
      rarity: 'mundane',
      condition: '1',
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: '(month - crystalsSeen) >= 6',
              children: [
                {
                  kind: 'flag',
                  flag: 'crystalsSeen',
                  value: 'month',
                  global: true,
                },
                {
                  kind: 'text',
                  text: 'The machine is running. You raise your hand toward the forms on the far wall and feel the qi moving through them, a constant flow directed down toward the depression at the base. You cross to it and crouch: several spirit stones have formed there, each one cold and dense against your fingers.',
                },
                {
                  kind: 'label',
                  label: 'crystalChoice',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Examine the mechanism',
                      showCondition: 'mechanismExamined == 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'You press your palm to one of the forms. Qi constantly flows through the lines carved into the stone, passing through swirls and distortions as it moves down the wall to the mechanism at the base. On one side, it is forced up and out to crystallise into gleaming stones. They then roll down a chute to a small indentation where another whorl of lines stops, blasting the crystals with qi. Then they drop into a depression, thrumming with power. An elegant machine for creating spirit stones.',
                        },
                        {
                          kind: 'flag',
                          flag: 'mechanismExamined',
                          value: '1',
                          global: false,
                        },
                        {
                          kind: 'gotoLabel',
                          label: 'crystalChoice',
                        },
                      ],
                    },
                    {
                      text: 'Take the crystals',
                      children: [
                        {
                          kind: 'text',
                          text: 'They lift free cleanly, each one cold and dense in your palm. The depression below is smooth-worn to their exact shape. You pocket them and step back as the machine wakes up again, working to fill the depression with new crystals once more.',
                        },
                        {
                          kind: 'money',
                          amount: '' + getNumericReward(10000, 'lifeFlourishing', 'Late'),
                        },
                      ],
                    },
                    {
                      text: 'Leave',
                      children: [],
                    },
                  ],
                },
              ],
            },
            {
              condition: '(month - ageSeen) >= 6',
              children: [
                {
                  kind: 'flag',
                  flag: 'ageSeen',
                  value: 'month',
                  global: true,
                },
                {
                  kind: 'text',
                  text: 'Inspecting the entrance you can see the seam between the ruins above and the chamber below. Above, the ruins on the island are formed of dark stone, crumbling and weathered, the crude forms still barely visible under the eons of wear. Below, the chamber is pristine, as if it was constructed mere years ago. The mechanism at its core too is immaculate, only the thick dust covering it betraying any sign of age. How did it come to be <i>below</i> the crumbling ruins above?',
                },
                {
                  kind: 'text',
                  text: 'The glint of stones in the mechanism depression catches your eye. Crossing the room, you lift one from its cradle. It is colder and denser than those that fill your spatial ring, the qi inside it packed tight where yours are loose and faintly warm. This will be valuable, you can sense.',
                },
                {
                  kind: 'label',
                  label: 'crystalStudyChoice',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Study the crystal',
                      showCondition: 'crystalStudied == 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'You hold it toward the light from the entrance. The internal structure is visible, concentric layers laid down at the same interval, the way sediment forms in still water. Precise and regular. Still, they are clearly of the same lineage as the spirit stones made in modern times. A precursor of those traded daily, perhaps?',
                        },
                        {
                          kind: 'qi',
                          amount:
                            '' + Math.floor(getBreakthroughQi('lifeFlourishing', 'Middle') * 0.3),
                        },
                        {
                          kind: 'flag',
                          flag: 'crystalStudied',
                          value: '1',
                          global: false,
                        },
                        {
                          kind: 'gotoLabel',
                          label: 'crystalStudyChoice',
                        },
                      ],
                    },
                    {
                      text: 'Take them',
                      children: [
                        {
                          kind: 'text',
                          text: 'You take the crystals from the depression, placing them carefully into your spatial ring. The base is empty now and the machine wakes up again, working to fill the depression with new crystals once more.',
                        },
                        {
                          kind: 'money',
                          amount: '' + getNumericReward(10000, 'lifeFlourishing', 'Late'),
                        },
                      ],
                    },
                    {
                      text: 'Leave',
                      children: [],
                    },
                  ],
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'The machine runs at the same constant rate it always does. You hold your palm flat to one of the forms and feel the qi moving through it, steady and even. It will take some time for it to form new crystals, you feel.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],

  worldMap: { generation: 'ignore' },
};
