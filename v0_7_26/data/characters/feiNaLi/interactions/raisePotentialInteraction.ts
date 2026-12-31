import { AutoAwesome } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types/character';
import { Realm, realms } from '../../../../types/realm';
import { itemFlag } from '../../../../util/flag';
import { tr } from '../../../../util/translation';
import { awakenedHeartFiber } from '../../../items/treasure/awakenedHeartFiber';
import {
  feiNaLiCloseCondition,
  feiNaLiName,
  feiNaLiPotentialCooldown,
  feiNaLiPotentialCost,
} from '../feiNaLiFlags';

// Shared by the interaction block and the success-branch cooldown step so the key stays in sync.
const imbuePotentialName = 'Imbue Potential';

export const createRaisePotentialInteraction = (realm: Realm): CustomCharacterInteractionBlock => ({
  condition: feiNaLiCloseCondition,
  name: imbuePotentialName,
  tooltip: tr(
    'Add one hidden potential to a piece of equipment. Costs <num>{cost}</num> Awakened Heart Fibers.',
    {
      cost: feiNaLiPotentialCost,
    },
  ),
  icon: AutoAwesome,
  cooldown: feiNaLiPotentialCooldown,
  cooldownOnComplete: true,
  interaction: {
    condition: '1',
    disableCondition: `${itemFlag(awakenedHeartFiber.name)} < ${feiNaLiPotentialCost}`,
    disableTooltip: 'Requires <num>{cost}</num> Awakened Heart Fibers',
    disableTooltipVariables: () => ({ cost: feiNaLiPotentialCost }),
    event: [
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"Bring me the piece you want made stronger. I'll open it up and work a little of the same life into it that she worked into me. It's slow, and it eats good fibers, so I can only do it once in a long while."`,
      },
      {
        kind: 'raiseHiddenPotential',
        description:
          'Choose a piece of equipment for Fei Na Li to work. She will set one thread of true life into it.',
        maxStars: 3 * realms.indexOf(realm),
        costItem: { name: awakenedHeartFiber.name, amount: feiNaLiPotentialCost },
        success: [
          {
            kind: 'setCustomCooldown',
            character: feiNaLiName,
            customName: imbuePotentialName,
            cooldown: feiNaLiPotentialCooldown,
          },
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'offering',
            text: `She ties off the last stitch and lays the piece back in your hands. "There. It holds more now. Take it to a forge and draw the strength out when you're ready."`,
          },
        ],
        cancel: [
          {
            kind: 'speech',
            character: feiNaLiName,
            text: `She sets the needle down. "Changed your mind? That's fine. I've still got the fibers, and you know where to find me. Come back when you've picked a piece."`,
          },
        ],
      },
    ],
  },
});
