import React, { ReactNode } from 'react';
import { CraftingBuff } from '../../types/craftingBuff';
import { Box, Avatar, Typography, useTheme } from '@mui/material';
import { craftingStatistics } from '../../types/stat';
import { evaluateScaling } from '../../util/evaluateScaling';
import { TooltipLine } from './TooltipLine';
import { getAmountColor } from './colours';
import { insertNumericPlaceholders, t } from '../../util/translation';
import { describeScaling } from './describeScaling';
import { getCraftingVariables } from '../../util/craftingUtils';
import { GameTooltipBox } from './GameTooltipBox';
import {
  parseTooltipLine,
  statDiffSuffix,
  applyMainTooltipDiff,
  finalizeTooltip,
  extractNumericPlaceholders,
  substituteTemplatePlaceholders,
} from './tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { Star } from '@mui/icons-material';
import { getCraftingBuffTooltipString } from '../../util/getCraftingBuffTooltipString';
import {
  buildCraftingStatLine,
  buildCraftingStatDiffSuffix,
} from '../../util/getCraftingStatLineTooltip';
import { getCraftingBuffStatTooltipValues } from '../../util/getCraftingBuffStatTooltipValues';
import type { CraftingBuffTooltipProps } from '../../types/components';
import { renderUncommonCraftingStatTooltips } from './renderCraftingStats';

