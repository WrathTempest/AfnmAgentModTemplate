import { Quest } from '../../types/quest';
import { forgeSpiritName } from '../characters/characterNames';
import { forgePillPrimer } from '../items/material/forgePillPrimer';
import { spiritCoreMap } from '../items/material/spiritCore';
import { zongshiIngot } from '../items/material/zongshiIngot';
import { vaultCrystalRepaired, vaultDiscovered, vaultRepaired } from './questFlags';

export const forgeQuestGiven = 'forgeQuestGiven';
export const spiritCoreGiven = 'spiritCoreGiven';
export const spiritCoreIIGiven = 'spiritCoreIIGiven';
export const spiritCoreIIIGiven = 'spiritCoreIIIGiven';
export const wastelandIngotQuestOffered = 'wastelandIngotQuestOffered';

export const forgelordsWorkshopQuest1: Quest = {
  name: `Forgelord's Footsteps I`,
  description: `Forgelord's workshop is a trove of crafting achievements and knowledge, one which you are eager to delve into.`,
  category: 'side',
  steps: [
    {
      kind: 'collect',
      hint: `Acquire a ${spiritCoreMap.bodyForging.name} for the Forge Spirit ({held} held).`,
      item: spiritCoreMap.bodyForging.name,
      amount: 1,
    },
    {
      kind: 'condition',
      hint: `Return to First Mountain and give the ${spiritCoreMap.bodyForging.name} to the Forge Spirit in Forgelord's Workshop.`,
      completionCondition: spiritCoreGiven,
    },
  ],
  failureCondition: spiritCoreGiven,
  rewards: [],
};

export const forgelordsWorkshopQuest2: Quest = {
  name: `Forgelord's Footsteps II`,
  description: `Forgelord's workshop is a trove of crafting achievements and knowledge, one which you are eager to delve into.`,
  category: 'side',
  steps: [
    {
      kind: 'collect',
      hint: `Acquire a ${spiritCoreMap.meridianOpening.name} for the Forge Spirit ({held} held).`,
      item: spiritCoreMap.meridianOpening.name,
      amount: 1,
    },
    {
      kind: 'condition',
      hint: `Return to First Mountain and give the ${spiritCoreMap.meridianOpening.name} to the Forge Spirit in Forgelord's Workshop.`,
      completionCondition: spiritCoreIIGiven,
    },
  ],
  failureCondition: spiritCoreIIGiven,
  rewards: [],
};

export const forgelordsWorkshopQuest3: Quest = {
  name: `Forgelord's Footsteps III`,
  description: `Forgelord's workshop is a trove of crafting achievements and knowledge, one which you are eager to delve into.`,
  category: 'side',
  steps: [
    {
      kind: 'collect',
      hint: `Acquire a ${spiritCoreMap.qiCondensation.name} for the Forge Spirit ({held} held).`,
      item: spiritCoreMap.qiCondensation.name,
      amount: 1,
    },
    {
      kind: 'condition',
      hint: `Return to First Mountain and give the ${spiritCoreMap.qiCondensation.name} to the Forge Spirit in Forgelord's Workshop.`,
      completionCondition: spiritCoreIIIGiven,
    },
  ],
  failureCondition: spiritCoreIIIGiven,
  rewards: [],
};

