import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinFriendsUnlocked } from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;
const swornPath = `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`;

export const formationDiscoveryEncounter: CharacterEncounter = {
  id: 'jiaohuaLinFormationDiscovery',
  condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
  cooldown: { min: 4, max: 8 },
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `You hear Jiaohua before you see her. Her voice carries down the corridor from the eastern wing, sharp and clipped, directing someone to bring more light. You round the corner and find her crouched at the base of a wall section, her fingers pressed flat against the stone. A formation-lantern hovers at her shoulder, its light trained on a stretch of plaster where fresh cracks have exposed the rock beneath.`,
    },
    {
      kind: 'text',
      text: `Flakes of plaster dust cover her knees and the front of her robe. A chisel, a coarse brush, and a fine brush sit on the ground beside her, along with three strips of parchment already covered in dense notation. She glances up when your footsteps reach her.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Oh, come here, come here!" Her eyes stay on the stone, fingers tracing a groove in the exposed rock around a tight curve. "Kneel beside me and put your hand here. You have to feel this."`,
            },
            {
              kind: 'text',
              text: `You kneel where she points and she takes your hand and presses your fingertips into the groove, the stone warm and faintly vibrating in a rhythm you do not recognize.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"That pulse is not decay. It is active! Something beneath this wall is still cycling qi after all these centuries. Isn't that remarkable?" Her thumb settles over the back of your hand, holding your fingers in place. "Hold steady for me while I map it. Channel into the groove, gently."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `She sits back on her heels, eyes bright. "Oh, perfect timing! Come look at this and tell me what you think, {forename}."`,
            },
            {
              kind: 'text',
              text: `You crouch beside her. The exposed stone shows a formation groove running in a tight spiral, unlike anything in the catalogued sections of the tomb. The groove is warm to the touch and pulses faintly when you press your thumb into it.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"I found it twenty minutes ago and I have been sitting here trying not to get too excited. The pulse is active, not residual!" She watches your hand on the stone. "What do you make of the spiral? I have a theory, but I want yours first."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"{forename}! Get over here." She waves you down with one hand. "I have found something wonderful and I need a second pair of hands before I lose the section to plaster dust."`,
            },
            {
              kind: 'text',
              text: `You kneel beside her. The exposed stone shows a formation groove spiralling inward in a pattern that does not match any catalogued section. When you press your thumb into the groove, the stone is warm and pulses against your skin.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `"Active qi, still cycling after all this time! Hold the lantern steady at this angle while I sketch the full pattern. And hand me the brush, the fine one." She nods toward the tools on the ground. "We can argue about what it means after I have a clean diagram."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Ah, {forename}, come here!" She beckons without looking up. "I have found a formation groove beneath the plaster that is not in any of the survey records. Look at this."`,
            },
            {
              kind: 'text',
              text: `You crouch beside her. The exposed stone shows a groove spiralling inward, and when you press your thumb into it, the stone is warm and pulses faintly.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Active qi! Still cycling after all this time, can you believe it?" She taps the groove with her nail. "Hold the lantern for me while I sketch the pattern. Try not to breathe on the plaster, it is fragile."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `She works at the wall for the next half hour, sketching the spiral strip by strip while you keep watch over the corridor behind her. Dust settles on both of you. The tomb air is cool and still, and the only sounds are the scratch of her charcoal and the low hum of the formation beneath the stone.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'serious',
      text: `"That will do for today." She rolls the parchment strips and tucks them into her sleeve, then brushes the dust from her knees. "I will cross-reference the spiral against the primary lattice tonight. If this connects to the containment structure, {forename}, it changes everything. Everything!"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'text',
              text: `She reaches up and brushes a streak of plaster dust from your cheek with her thumb, her touch lingering at the corner of your jaw.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"You are wonderful, {forename}. Do not let anyone else claim your time tomorrow. I may need you again."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `She holds the rolled parchment toward you. "Keep this copy. If you have ideas about the spiral before I finish my analysis, I want to hear them."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Thank you." She caps her ink and straightens. "If the spiral connects to the containment structure, we may need to revise the entire survey. I will send word when I have results."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Thank you, {forename}. Truly." She gathers her tools, a streak of charcoal across her cheek. "I will let you know what the analysis turns up."`,
            },
          ],
        },
      ],
    },
  ],
};
