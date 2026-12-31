import { GameEvent } from '../../types/event';
import { moHaolangMet, moHaolangName } from '../characters/moHaolang/moHaolangFlags';
import { yichanFavoured, yichanMarked } from '../destinies/yichanMarked';
import { yichanCoreLeftAlone, yichanCoreTaken } from '../flags/eventFlags';
import { yichanFormationCore } from '../items/pillarShards/pc/sources/yichanFormationCore';
import { mysticalRegionFormation } from '../locations/qiCondensation/mysticalRegion';

export const formationCoreAcquireEvent: GameEvent = {
  location: mysticalRegionFormation.name,
  steps: [
    {
      kind: 'text',
      text: 'You step through the portal, only to find your surroundings suddenly changed. Gone are the ever-shifting mists and towering spires of the Mystical Region before. Replacing it, instead, is a formation.',
    },
    {
      kind: 'text',
      text: 'A formation beyond anything you have ever witnessed before.',
    },
    {
      kind: 'text',
      text: 'Thousands, no, tens of thousands of cores are slotted into a bewildering array of golden lines, twisting and spiralling in ways that make your head hurt. A breathtaking display of mastery of the formation arts.',
    },
    {
      kind: 'text',
      text: 'And the qi pumping from it, it is more powerful than anything you have experienced yet. Easily within the fifth or sixth realm, though maybe even beyond that. Its true depths are simply too powerful for your senses to behold.',
    },
    {
      kind: 'text',
      text: 'Your eyes fall on the closest of the cores, a misshaped purple orb, seemingly containing a blazing star of power within. It must be the object Tidao Feng requested you bring her.',
    },
    {
      kind: 'choice',
      condition: `${moHaolangMet} == 1`,
      choices: [
        {
          text: 'Leave the orb alone',
          children: [
            // Walking out is permanent: the key is spent, the Region closes on
            // the way out, and Tidao Feng hands out no more of them once she
            // hears you chose to leave it. Make the player confirm it knowingly.
            {
              kind: 'text',
              text: `The key that brought you here is spent, and you can feel the chamber winding up to throw you out. Walk away from the orb now and you will never stand in this room again. The choice you make now is <b><i>permanent</i></b>.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Leave it in the cradle and walk out.',
                  children: [
                    {
                      kind: 'text',
                      text: `Sweat breaks out across your back. This is one of the formations ${moHaolangName} told you about, and you back away towards the entrance a step at a time, watching the orb the whole way.`,
                    },
                    {
                      kind: 'text',
                      text: `You reach the entrance and turn. The orb is a bright point far down the golden lines, and you stand and look at it while you work out how to tell Tidao Feng that you left it there.`,
                    },
                    {
                      kind: 'destiny',
                      destiny: yichanFavoured.name,
                    },
                    {
                      kind: 'text',
                      text: `Then, suddenly, a great force slams into you, ejecting you from this place between the Regions.`,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'yichanCoreLeftAlone',
                    },
                    {
                      kind: 'flag',
                      flag: yichanCoreLeftAlone,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'advanceMysticalRegion',
                      success: true,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: 'Go back to the cradle and take the orb.',
                  children: [],
                },
              ],
            },
          ],
        },
        {
          text: 'Take the orb',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Stepping forward, you bend down and pluck it from the formation.',
    },
    {
      kind: 'addItem',
      item: {
        name: yichanFormationCore.name,
      },
      amount: '1',
    },
    {
      kind: 'flag',
      flag: yichanCoreTaken,
      value: '1',
      global: true,
    },
    {
      kind: 'advanceMysticalRegion',
      success: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'yichanCoreTaken',
    },
    {
      kind: 'destiny',
      destiny: yichanMarked.name,
    },
    {
      kind: 'text',
      text: 'It comes away easily, but as it leaves the golden cradle it was resting in the world around you shudders, ever so slightly.',
    },
    {
      kind: 'text',
      condition: `${moHaolangMet} == 1`,
      text: `As the world trembles, the ramifications of what you have just done assault your mind. What was the purpose of this formation?`,
    },
    {
      kind: 'text',
      text: `Then, suddenly, a great force slams into you, ejecting you from this place between the Regions.`,
    },
  ],
};
