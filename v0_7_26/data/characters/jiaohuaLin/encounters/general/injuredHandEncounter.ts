import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import {
  jiaohuaLinName,
  jiaohuaLinFriendsUnlocked,
  jiaohuaLinConfidantUnlocked,
  jiaohuaLinPathSelected,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const injuredHandEncounter: CharacterEncounter = {
  id: 'jiaohuaLinInjuredHand',
  condition: `1`,
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `You round the corner into the western corridor and find Jiaohua wrapping a strip of linen around her left hand. A thin line of blood has already soaked through the first layer. A chipped formation chisel lies on the ground beside her, its edge dark and wet.`,
    },
    {
      kind: 'text',
      text: `The wall section behind her has been partially cleared of plaster, fresh notation covering the exposed stone in neat columns, and a survey map pinned to a wooden frame propped against the opposite wall speaks to hours of work.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'worried',
      text: `"Oh, it looks worse than it is! The chisel slipped. The stone in this section is much denser than the eastern wing, and I got overconfident." She tucks the end of the linen strip under itself and flexes her fingers, testing the grip. "See? Shallow."`,
    },
    {
      kind: 'text',
      text: `She picks up the chisel with her right hand, examines the chipped edge, and sets it down again. The damaged tool is useless for fine work. She reaches for the backup set in her satchel, but the clasp is stiff, and her wrapped hand cannot manage the latch.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${devotedPath}`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
            {
              kind: 'text',
              text: `You reach for the clasp. Her good hand catches your wrist before you touch it.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `She catches your wrist before you reach the clasp, her grip firm despite the cut. "I did not ask, but since you are here..." She guides your hand to the latch herself, pressing your fingers onto the metal. "Open that. Now hand me the second chisel, the one with the bone handle. Good!" She turns back to the wall. "Now hold the lantern at this angle and do not move it until I tell you, {forename}. You are being very useful."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${defiantPath}`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'thoughtful' },
            {
              kind: 'text',
              text: `You pop the clasp open and pull the fresh chisel out yourself, turning it in the lantern light to check the edge before handing it to her.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `She takes it and weighs it in her good hand. "You checked the edge!" The corners of her mouth shift. "I would have grabbed the first one. Good instinct." She turns back to the wall. "The next section needs clearing before I can chisel. Would you take the upper portion, {forename}? You can reach it without the stool, and it will save me climbing up there one-handed."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You undo the clasp and pass her the chisel. She nods once and turns it in her fingers, checking the edge.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Good edge! This will hold for the rest of the session." She gestures at the wall with the chisel. "The section above is too high for me to reach without the stool, and I am not climbing anything one-handed. If you have a moment, {forename}, knock the loose plaster free? You would be saving me an hour."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinConfidantUnlocked} >= 1`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You reach over and open the clasp. She pulls out the fresh chisel and tests it against her thumbnail.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"I would have managed, but thank you! The backup set is sharper than the one I was using, so you may have done me a favour." She looks at the wall above her head. "If you have nothing pressing, {forename}, the plaster on the upper section needs clearing and I cannot reach it one-handed. Would you mind?"`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You flip the clasp open. She pulls the chisel free and inspects it, turning it toward the lantern light.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Appreciated!" She sets the fresh chisel against the stone and lines up her next cut. "You can continue past if you need to. I will be here for another two hours at least, so come say hello on your way back."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You open the clasp and step back. She pulls the chisel out, checks the edge, and nods to herself.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"Thank you." She turns back to the wall, the dismissal polite and automatic.`,
            },
          ],
        },
      ],
    },
  ],
};
