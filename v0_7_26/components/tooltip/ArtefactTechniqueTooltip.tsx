import React, { ReactNode } from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { Buff } from '../../types/buff';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { BuffTooltip } from './BuffTooltip';
import { TooltipLine } from './TooltipLine';
import {
  describeTechniqueEffects,
  evaluateTechniqueEffectValues,
  evaluateTechniqueEffectPolarities,
} from './describeTechniqueEffects';
import type { Translatable } from '../../types/translatable';
import {
  t,
  isTranslatable,
  getRawTemplate,
  insertNumericPlaceholders,
} from '../../util/translation';
import { artefactPowerMult } from '../../util/getExpectedPlayerPower';
import {
  parseTooltipLine,
  extractNumericPlaceholders,
  finalizeTooltip,
  findReferencedBuffOnTechnique,
  applyTechniqueDiff,
} from './tooltipUtils';
import type { ArtefactTechniqueTooltipProps } from '../../types/components';

export const ArtefactTechniqueTooltip: React.FC<ArtefactTechniqueTooltipProps> = ({
  artefact,
  technique,
  otherArtefact,
  otherTechnique,
  entity,
  alreadyCreated = new Set(),
  nonStandalone,
  skipBuffs,
}) => {
  // getVariablesFromEntity returns a frozen cached reference; spread before
  // mutating artefactpower/power/converted/hp below.
  const variables = getVariablesFromEntity(entity, undefined).asRecord();
  variables.artefactpower *= artefactPowerMult[artefact.realm];
  variables.power = variables.artefactpower;
  variables.converted = 1;
  variables.hp = variables.maxhp;

  const aux: ReactNode[] = [];

  const addBuff = (buff: Buff, onTarget: boolean) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      // When paired with another technique via the reforge preview, look up
      // the matching buff on that technique so the auxiliary tooltip can
      // highlight any stack/condition differences, the same way the item
      // diff highlights the top-level "On combat start" rows.
      const otherBuff = otherTechnique
        ? findReferencedBuffOnTechnique(otherTechnique, buff.name)
        : undefined;
      aux.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={{
            ...buff,
            applicationEntity: onTarget ? entity : undefined,
          }}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux={true}
          otherBuff={otherBuff}
        />,
      );
    }
  };

  const effects: ReactNode[] = [];

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (technique.tooltip && isTranslatable(technique.tooltip)) {
    tooltipVariables = technique.tooltip.variables;
  }

  // Get the substituted tooltip (not yet translated) and the raw numeric
  // values for every numeric placeholder it produced. The raw values are
  // needed to compute the inline diff against the other artefact's
  // technique below without re-parsing the locale-formatted display
  // string (which is what the previous implementation did, and which
  // made the diff ~1000x too small in any locale whose thousands
  // separator is not a comma, e.g. de-DE).
  const effectsTooltip = describeTechniqueEffects(
    technique.tooltip ? getRawTemplate(technique.tooltip) : undefined,
    technique.effects,
    [],
    entity,
    addBuff,
    variables,
    aux,
    alreadyCreated,
  );
  const currentValues = evaluateTechniqueEffectValues(technique.effects, variables, entity);
  // Effect kinds the player prefers smaller (consumeSelf, damageSelf, "need at
  // least N" thresholds). The diff pass flips green/red for these so a cost
  // reduction colours green (issue #8592) instead of red.
  const negativeIsGoodKeys = evaluateTechniqueEffectPolarities(technique.effects);
  // Apply proper translation pipeline: extract numbers → translate → reinsert → finalize
  const { template: numberTemplate, values: numberValues } =
    extractNumericPlaceholders(effectsTooltip);
  const translated = t(numberTemplate, tooltipVariables);
  const reinserted = insertNumericPlaceholders(translated, numberValues);

  let reinsertedWithDiffs = reinserted;
  if (otherArtefact && otherTechnique) {
    const otherVariables = getVariablesFromEntity(entity, undefined).asRecord();
    otherVariables.artefactpower *= artefactPowerMult[otherArtefact.realm];
    otherVariables.power = otherVariables.artefactpower;
    otherVariables.converted = 1;
    otherVariables.hp = otherVariables.maxhp;
    const otherValues = evaluateTechniqueEffectValues(
      otherTechnique.effects,
      otherVariables,
      entity,
    );
    // Delegate to the testable helper. It filters keys to those the template
    // actually references, pairs <num> tags by rendered value rather than by
    // position, and appends a green/red diff tag only when the value differs
    // (with the same locale-aware formatNumber used to render the original).
    // A custom tooltip exposes its raw form via getRawTemplate; an auto-generated
    // tooltip has no technique.tooltip, so we re-run describeTechniqueEffects in
    // rawTemplate mode (throwaway callbacks) to recover its {[i].amount} template.
    const rawTemplate = technique.tooltip
      ? getRawTemplate(technique.tooltip)
      : describeTechniqueEffects(
          undefined,
          technique.effects,
          [],
          entity,
          () => {},
          { ...variables },
          [],
          new Set<string>(),
          undefined,
          true,
        );
    reinsertedWithDiffs = applyTechniqueDiff(
      reinserted,
      currentValues,
      otherValues,
      rawTemplate,
      negativeIsGoodKeys,
    );
  }

  const finalized = finalizeTooltip(reinsertedWithDiffs);

  effects.push(<TooltipLine>{parseTooltipLine(finalized)}</TooltipLine>);

  if (nonStandalone) {
    return (
      <>
        {effects}
        {!skipBuffs && aux}
      </>
    );
  } else {
    return (
      <>
        <GameTooltipBox>{effects}</GameTooltipBox>
        {!skipBuffs && aux}
      </>
    );
  }
};