export const CraftingBuffTooltip: React.FC<CraftingBuffTooltipProps> = ({
  buff,
  entity,
  recipe,
  progressState,
  alreadyCreated = new Set(),
  isAux,
  kindLabel,
  otherBuff,
  contentOnly,
  previewDescription = false,
  hideAuxiliary = false,
}) => {
  const theme = useTheme();
  alreadyCreated.add(buff.name);

  const buffs: ReactNode[] = [];
  renderUncommonCraftingStatTooltips(buff.stats ?? {}, buffs, alreadyCreated);

  const addBuff = (buff: CraftingBuff) => {
    if (!alreadyCreated.has(buff.name)) {
      const comparisonEffect = otherBuff?.effects.find(
        (effect) => effect.kind === 'createBuff' && effect.buff.name === buff.name,
      );
      alreadyCreated.add(buff.name);
      buffs.push(
        <CraftingBuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          otherBuff={comparisonEffect?.kind === 'createBuff' ? comparisonEffect.buff : undefined}
          entity={entity}
          recipe={recipe}
          progressState={progressState}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const variables = {
    ...getCraftingVariables(entity, recipe, progressState),
    ...buff.additionalVariables,
  };

  const effects: ReactNode[] = [];

  if (buff.effectHint) {
    effects.push(<TooltipLine>{parseTooltipLine(t(buff.effectHint))}</TooltipLine>);
  }

  if (buff.statsTooltip) {
    const templateValues = getCraftingBuffStatTooltipValues(buff, variables);
    // Translate the raw template first so the translation key matches the
    // stored key (e.g. "Control: {control} per..."), then substitute the
    // actual values into the placeholders. Translating the expanded form
    // would fail to find a translation because the stored key retains
    // {control}/{intensity} placeholders.
    const translated = t(buff.statsTooltip);
    const final = substituteTemplatePlaceholders(translated, templateValues);
    effects.push(<TooltipLine>{parseTooltipLine(final)}</TooltipLine>);
  } else if (buff.stats) {
    for (const stat of craftingStatistics) {
      const exp = buff.stats[stat];
      if (!exp) {
        continue;
      }

      // Build full line using shared utility, extract numbers, translate, reinsert numbers
      const fullLine = buildCraftingStatLine(stat, exp, variables);
      if (!fullLine) continue;

      const { template, values } = extractNumericPlaceholders(fullLine);
      const translated = t(template);
      let final = insertNumericPlaceholders(translated, values);

      // When comparing against another item's buff (e.g. a harmony that upgrades
      // this stat), append an inline delta after the value so the player can see
      // how the upgrade changed it, e.g. "+40% (+20%)".
      const diffSuffix = buildCraftingStatDiffSuffix(
        stat,
        exp,
        otherBuff?.stats?.[stat],
        variables,
      );
      if (diffSuffix) {
        final = final.replace(/(<num>[^<]*<\/num>)/, `$1${diffSuffix}`);
      }

      effects.push(<TooltipLine key={stat}>{parseTooltipLine(final)}</TooltipLine>);
    }
  }

  if (buff.bonusHiddenPotential) {
    const exp = buff.bonusHiddenPotential;
    const value = evaluateScaling({ ...exp, eqn: undefined }, { ...entity.stats, stacks: 1 }, 1);

    const starIcon = (
      <Star
        sx={{
          scale: '80%',
          verticalAlign: '-16%',
          color: '#A6916D',
          stroke: '#69583D',
          strokeWidth: '1.5px',
          filter: 'none',
          animation: 'none',
        }}
      />
    );

    const valueDisplay = (
      <span style={{ color: getAmountColor(theme) }}>
        {formatNumber(Math.floor(value))}
        {starIcon}
      </span>
    );

    const scalingDisplay = parseTooltipLine(describeScaling(exp, variables));

    // Single translatable string with placeholders for proper localization
    const template = t('Add {value}{scaling} on a perfected craft.');
    const [beforeValue, afterValue = ''] = template.split('{value}');
    const [beforeScaling, afterScaling = ''] = afterValue.split('{scaling}');

    effects.push(
      <TooltipLine>
        {t('On crafting end:')}
        <br />
        <span style={{ marginLeft: 15 }}>
          {beforeValue}
          {valueDisplay}
          {beforeScaling}
          {scalingDisplay}
          {afterScaling}
        </span>
      </TooltipLine>,
    );
  }

  if (buff.bonusMaximumQuality) {
    const exp = buff.bonusMaximumQuality;
    const value = evaluateScaling({ ...exp, eqn: undefined }, { ...entity.stats, stacks: 1 }, 1);
    const flatValue = Math.floor(value);
    const stepDisplay = (
      <span style={{ color: getAmountColor(theme) }}>{formatNumber(flatValue)}</span>
    );
    const scalingDisplay = parseTooltipLine(describeScaling(exp, variables));
    // Each bonus step stretches the perfection / completion cap by one
    // additional 1.3x-scaled threshold, so a +1 buff turns the natural cap
    // into one threshold larger. The pluralization template handles "step" vs "steps" properly
    // for non-English locales instead of inlining an English-only 's'.
    const template = t('Raises a crafts maximum quality by {value}{scaling}.');
    const [beforeValue, afterValue = ''] = template.split('{value}');
    const [beforeScaling, afterScaling = ''] = afterValue.split('{scaling}');
    effects.push(
      <TooltipLine>
        {parseTooltipLine(beforeValue)}
        {stepDisplay}
        {parseTooltipLine(beforeScaling)}
        {scalingDisplay}
        {parseTooltipLine(afterScaling)}
      </TooltipLine>,
    );
  }

  if (buff.bonusQuality) {
    const exp = buff.bonusQuality;
    const value = evaluateScaling({ ...exp, eqn: undefined }, { ...entity.stats, stacks: 1 }, 1);

    const starIcon = (
      <Star
        sx={{
          scale: '80%',
          verticalAlign: '-16%',
          color: '#FFD700',
          stroke: '#B8860B',
          strokeWidth: '1.5px',
          filter: 'none',
          animation: 'none',
        }}
      />
    );

    const valueDisplay = (
      <span style={{ color: getAmountColor(theme) }}>
        {formatNumber(Math.floor(value))}
        {starIcon}
      </span>
    );

    const scalingDisplay = parseTooltipLine(describeScaling(exp, variables));

    // Only fires when the craft hits the maximum perfection tier; partial
    // perfects do not collect the bonus, so frame it as a conditional payout.
    const template = t('Add {value}{scaling} when the craft reaches its maximum perfection.');
    const [beforeValue, afterValue = ''] = template.split('{value}');
    const [beforeScaling, afterScaling = ''] = afterValue.split('{scaling}');

    effects.push(
      <TooltipLine>
        {t('On crafting end:')}
        <br />
        <span style={{ marginLeft: 15 }}>
          {beforeValue}
          {valueDisplay}
          {beforeScaling}
          {scalingDisplay}
          {afterScaling}
        </span>
      </TooltipLine>,
    );
  }

  const tooltipString = getCraftingBuffTooltipString(buff, {
    variables,
    addBuff,
  });

  if (tooltipString) {
    const comparison =
      contentOnly && otherBuff
        ? getCraftingBuffTooltipString(otherBuff, { variables, addBuff: () => {} })
        : undefined;
    effects.push(
      <TooltipLine>
        {parseTooltipLine(
          comparison
            ? applyMainTooltipDiff(
                finalizeTooltip(tooltipString, false),
                finalizeTooltip(comparison, false),
              )
            : tooltipString,
        )}
      </TooltipLine>,
    );
  }

  if (effects.length === 0) {
    effects.push(
      <TooltipLine>
        <i>{t('Has no effects')}</i>
      </TooltipLine>,
    );
  }

  if (contentOnly && previewDescription && buff.forgingTooltip) {
    const description = t(buff.forgingTooltip);
    const previousDescription = otherBuff?.forgingTooltip && t(otherBuff.forgingTooltip);
    return (
      <>
        <TooltipLine>
          {parseTooltipLine(
            previousDescription
              ? applyMainTooltipDiff(
                  finalizeTooltip(description, false),
                  finalizeTooltip(previousDescription, false),
                )
              : description,
          )}
        </TooltipLine>
      </>
    );
  }

  if (contentOnly) {
    return (
      <>
        {React.Children.toArray(effects)}
        {!hideAuxiliary && buffs}
        {buff.canStack && (
          <Typography>
            <b>{buff.stacks}</b> {t('[[{stacks} | 1 : stack | stacks]]', { stacks: buff.stacks })}
            {buff.maxStacks ? ` (${t('Max {max}', { max: buff.maxStacks })})` : ''}
            {otherBuff && parseTooltipLine(statDiffSuffix(buff.stacks, otherBuff.stacks))}
          </Typography>
        )}
      </>
    );
  }

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Avatar
              sx={{
                width: '48px',
                height: '48px',
                mr: 1,
                alignSelf: 'center',
                border: '1px outset gold',
                background: 'rgb(50,50,50)',
              }}
              src={buff.icon}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t(buff.displayName ?? buff.name)}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
          </Box>
          {effects}
          <Box
            sx={{
              display: 'flex',
            }}
          >
            {!buff.canStack && !buff.stacksAreMonths ? (
              <Typography>{t('Does not stack')}</Typography>
            ) : buff.stacksAreMonths ? (
              <Typography>
                <b>{buff.stacks}</b>{' '}
                {t('[[{stacks} | 1 : month | months]] remaining', { stacks: buff.stacks })}
              </Typography>
            ) : (
              <Typography>
                <b>{buff.stacks}</b>{' '}
                {t('[[{stacks} | 1 : stack | stacks]]', { stacks: buff.stacks })}
                {buff.maxStacks ? ` (${t('Max {max}', { max: buff.maxStacks })})` : ''}
              </Typography>
            )}
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 2,
              }}
            >
              {kindLabel ?? t('Buff')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
