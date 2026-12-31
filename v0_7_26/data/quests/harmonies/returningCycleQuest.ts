import { Quest } from '../../../types/quest';
import { forgeSpiritName } from '../../characters/characterNames';
import { returningCycleUnlocked } from '../../flags/coreFormationVaultFlags';
import { returningCycleReconstructionRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import { firstMountainName } from '../../locations/locationNames';
import { pathOfSublimeCraftingComplete } from '../pathOfSublimeCrafting';

export const returningCycleQuest: Quest = {
  name: 'What the Furnace Kept',
  description:
    "A copper-leaf treatise from a treasure vault bears Te Jinshu's arsenal seal, field notes written over the official formation, and a later mark left by Forgelord. Take it to the Forge Spirit and learn why Forgelord preserved the crew's work.",
  category: 'side',
  steps: [
    {
      kind: 'speakToCharacter',
      hint: 'Show the Returning Cycle Treatise to the Forge Spirit on First Mountain.',
      character: forgeSpiritName,
      event: [
        {
          kind: 'speech',
          character: forgeSpiritName,
          text: `The Forge Spirit waves to you as you approach and glides across the bench. "So, I sense you have a purpose. What have you brought me?"`,
        },
        {
          kind: 'text',
          text: "You place the open treatise beneath the workshop lamps. The spirit holds one pale hand above the first leaf. Violet light follows the three strokes of Te Jinshu's seal, then spreads into the formal channels below it.",
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'smiling',
          text: `"I see you've been perusing the Treasure Vault. I remember this, it was brought in by Forgelord himself. If I recall correctly, it began as a reservoir ledger for a field forge under Te Jinshu's command. See these straight channels? The forge crew was ordered to measure every draw of qi, then send the remaining reserve into the army's damaged constructs before withdrawal." The spirit moves its hand to the cramped additions. "Someone changed the order."`,
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'thoughtful',
          text: `"A corruption storm had stripped the wards from the western evacuation road. The field tally lists workers and families still waiting to cross. The forge crew sealed its reservoir and used these added channels to make portable ward plates through the night. That diverted qi was meant for the metal army."`,
        },
        {
          kind: 'text',
          text: "The spirit sends a thread of qi through the handwritten channels. Light gathers one measure at a time in the drawn reservoir. Fine side channels glow red as they bleed power away. When the spirit touches the stabilize glyph, the reservoir empties through five narrow branches cut toward the crafter's hand.",
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          text: `"That is the Returning Cycle. The crew turned the cost of one piece into control for the next, then spent that control before the reservoir drained them dry. Crude beside an imperial formation, but it kept a forge working after its supply line closed."`,
        },
        {
          kind: 'text',
          text: "At the final leaf, the handwriting disappears beneath a band of soot. Forgelord's mark sits beside it, cut deep enough to expose bright copper.",
        },
        {
          kind: 'speech',
          character: forgeSpiritName,
          pose: 'thoughtful',
          text: `"He found this treatise long after the field forge fell. He added a practice leaf, then sealed the last record beneath a heat-reactive wash." The spirit turns the leaf toward you. "A proper Returning Cycle should heat every channel evenly. Reach sublime with it and the wash will lift."`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: 'Master the Path of Sublime Crafting before attempting the practice leaf.',
      completionCondition: pathOfSublimeCraftingComplete,
    },
    {
      kind: 'event',
      hint: 'Return to the Forge Spirit on First Mountain and complete a sublime Returning Cycle craft.',
      completionCondition: returningCycleUnlocked,
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'text',
          text: 'You fasten the soot-darkened practice leaf around the cauldron. Its storage channel lies against the metal, the stabilize glyph rests beneath your hand, and the five precision branches curl around the rim. The Forge Spirit places a piece of deep copper beside the flame.',
          },
          {
            kind: 'speech',
            character: forgeSpiritName,
            text: `"Here is the whole cycle. Any qi you spend fills the storage channel. Every ten percent gives you one Charge. The charges drain your harmony and qi, but a stabilize will expend them and strengthen your precision. Give it a go."`,
          },
          {
            kind: 'crafting',
            recipe: returningCycleReconstructionRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            noCompanionBuff: true,
            sublime: [
              {
                kind: 'text',
                text: 'The storage channel brightens as you spend qi. Each Charge pulls harder at the cauldron until you press the stabilize glyph. The stored light races through the return channel and divides across the five branches. Your next actions land with a precision that leaves the deep copper smooth enough to reflect the flame.',
              },
              {
                kind: 'text',
                text: "Heat spreads evenly across the practice leaf. The black wash flakes away, exposing rows of tiny writing. Thirty-two workers and their families reached the western ridge. The final ward plate split only after the youngest child crossed into shelter. Beneath the tally, Forgelord added a later note identifying the crew's amended formation as the work he intended to preserve.",
              },
              {
                kind: 'speech',
                character: forgeSpiritName,
                pose: 'examining',
                text: `The Forge Spirit runs a pale finger beneath Forgelord's note. "There is his reason. An imperial ledger recorded thirty-two missing workers. This treatise records the people the forge crew carried out." It closes the blackwood covers and returns them to you. "Keep their cycle moving."`,
              },
              {
                kind: 'flag',
                flag: returningCycleUnlocked,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'returningCycleUnlocked',
              },
              {
                kind: 'removeItem',
                item: { name: 'Returning Cycle Treatise' },
                amount: '1',
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Returning Cycle</gold> harmony.',
              },
              {
                kind: 'speech',
                character: forgeSpiritName,
                text: `"A full reservoir is expensive. Release it when the precision will finish the work."`,
              },
            ],
            perfect: [
              {
                kind: 'speech',
                character: forgeSpiritName,
                pose: 'examining',
                text: `The Forge Spirit tilts the practice leaf beneath the lamp. The black wash remains fixed to the copper. "Perfect, and still below the mark Forgelord set. The leaf will open only for a sublime craft. Try again."`,
              },
            ],
            basic: [
              {
                kind: 'speech',
                character: forgeSpiritName,
                text: `The channels fade as the finished piece cools. "The practice leaf is intact. Review the cycle, then try again."`,
              },
            ],
            failed: [
              {
                kind: 'speech',
                character: forgeSpiritName,
                pose: 'examining',
                text: `The Forge Spirit lifts the practice leaf clear of the slumped copper and checks its channels beneath the lamp. "No damage. Clear the cauldron and begin again when you are ready."`,
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