export const forgelordsWorkshopQuest4: Quest = {
  name: `Forgelord's Footsteps IV`,
  description: `You have been told of another of Forgelord's workshops situated in the Northern Wastes. There, you may learn even more of his secrets.`,
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: `Find Forgelord's Workshop in the Northern Wastes.`,
      completionCondition: vaultDiscovered,
    },
    {
      kind: 'speakToCharacter',
      hint: 'Bring the crystal back to the Forge Spirit.',
      character: forgeSpiritName,
      event: [
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'smiling',
          text: `"Well, if it isn't my favourite Disciple. How can I help you today?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Tell the spirit about the workshop in the Northern Wastes',
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You tell the spirit about the workshop in the Northern Wastes, and what you discovered within.',
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'thoughtful',
          text: `"So, he built it after all..." The spirit murmurs, seemingly lost in thought. "The Vault of Infinite Reflections." It floats in place for a moment, almost seeming to fade away, before shaking its head and returning to you. "Come, follow me. I have something to show you."`,
        },
        {
          kind: 'text',
          text: 'The Forge Spirit leads you into the depths of the workshop, entering a room full of weathered and worn scrolls. It waves its hand, and the scrolls soar into the air, accompanied by a thick cloud of dust that sends you coughing.',
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          text: `"Ah, I forget you Disciples need to breathe. My apologies." The spirit chuckles, before pointing to a scroll that floats in front of you. "Take a read."`,
        },
        {
          kind: 'text',
          text: 'You brush the dust from your eyes, and take a look at the scroll. It is part of a diagram of a multi-layered, multi-faceted formation, constructed through the use of a variety of metals in both the physical and meta-physical planes. A master of formation work. And an exact match for the formation you discovered in the Wasteland Workshop.',
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'thoughtful',
          text: `"Forgelord envisioned this as a way to avoid the centuries of experimentation that goes into crafting new recipes. A formation to look at the resonance of the materials to narrow down their potential uses, and produce a recipe with the potential of being <aquamarine>sublime</aquamarine>." The spirit looks at you, its eyes glowing with a fierce intensity. "I take it you still have the qi-crystal?"`,
        },
        {
          kind: 'text',
          text: 'You nod and pull it from your Spatial Ring.',
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'examining',
          text: `The spirit glides over and peers at it closely. "Yes. Yes. Masterful work, as always. An easy fix, I think. We just need some Zongshi ingots from the Shugou Chasm. It's one of the few metals that can hold the resonance of the crystal without shattering, and the only one within an acceptable distance of you. You can find the chasm on the eastern side of the Northern Wastes."`,
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          text: `"Once you have them, return and I'll help repair the crystal. Then, the Vault of Infinite Reflections awaits."`,
        },
      ],
    },
    {
      kind: 'collect',
      hint: 'Travel to the Shugou Chasm and collect 6 Zongshi Ingots ({held} held).',
      item: zongshiIngot.name,
      amount: 6,
    },
    {
      kind: 'speakToCharacter',
      hint: 'Bring the Zongshi Ingots back to the Forge Spirit.',
      character: forgeSpiritName,
      event: [
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'smiling',
          text: `"Ah, you've returned. And with the Zongshi Ingots, no less. Excellent work." The spirit takes the ingots from you and begins to work, the metal bending and twisting under its touch. After a few moments, it hands the crystal back to you. "There. Good as new."`,
        },
        {
          kind: 'removeItem',
          item: {
            name: zongshiIngot.name,
          },
          amount: '6',
        },
        {
          kind: 'text',
          text: 'You take the crystal back, feeling the power thrumming within it.',
        },
        {
          kind: 'flag',
          flag: vaultCrystalRepaired,
          value: '1',
          global: true,
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          text: `The Forge Spirit nods at you. "Take that back to the Wasteland Workshop and replace it in the formation. And once you have done, here, take this."`,
        },
        {
          kind: 'addItem',
          item: {
            name: forgePillPrimer.name,
          },
          amount: '1',
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'pointing',
          text: `"Use that within the Vault of Infinite Reflections to discover a new recipe, I'm sure you'll find it useful. If you need more, you can always come back to me. I have quite a number I can exchange for spirit stones."`,
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'smiling',
          text: `"Good luck, disciple. May the vault serve you well."`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: 'Return to the Wasteland Workshop and replace the crystal in the formation.',
      completionCondition: vaultRepaired,
    },
  ],
  rewards: [],
};

export const forgelordsWorkshopQuests = [
  forgelordsWorkshopQuest1,
  forgelordsWorkshopQuest2,
  forgelordsWorkshopQuest3,
  forgelordsWorkshopQuest4,
];
