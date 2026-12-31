import { ReactNode } from 'react';
import { Buff } from '../../types/buff';
import { ItemCorruption } from '../../types/item';
import { t } from '../../util/translation';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';

/**
 * Append corruption description lines to an equipment tooltip and register the
 * debuff via the supplied addBuff hook so its full tooltip renders alongside.
 */
export const renderCorruption = (
  corruption: ItemCorruption | null | undefined,
  currentCounter: number,
  lines: ReactNode[],
  addBuff: (buff: Buff) => void,
  trigger: 'combat' | 'craft' = 'combat',
): void => {
  if (!corruption) return;

  const corruptionName = t(corruption.name);
  const debuffName = t(corruption.debuff.displayName ?? corruption.debuff.name);

  lines.push(
    <TooltipLine key="corruption-header" sx={{ mt: 1 }}>
      {parseTooltipLine(t('<num style="color:#d49bff">{name}</num>', { name: corruptionName }))}
    </TooltipLine>,
  );
  lines.push(
    <TooltipLine key="corruption-rate" sx={{ ml: 2 }}>
      {parseTooltipLine(
        trigger === 'craft'
          ? t('Each craft adds <num>{count}</num> {name}.', {
              count: corruption.countPerCraft ?? 0,
              name: corruptionName,
            })
          : t('Each combat adds <num>{count}</num> {name}.', {
              count: corruption.countPerCombat,
              name: corruptionName,
            }),
      )}
    </TooltipLine>,
  );
  lines.push(
    <TooltipLine key="corruption-threshold" sx={{ ml: 2 }}>
      {parseTooltipLine(
        t(
          'Every <num>{threshold}</num> {name} applies <num>1</num> stack of <num>{debuff}</num>.',
          {
            threshold: corruption.threshold,
            name: corruptionName,
            debuff: debuffName,
          },
        ),
      )}
    </TooltipLine>,
  );
  lines.push(
    <TooltipLine key="corruption-current" sx={{ ml: 2 }}>
      {parseTooltipLine(
        t('Current: <num>{current}</num> / <num>{threshold}</num>', {
          current: currentCounter,
          threshold: corruption.threshold,
        }),
      )}
    </TooltipLine>,
  );
  addBuff(corruption.debuff);
};
