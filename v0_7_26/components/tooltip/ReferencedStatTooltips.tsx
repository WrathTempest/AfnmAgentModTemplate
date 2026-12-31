import { Fragment, ReactNode } from 'react';
import { renderUncommonStatTooltips } from './renderCombatStats';
import { renderUncommonCraftingStatTooltips } from './renderCraftingStats';
import { findReferencedStats, type ReferenceSources } from './referencedStatTooltipUtils';

export function ReferencedStatTooltips({
  combat = [],
  crafting = [],
  excludeReferences = [],
  isAux = true,
}: ReferenceSources & { isAux?: boolean }) {
  const found = findReferencedStats({ combat, crafting, excludeReferences });
  const output: ReactNode[] = [];
  renderUncommonStatTooltips(found.combat, output, new Set(), isAux);
  renderUncommonCraftingStatTooltips(found.crafting, output, new Set(), isAux);
  return (
    <>
      {output.map((tooltip, index) => (
        <Fragment key={index}>{tooltip}</Fragment>
      ))}
    </>
  );
}
