import { cloneElement, type CSSProperties, type ReactElement } from 'react';
import { GameTooltip } from './GameTooltip';
import { ReferencedStatTooltips } from './ReferencedStatTooltips';
import { hasReferencedStatTooltips } from './referencedStatTooltipUtils';
import { t } from '../../util/translation';

type ReferencedStatTooltipTriggerProps = {
  children: ReactElement<{ tabIndex?: number; style?: CSSProperties }>;
  combat?: readonly unknown[];
  crafting?: readonly unknown[];
  controllerLabel?: string;
};

export function ReferencedStatTooltipTrigger({
  children,
  combat = [],
  crafting = [],
  controllerLabel,
}: ReferencedStatTooltipTriggerProps) {
  if (!hasReferencedStatTooltips({ combat, crafting })) return children;

  const trigger = cloneElement(children, {
    tabIndex: children.props.tabIndex ?? 0,
    style: { ...children.props.style, cursor: 'help' },
  });

  return (
    <GameTooltip
      controllerLabel={controllerLabel ?? t('Details')}
      provider={() => (
        <ReferencedStatTooltips combat={combat} crafting={crafting} isAux={false} />
      )}
    >
      {trigger}
    </GameTooltip>
  );
}
