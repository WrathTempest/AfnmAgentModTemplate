import type { ManualItem } from '../types/item';
import type { TechniqueElement } from '../types/element';
import { techniqueMap } from '../data/techniques/techniques';

export type ManualCoverKind =
  TechniqueElement | 'shadow' | 'soul' | 'formation' | 'flame' | 'origin';

const neutralCovers: Record<string, ManualCoverKind> = {
  Shadow: 'shadow',
  Soul: 'soul',
  Formation: 'formation',
  'Celadon Flame': 'flame',
  'Star Observers': 'celestial',
};

export const getManualArtwork = (
  manual: ManualItem,
): { cover: ManualCoverKind; artwork: string } => {
  const highlighted = manual.highlightTechnique
    ? techniqueMap[manual.highlightTechnique]
    : undefined;
  const technique =
    highlighted ??
    manual.style.stances
      .flatMap((stance) => stance.stance)
      .map((name) => techniqueMap[name])
      .find((entry) => entry !== undefined);
  const type = technique?.type;
  const cover: ManualCoverKind =
    type === 'origin'
      ? 'origin'
      : Array.isArray(type)
        ? type.length > 1
          ? 'origin'
          : (type[0] ?? 'none')
        : type === 'none'
          ? (neutralCovers[technique?.noneType ?? ''] ?? 'none')
          : (type ?? 'none');
  return { cover, artwork: technique?.icon ?? manual.icon };
};
