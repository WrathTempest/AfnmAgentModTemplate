import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/omen/DoomedFrailty.png';
import direIcon from '../../../../assets/techniques/omen/DoomManifest.png';

export const misfortune: BattleBuff = {
  name: 'Misfortune',
  icon,
  school: 'fate',
  canStack: true,
  maxStacks: { value: 10, stat: undefined },
  stats: {
    weakness: { value: 1.5, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 1.5, stat: undefined, scaling: 'stacks' },
  },
  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 3,
      effects: [{ kind: 'consumeBuff', buff: 'self', amount: { value: 1, stat: undefined } }],
    },
  ],
};

export const direMisfortune: BattleBuff = {
  ...misfortune,
  name: 'Dire Misfortune',
  icon: direIcon,
  maxStacks: { value: 6, stat: undefined },
  stats: {
    weakness: { value: 2.5, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 2.5, stat: undefined, scaling: 'stacks' },
  },
};
