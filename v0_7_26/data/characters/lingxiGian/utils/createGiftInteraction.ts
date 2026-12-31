import { GiftCharacterInteraction } from '../../../../types/character';
import { flag } from '../../../../util/flag';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { lingxiGianAidFlag, lingxiGianName } from '../lingxiGianFlags';
import { tr } from '../../../../util/translation';

const loversPath = `${getRelPathFlag(lingxiGianName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(lingxiGianName, 'sworn')} == 1`;
const breakupPath = `${getRelPathFlag(lingxiGianName, 'breakup')} == 1`;
const estrangedFlag = `${flag(lingxiGianName)}_Estranged`;
const healingBreakup = `${breakupPath} && ${estrangedFlag} == 1`;
const friendsTierPath = `${lingxiGianAidFlag} >= 12`;
const closeFriendsTierPath = `${lingxiGianAidFlag} >= 15`;
const swornSiblingTierPath = `${lingxiGianAidFlag} >= 20`;

export const createGiftInteraction = (
  item: string,
  amount: number,
  aidBoost: number,
  improvedItem?: string,
  veryImprovedItem?: string,
): GiftCharacterInteraction => ({
  condition: `${getRelPathFlag(lingxiGianName, 'breakup')} == 0 || ${estrangedFlag} == 1`,
  key: item + amount,
  item: item,
  amount: amount,
  improvedItem: improvedItem,
  improvedAcceptSteps: improvedItem
    ? [
        {
          kind: 'approval',
          character: lingxiGianName,
          amount: '2',
        },
        {
          kind: 'flag',
          flag: lingxiGianAidFlag,
          value: `${lingxiGianAidFlag} + ${aidBoost * 2}`,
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
                  pose: 'thoughtful',
                  text: `Lingxi examines it closely. "This is good work." She sets it aside.`,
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
                  text: `"A higher grade than I asked for." She turns it over in her hands, and her voice drops. "You did not have to do that."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  text: `"Higher quality than requested. You honor our bond, {brother/sister}. I will put this to good use."`,
                },
              ],
            },
            {
              condition: swornSiblingTierPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  text: `"Higher quality than requested. You know my standards, {forename}, and you meet them. My thanks."`,
                },
              ],
            },
            {
              condition: closeFriendsTierPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'startled',
                  text: `"This is higher quality than I asked. I did not expect you to pay such attention, {forename}."`,
                },
              ],
            },
            {
              condition: friendsTierPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'thoughtful',
                  text: `"A higher grade than I requested. You have a sharp eye for quality, {forename}."`,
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
                  text: `"Hm. This is a higher grade than I asked for. I'll admit, this is... acceptable. You may leave now, {forename}."`,
                },
              ],
            },
          ],
        },
      ]
    : undefined,
  veryImprovedItem: veryImprovedItem,
  veryImprovedAcceptSteps: veryImprovedItem
    ? [
        {
          kind: 'approval',
          character: lingxiGianName,
          amount: '3',
        },
        {
          kind: 'flag',
          flag: lingxiGianAidFlag,
          value: `${lingxiGianAidFlag} + ${aidBoost * 3}`,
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
                  pose: 'thoughtful',
                  text: `Lingxi holds it up to the light. She is quiet for a long time. "Thank you." The words sound like they cost her something.`,
                },
              ],
            },
            {
              condition: loversPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'blushing',
                  text: `"This is..." She stops. Her fingers close around it, careful and deliberate. "You always manage to surprise me, {forename}."`,
                },
              ],
            },
            {
              condition: swornPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  text: `"Sublime quality. I would expect nothing less from my {brother/sister}. You have my genuine thanks."`,
                },
              ],
            },
            {
              condition: swornSiblingTierPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  text: `"Truly exceptional. You continue to surprise me, {forename}. My thanks."`,
                },
              ],
            },
            {
              condition: closeFriendsTierPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'thoughtful',
                  text: `"That is rare indeed. You have my genuine thanks, {forename}."`,
                },
              ],
            },
            {
              condition: friendsTierPath,
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  text: `"Sublime quality. That is more than I asked for, {forename}. I will put it to good use."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: lingxiGianName,
                  pose: 'startled',
                  text: `"This is... sublime quality. Even I must admit, I have rarely seen its equal. You have outdone yourself, {forename}."`,
                },
              ],
            },
          ],
        },
      ]
    : undefined,
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: healingBreakup,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'examining',
              text:
                amount > 1
                  ? tr(
                      'Lingxi does not look up from her work. "I could use some <itm>{itemName}</itm>."',
                      { itemName: item },
                    )
                  : tr(
                      'Lingxi does not look up from her work. "I could use a <itm>{itemName}</itm>."',
                      { itemName: item },
                    ),
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"You want to bring me something?" The corner of her mouth lifts. "I could use some <itm>{itemName}</itm>, if you are offering."',
                      { itemName: item },
                    )
                  : tr(
                      '"You want to bring me something?" The corner of her mouth lifts. "I could use a <itm>{itemName}</itm>, if you are offering."',
                      { itemName: item },
                    ),
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text:
                amount > 1
                  ? tr(
                      '"A gift for me? I appreciate the thought, {brother/sister}. I have need of some <itm>{itemName}</itm>, if you can acquire them."',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift for me? I appreciate the thought, {brother/sister}. I have need of a <itm>{itemName}</itm>, if you can acquire one."',
                      { itemName: item },
                    ),
            },
          ],
        },
        {
          condition: swornSiblingTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smiling',
              text:
                amount > 1
                  ? tr(
                      '"A gift from you is always welcome, {forename}." The corner of her mouth lifts. "I have need of some <itm>{itemName}</itm>, if you can spare them."',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift from you is always welcome, {forename}." The corner of her mouth lifts. "I have need of a <itm>{itemName}</itm>, if you can spare one."',
                      { itemName: item },
                    ),
            },
          ],
        },
        {
          condition: closeFriendsTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text:
                amount > 1
                  ? tr(
                      'She glances at you with a small nod. "You remembered I needed this. I could use some <itm>{itemName}</itm>."',
                      { itemName: item },
                    )
                  : tr(
                      'She glances at you with a small nod. "You remembered I needed this. I could use a <itm>{itemName}</itm>."',
                      { itemName: item },
                    ),
            },
          ],
        },
        {
          condition: friendsTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text:
                amount > 1
                  ? tr(
                      '"You have brought me something? Very well, I can use some <itm>{itemName}</itm>."',
                      { itemName: item },
                    )
                  : tr(
                      '"You have brought me something? Very well, I can use a <itm>{itemName}</itm>."',
                      { itemName: item },
                    ),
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
              text:
                amount > 1
                  ? tr(
                      '"A gift? Such material desires are beneath one as perfect as I. However, bring me some <itm>{itemName}</itm>, and I may consider accepting them."',
                      { itemName: item },
                    )
                  : tr(
                      '"A gift? Such material desires are beneath one as perfect as I. However, bring me a <itm>{itemName}</itm>, and I may consider accepting it."',
                      { itemName: item },
                    ),
            },
          ],
        },
      ],
    },
  ],
  acceptSteps: [
    {
      kind: 'approval',
      character: lingxiGianName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: lingxiGianAidFlag,
      value: `${lingxiGianAidFlag} + ${aidBoost}`,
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
              pose: 'thoughtful',
              text: `"Acceptable." She takes it and turns back to her work.`,
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"This will do nicely." She tucks it away, fingers brushing yours as she takes it. "Thank you, {forename}."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"Acceptable quality. You have my thanks, {brother/sister}."`,
            },
          ],
        },
        {
          condition: swornSiblingTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"You continue to prove your worth, {forename}." She takes it with both hands, holding your gaze for a moment longer than necessary. "My thanks."`,
            },
          ],
        },
        {
          condition: closeFriendsTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"I have been hoping for this." She takes it with care, a small nod of acknowledgment. "You have my thanks, {forename}."`,
            },
          ],
        },
        {
          condition: friendsTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Adequate." She tucks it away without ceremony. "Thank you, {forename}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"Hm, this is adequate, barely. I will accept your offering. You may leave now, {forename}."`,
            },
          ],
        },
      ],
    },
  ],
  declineSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: healingBreakup,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `Lingxi turns back to her work.`,
            },
          ],
        },
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"Another time, then." She shrugs, but her eyes stay on you. "I am not going anywhere."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"No matter. There will be other opportunities, {brother/sister}."`,
            },
          ],
        },
        {
          condition: swornSiblingTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Keep it for now. I will find you when I am next in need."`,
            },
          ],
        },
        {
          condition: closeFriendsTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"Then we will speak again later. Until then, {forename}."`,
            },
          ],
        },
        {
          condition: friendsTierPath,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              text: `"Another time, then. Goodbye."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: `"I had no need for such a thing anyway. Goodbye, {forename}."`,
            },
          ],
        },
      ],
    },
  ],
});
