import { GameEvent, TriggeredEvent } from '../../types/event';
import { tr } from '../../util/translation';
import { forewomanKuang } from '../characters/forewomanKuang';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { forewomanForgingGuidanceUnlocked } from '../flags/unlockFlags';
import { flare } from '../items/flares/flares';
import { meridianCleansingNeedleRecipe } from '../items/recipes/breakthrough/meridianCleansingNeedleRecipe';
import { spiritOreMineName, herbGardenName } from '../locations/locationNames';
import { forewomanKuangSpokenTo } from '../quests/questFlags';

const spiritMineEnter: GameEvent = {
  location: spiritOreMineName,
  steps: [
    {
      kind: 'text',
      text: 'As you enter the mine, a powerful female voice sounds out from within its depths.',
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'shouting',
      text: `"Move it, you miserable lichens! Get them out of there and to the healer, or you'll be organising their funerals! Move! Now!"`,
    },
    {
      kind: 'text',
      text: 'With a clatter and a cacophony of muffled grunts, a group of dishevelled disciples burst from within the tunnel ahead of you, each pair carrying a stretcher upon which lies a bleeding third. The skin of the fallen has a strange grey sheen to it, as if the colour was leached from it.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      text: `"Oh heavens, Fung isn't looking so good!" One disciple mutters to her companion as they pass you.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'shouting',
      text: `"I know! So less talking, more running!" He snaps back, before they both speed up and disappear around the corner.`,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'shouting',
      text: `"And when they're better, tell them not to return until they can handle the depths!" Comes the shout of the woman, as she strides around the corner, waving a muscled arm. "I don't need more weaklings becoming food for the shadows."`,
    },
    {
      kind: 'text',
      text: 'Crossing her arms she watches the group until it rounds the corner, then her gaze shifts to you.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${forewomanForgingGuidanceUnlocked} == 1`,
          children: [
            {
              kind: 'speech',
              character: forewomanKuang.name,
              pose: 'startled',
              text: `"Back so soon? Impressive, but you're clearly rushing. Especially by coming here, you must want to throw your life away."`,
            },
          ],
        },
        {
          condition: `1`,
          children: [
            {
              kind: 'speech',
              character: forewomanKuang.name,
              pose: 'weary',
              text: `"What do you want? Another foolish little lichen eager to toss their life away?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Tidao Feng sent me"`,
          children: [
            {
              kind: 'speech',
              character: forewomanKuang.name,
              pose: 'weary',
              text: `The woman lets out a grunt. "So you think that makes you special? Well {boy/girl}, the mine will quickly prove you wrong."`,
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: forewomanKuang.name, pose: 'smiling' },
    {
      kind: 'text',
      text: 'She pauses for a few long moments, then a fierce smile breaks out over her face.',
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'smiling',
      text: `"Maybe you've got some grit after all. Come, I'll get you sorted out."`,
    },
    {
      kind: 'text',
      text: 'She leads you through the winding corridors, before finally arriving at a cavern, its walls dotted with small tunnels marked with symbols. Walking over to one, she slaps it and turns back to you.',
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'offering',
      text: `"Here, this is now your entrance. The previous owner vanished some four months back, so we have to assume they've been taken by the shadows. From here you can begin to explore the depths of the mine. Oh, and you'll want these." She pulls out a bundle of short sticks and hands them to you.`,
    },
    {
      kind: 'addItem',
      item: { name: flare.name },
      amount: '15',
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'stern',
      text: tr(
        '"The mine is filled with a ravenous, malevolent shadow that can and will attempt to kill you. The only thing that can even slightly push it back are those flares." She points at the bundle in your hands. "You\'ll need a regular supply of them to delve the depths. Talk to {value} at the {herbGardenName} to get your hands on more."',
        { value: `<char>Hua Tong</char>`, herbGardenName: `<loc>${herbGardenName}</loc>` },
      ),
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      text: tr(
        '"You\'ll want to make <itm>Meridian Cleansing Needles</itm> eventually. Here, the recipe."',
      ),
    },
    {
      kind: 'addRecipe',
      recipe: meridianCleansingNeedleRecipe.name,
    },
    {
      kind: 'speech',
      character: forewomanKuang.name,
      pose: 'pointing',
      text: tr(
        '"To make it, you\'ll need to get your hands on <itm>Resonating Silver</itm>. You can find it in the Meridian Opening (II) Late strata of the mine. Of course, you can buy it from your fellow disciples, but no true cultivator would take shortcuts like that, right?" She stares hard at you for a moment. "Good luck, and don\'t die. Once you have a grasp of exploring the mine, then come find me again. I may have a task for you."',
      ),
    },
    {
      kind: 'text',
      text: 'She walks off, leaving you with nothing but the oppressive silent darkness as company.',
    },
  ],
  onCompleteFlags: [
    {
      flag: forewomanKuangSpokenTo,
      value: 1,
    },
  ],
};

export const spiritMineEnterTrigger: TriggeredEvent = {
  event: spiritMineEnter,
  name: 'spiritMineEnterTrigger',
  trigger: `realm >= meridianOpening && ${forewomanKuangSpokenTo} == 0`,
  screens: ['location'],
  locations: [spiritOreMineName],
};
