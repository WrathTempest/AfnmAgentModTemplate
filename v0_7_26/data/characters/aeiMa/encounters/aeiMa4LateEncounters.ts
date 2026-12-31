import { CharacterEncounter } from '../../../../types/character';
import { alpha } from '../../../../util/alphaBuff';
import { getBreakthroughQi } from '../../../../util/getMaxQi';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import { wastelandNodes } from '../../../locations/coreFormation/northernWastes';
import { lingfeng } from '../../../monsters/coreFormation/lingfeng';
import { zhiyan } from '../../../monsters/coreFormation/zhiyan';
import { aeiMaName } from '../aeiMaFlags';
import { createCombatEvent } from '../util/createCombatEvent';
import { aeiMa4MiddleEncounters } from './aeiMa4MiddleEncounters';

export const aeiMa4LateEncounters: CharacterEncounter[] = [
  ...aeiMa4MiddleEncounters,

  createCombatEvent(
    'zhiyanMirageTrap',
    wastelandNodes.filter((e) => e.realmProgress === 'Late').map((e) => e.name),
    [
      {
        kind: 'text',
        text: 'You come across Aei Ma setting up strange arrays in a circle around a shimmering oasis.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"{forename}! I'm glad you're here. This oasis is actually a Zhiyan's hunting ground. It lures in prey with mirages. I'm setting a trap to capture it - its essence is incredibly valuable. Want to help spring the trap?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"The arrays will disrupt its illusions, but we need to lure it out first. We'll pretend to fall for its trap, then activate the arrays when it appears. Be ready - even without its illusions, it's a formidable opponent."`,
      },
      {
        kind: 'text',
        text: 'As you approach the false oasis, the air shimmers and warps around you. A massive shape tears free of the distortion.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Now! Activate the arrays!"`,
      },
    ],
    [alpha(zhiyan)],
    [
      {
        kind: 'text',
        text: 'With its illusions stripped away, you cut down the Zhiyan. The creature collapses into a slow-spreading cloud of essence that hangs in the still air.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'pointing',
        text: `"We did it! Quick, help me collect its essence before it disperses." She tosses you a set of vials. "Get it into those elixirs!"`,
      },
      {
        kind: 'addItem',
        item: {
          name: condensedQiElixirMap.coreFormation.name,
        },
        amount: '3',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Perfect! Qi is getting harder and harder to obtain, so elixirs like this are fantastic. Excellent work, {forename}!"`,
      },
    ],
    [
      {
        kind: 'text',
        text: 'The Zhiyan proves too powerful even without its illusions. It shatters the arrays and escapes, leaving you both dazed from its psychic assault.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'thoughtful',
        text: `"I underestimated its raw power. We'll need stronger arrays and better defenses against its mental attacks. Back to the drawing board... but at least we learned something about its capabilities."`,
      },
    ],
  ),

  createCombatEvent(
    'sandstormSurvivalChallenge',
    wastelandNodes.filter((e) => e.realmProgress === 'Late').map((e) => e.name),
    [
      {
        kind: 'text',
        text: 'You find Aei Ma at the edge of a violently swirling sandstorm, her hair whipping in the wind.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"{forename}! This isn't a normal sandstorm - it's filled with Lingfeng locked in a territorial battle. But the chaos is unearthing ancient ruins. Want to brave the storm and see what we can salvage?"`,
      },
    ],
    [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"We'll need to be careful. The Lingfeng will attack anything that moves, and are creating false shelters to trap prey. Stay close, and trust your instincts over what you see. Ready?"`,
      },
      {
        kind: 'text',
        text: "As you enter the storm, the world becomes a blur of sand and shadowy forms. You hear the screech of Lingfeng distorted by the howling wind all around you, but with the sand in your face you can't tell from where.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'pointing',
        text: `"There! I see something glowing in that direction. Make a run for it!"`,
      },
    ],
    [lingfeng, lingfeng, lingfeng],
    [
      {
        kind: 'text',
        text: 'You fight through the chaos, finally reaching a partially unearthed structure. Inside, qi bleeds from corroded formations that still pulse faintly along its walls.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'startled',
        text: `"Incredible! This chamber must be from the time before the wasteland formed. Quick, absorb what you can before the sand buries this place once more, and us with it."`,
      },
      {
        kind: 'qi',
        amount: '' + Math.floor(getBreakthroughQi('coreFormation', 'Late') * 0.5),
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'shouting',
        text: `"Time to go! We've got what we came for. Let's get out of here before the storm gets worse."`,
      },
    ],
    [
      {
        kind: 'text',
        text: "The combined threats of the sandstorm and Lingfeng prove too much. You're forced to retreat, battered and disoriented.",
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"That was rougher than I expected. But I caught glimpses of some interesting techniques the creatures were using to navigate the storm. With some practice, we might be able to adapt them. Want to train together and give it another shot once we're stronger?"`,
      },
    ],
  ),
];
