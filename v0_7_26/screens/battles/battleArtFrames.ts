import type { BattleArtType } from '../../types/battleArt';
import type { Translatable } from '../../types/translatable';
import { tr } from '../../util/translation';

export const battleSlotLabels: Record<BattleArtType, Translatable> = {
  martial: 'Martial',
  special: tr('Special', undefined, 'battleArtType'),
  utility: tr('Utility', undefined, 'battleArtType'),
  finisher: 'Finisher',
  lifesaving: 'Lifesaving',
};

export const battleArtSlotColours: Record<BattleArtType, string> = {
  martial: '#e3bd74',
  special: '#ef9480',
  utility: '#8cc7e3',
  finisher: '#d1aaee',
  lifesaving: '#a1d3ac',
};

/** Match item borders with a bevel and faint texture confined to the border. */
export function getBattleArtFrameStyle(type: BattleArtType) {
  const seed = Array.from(type).reduce((hash, char) => hash * 31 + char.charCodeAt(0), 0);
  const cracks = Array.from({ length: 3 + (seed % 3) }, (_, index) => {
    const value = seed + index * 1000;
    const angle = (value % 180) + 1;
    const position = 45 + (value % 10);
    return `linear-gradient(${angle}deg, transparent ${position}%, rgba(0,0,0,0.4) ${position + 0.5}%, rgba(0,0,0,0.4) ${position + 1}%, transparent ${position + 1.5}%)`;
  }).join(', ');
  const borderMask = ['right', 'left', 'bottom', 'top']
    .map((direction) => `linear-gradient(to ${direction}, white 0, white 5px, transparent 5px)`)
    .join(', ');

  return {
    boxSizing: 'border-box',
    border: `5px outset ${battleArtSlotColours[type]}`,
    boxShadow: `
      inset 0 0 0 1px rgba(0,0,0,0.6),
      inset 0 0 0 2px rgba(255,255,255,0.2),
      inset 2px 2px 3px rgba(0,0,0,0.5),
      inset -2px -2px 3px rgba(255,255,255,0.3),
      0 2px 4px rgba(0,0,0,0.4),
      0 0 0 1px rgba(0,0,0,0.3)
    `,
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: '-5px',
      pointerEvents: 'none',
      background: `
        ${cracks},
        radial-gradient(circle at 20% 30%, transparent 1px, rgba(0,0,0,0.25) 1px, transparent 2px),
        radial-gradient(circle at 60% 70%, transparent 1px, rgba(0,0,0,0.2) 1px, transparent 2px),
        radial-gradient(circle at 80% 20%, transparent 1px, rgba(255,255,255,0.12) 1px, transparent 2px),
        radial-gradient(circle at 40% 80%, transparent 1px, rgba(0,0,0,0.25) 1px, transparent 2px)
      `,
      opacity: 0.42,
      zIndex: 1,
      maskImage: borderMask,
      maskComposite: 'add',
      WebkitMaskImage: borderMask,
      WebkitMaskComposite: 'source-over',
    },
  };
}
