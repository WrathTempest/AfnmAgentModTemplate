import { LocalFireDepartment } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types/character';
import { flag } from '../../../../util/flag';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { lingxiGianName, lingxiGianCraftingMonth } from '../lingxiGianFlags';

import { lingxi4Recipe } from '../../../items/recipes/misc/lingxiRecipes';

const loversPath = `${getRelPathFlag(lingxiGianName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(lingxiGianName, 'sworn')} == 1`;
const breakupFlag = getRelPathFlag(lingxiGianName, 'breakup');
const estrangedFlag = `${flag(lingxiGianName)}_Estranged`;
const healingBreakup = `${breakupFlag} == 1 && ${estrangedFlag} == 1`;

export const crafting4Interaction: CustomCharacterInteractionBlock = {
  condition: `${getRelPathFlag(lingxiGianName, 'breakup')} == 0 || ${estrangedFlag} == 1`,
  name: "Attempt Lingxi's recipe",
  tooltip: "Attempt to craft Lingxi's experimental recipe.",
  icon: LocalFireDepartment,
  cooldown: 3,
  interaction: {
    condition: `month >= ${lingxiGianCraftingMonth}`,
    event: [
      {
        kind: 'conditional',
        branches: [
          {
            condition: healingBreakup,
            children: [
              {
                kind: 'text',
                text: 'Lingxi glances at you as you approach. She sets her tools aside but does not smile.',
              },
            ],
          },
          {
            condition: loversPath,
            children: [
              {
                kind: 'text',
                text: 'Lingxi watches you approach, her hand pausing mid-stroke through her hair. The usual coolness in her expression thaws into something subtler, a quiet attentiveness she reserves for you alone.',
              },
            ],
          },
          {
            condition: swornPath,
            children: [
              {
                kind: 'text',
                text: 'Lingxi nods as you approach, setting aside the notes she was reviewing to give you her full attention.',
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'text',
                text: 'Lingxi regards you with a cool expression as you approach, idly running her hand through her hair.',
              },
            ],
          },
        ],
      },
      {
        kind: 'flag',
        flag: lingxiGianCraftingMonth,
        value: 'month + 3',
        global: true,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: healingBreakup,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'offering',
                text: `"You want to try the recipe." She pushes the cauldron toward you. "Go ahead."`,
              },
            ],
          },
          {
            condition: loversPath,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                text: `"Back for another attempt?" Lingxi's tone is direct, stripped of its usual performative edge. "Good. I've been wanting to see what you make of this version."`,
              },
            ],
          },
          {
            condition: swornPath,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                text: `"Ready for another round with my recipe, {brother/sister}? Your persistence does you credit. Let's see what we can learn this time."`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'smug',
                text: `"So, looking to try your hand at my recipe once again? I suppose I can't fault you for your persistence." Lingxi says, her voice a touch warmer than usual. "Let's see if you can manage to impress me this time."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'crafting',
        recipe: lingxi4Recipe.name,
        basicCraftSkill: 1,
        perfectCraftSkill: 2,
        sublimeCraftSkill: 4,
        sublime: [
          {
            kind: 'text',
            text: "The pill that you create is truly sublime, smooth and perfect and shimmering with power. Yet, it feels wrong, far too stable to be consumed and digested. Looking up you can see the disappointment in Lingxi's eyes as she regards it, seemingly having reached the same conclusion as you.",
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: `"Tch. Not exactly the resounding success I was hoping for." Lingxi murmurs. "Still, you produced my recipe more than perfectly, including its evident flaws. That, I must admit, is an impressive feat."`,
          },
          {
            kind: 'approval',
            character: lingxiGianName,
            amount: '4',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: healingBreakup,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    text: `"I will let you know when the next version is ready." She turns back to her notes.`,
                  },
                  {
                    kind: 'text',
                    text: `You leave her to her work.`,
                  },
                ],
              },
              {
                condition: loversPath,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"I need to rework this recipe before the next attempt." Lingxi meets your eyes, and the corner of her mouth lifts. "Come find me when you're ready to try again."`,
                  },
                  { kind: 'pose', character: lingxiGianName, pose: 'smiling' },
                  {
                    kind: 'text',
                    text: `Lingxi turns back to her notes, already scribbling corrections. You catch the faintest trace of a smile on her lips as you leave.`,
                  },
                ],
              },
              {
                condition: swornPath,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"I need to rework this recipe. Thank you for your help, {brother/sister}. I will let you know when I have a new version ready."`,
                  },
                  {
                    kind: 'text',
                    text: `Lingxi gives you a respectful nod before turning back to her workbench. You take your leave.`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"Now, I need to rework this recipe. Go, and may fate bring us together again."`,
                  },
                  {
                    kind: 'text',
                    text: `Lingxi turns away, the dismissal hanging blatant in the air between you. With a shrug, you walk off and leave her alone.`,
                  },
                ],
              },
            ],
          },
        ],
        perfect: [
          {
            kind: 'text',
            text: "The pill that you create is complete, smooth and perfect and shimmering with power. Yet, it feels wrong, far too stable to be consumed and digested. Looking up you can see the disappointment in Lingxi's eyes as she regards it, seemingly having reached the same conclusion as you.",
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: `"Tch. Not exactly the resounding success I was hoping for." Lingxi murmurs. "Still, you produced my recipe perfectly, including its evident flaws. That, I must admit, is an impressive feat."`,
          },
          {
            kind: 'approval',
            character: lingxiGianName,
            amount: '2',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: healingBreakup,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    text: `"I will let you know when the next version is ready." She turns back to her notes.`,
                  },
                  {
                    kind: 'text',
                    text: `You leave her to her work.`,
                  },
                ],
              },
              {
                condition: loversPath,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"I need to rework this recipe before the next attempt." Lingxi meets your eyes, and the corner of her mouth lifts. "Come find me when you're ready to try again."`,
                  },
                  { kind: 'pose', character: lingxiGianName, pose: 'smiling' },
                  {
                    kind: 'text',
                    text: `Lingxi turns back to her notes, already scribbling corrections. You catch the faintest trace of a smile on her lips as you leave.`,
                  },
                ],
              },
              {
                condition: swornPath,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"I need to rework this recipe. Thank you for your help, {brother/sister}. I will let you know when I have a new version ready."`,
                  },
                  {
                    kind: 'text',
                    text: `Lingxi gives you a respectful nod before turning back to her workbench. You take your leave.`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"Now, I need to rework this recipe. Go, and may fate bring us together again."`,
                  },
                  {
                    kind: 'text',
                    text: `Lingxi turns away, the dismissal hanging blatant in the air between you. With a shrug, you walk off and leave her alone.`,
                  },
                ],
              },
            ],
          },
        ],
        basic: [
          {
            kind: 'text',
            text: "The pill that you create is complete, but strangely disjointed and malformed. It seems to hold little to no power, and you can see the disappointment in Lingxi's eyes as she regards it.",
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: `"Tch. Not exactly the resounding success I was hoping for." Lingxi murmurs. "Regardless, the fact you managed to produce anything at all is a sign I am on the right track. Thank you for your assistance."`,
          },
          {
            kind: 'approval',
            character: lingxiGianName,
            amount: '1',
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: healingBreakup,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    text: `"I will let you know when the next version is ready." She turns back to her notes.`,
                  },
                  {
                    kind: 'text',
                    text: `You leave her to her work.`,
                  },
                ],
              },
              {
                condition: loversPath,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"I need to rework this recipe before the next attempt." Lingxi meets your eyes, and the corner of her mouth lifts. "Come find me when you're ready to try again."`,
                  },
                  { kind: 'pose', character: lingxiGianName, pose: 'smiling' },
                  {
                    kind: 'text',
                    text: `Lingxi turns back to her notes, already scribbling corrections. You catch the faintest trace of a smile on her lips as you leave.`,
                  },
                ],
              },
              {
                condition: swornPath,
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"I need to rework this recipe. Thank you for your help, {brother/sister}. I will let you know when I have a new version ready."`,
                  },
                  {
                    kind: 'text',
                    text: `Lingxi gives you a respectful nod before turning back to her workbench. You take your leave.`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'thoughtful',
                    text: `"Now, I need to rework this recipe. Go, and may fate bring us together again."`,
                  },
                  {
                    kind: 'text',
                    text: `Lingxi turns away, the dismissal hanging blatant in the air between you. You push yourself to your feet and leave her alone.`,
                  },
                ],
              },
            ],
          },
        ],
        failed: [
          {
            kind: 'text',
            text: `<i><b>BOOM!</b></i> The cauldron explodes, sending you tumbling back onto the floor, ears ringing and head spinning.`,
          },
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'thoughtful',
            text: `"Tch. The same issue." Lingxi murmurs, stepping past you to right the cauldron and replace the ingredients. "I really need to rework this whole thing. Thank you anyway, your assistance was useful."`,
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: healingBreakup,
                children: [
                  {
                    kind: 'text',
                    text: `Lingxi rights the cauldron and replaces the ingredients. You leave her to it.`,
                  },
                ],
              },
              {
                condition: loversPath,
                children: [
                  {
                    kind: 'text',
                    text: `Lingxi offers you a hand up, her grip firm and steady. She holds on a moment longer than necessary before releasing you. You dust yourself off and leave her to her work.`,
                  },
                ],
              },
              {
                condition: swornPath,
                children: [
                  {
                    kind: 'text',
                    text: `Lingxi extends a hand and pulls you to your feet. She gives you a brisk nod of thanks before turning back to the cauldron.`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: `Lingxi turns away, the dismissal hanging blatant in the air between you. You push yourself to your feet and leave her alone.`,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
};
