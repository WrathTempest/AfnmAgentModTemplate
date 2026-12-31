import { MiscItem } from '../../../types/item';
import { UnlockCraftingTechniqueStep } from '../../../types/event';
import { bankedFurnaceActions } from '../../crafting/bankedFurnaceActions';
import icon from '../../../assets/item/misc/bankedFurnaceScrollIcon.png';

const scrollName = 'Banked Furnace Scroll';

export const bankedFurnaceScroll: MiscItem = {
  kind: 'misc',
  name: scrollName,
  description:
    'A soot-stained teaching scroll copied from furnace records recovered near old Shucheng. Its heat-reactive diagrams show how to store excess heat during a craft and spend it when the work begins to strain.',
  icon,
  realm: 'qiCondensation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  actions: [
    {
      name: 'Study the scroll',
      event: [
        {
          kind: 'text',
          text: 'You unroll the scroll across your knees. Soot has gathered in the cracks along its lacquered edges, and the first panel holds a row of furnace cross-sections drawn in black ink. Fine cinnabar lines form six linked circuits around every vessel.',
        },
        {
          kind: 'text',
          text: "A colophon identifies the work as a copy of records recovered from a refining hall outside old Shucheng. Its last entries date to the years after Dong Tiang's ascension, when the living works that sustained the Blossom Empire began to fail and the hall's refiners had to stretch a dwindling supply of fuel.",
        },
        {
          kind: 'text',
          text: 'Those refiners learned to catch the heat left over from each fusion. The first diagram, titled <i>Bank the Furnace</i>, lays six empty circuits around the crafting vessel. <i>Stoke and Fuse</i> drives excess heat into them, filling the pattern one circuit at a time until all six burn red.',
        },
        {
          kind: 'text',
          text: 'You feed a thin thread of qi into the first line. Warmth gathers beneath your fingertip and follows the cinnabar around the painted furnace. The exercise requires you to hold the circuit apart from the vessel itself, close enough to catch escaping heat without feeding it back into the ingredients. When your qi wavers, the line goes cold and forces you to begin again.',
        },
        {
          kind: 'text',
          text: 'Two narrow exits branch from the banked circuits. <i>Draw the Temper</i> directs a small share of stored qi through the material, giving you a brief, controlled pass to refine it. <i>Bank the Furnace</i> draws two shares inward instead, returning enough force to your hands and meridians to continue the work.',
        },
        {
          kind: 'text',
          text: 'The broader routes draw on more of the reserve. <i>Quench the Furnace</i> spreads three shares of stored qi around the vessel and braces the craft when its balance begins to fail. <i>Empty the Furnace</i> tears open every filled circuit at once, sending all the stored heat through the ingredients to drive both their fusion and their refinement before the vessel cools.',
        },
        {
          kind: 'text',
          text: 'You lift your hand from the scroll and reproduce each route in the air above it. Your qi circles an unseen vessel, divides cleanly at every junction, and returns through your fingers in the same measured sequence. Only then does the remaining cinnabar fade. The lacquered paper is blank when you roll it closed, but the six circuits still form around your hand when you call for them.',
        },
        { kind: 'removeItem', item: { name: scrollName }, amount: '1' },
        ...bankedFurnaceActions.map<UnlockCraftingTechniqueStep>((action) => ({
          kind: 'unlockCraftingTechnique',
          craftingTechnique: action.name,
        })),
      ],
    },
  ],
};
