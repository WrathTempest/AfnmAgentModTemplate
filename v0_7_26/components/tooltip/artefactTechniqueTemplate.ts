import { CombatEntity } from '../../types/entity';
import { ArtefactItem, ArtefactTechnique } from '../../types/item';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { artefactPowerMult } from '../../util/getExpectedPlayerPower';
import { getRawTemplate } from '../../util/translation';
import { describeTechniqueEffects } from './describeTechniqueEffects';
import { extractNumericPlaceholders } from './tooltipUtils';

// Builds the effects text for a technique with every number replaced by a {0}/{1} placeholder, used
// as a match key: the same technique at different power levels (e.g. base vs upgraded artefact)
// produces an identical template, so they pair up for an inline number diff.
export const getTechniqueEffectTemplate = (
  artefact: ArtefactItem,
  technique: ArtefactTechnique,
  entity: CombatEntity,
): string => {
  const variables = getVariablesFromEntity(entity, undefined).asRecord();
  variables.artefactpower *= artefactPowerMult[artefact.realm];
  variables.power = variables.artefactpower;
  variables.converted = 1;
  variables.hp = variables.maxhp;

  const tooltip = describeTechniqueEffects(
    technique.tooltip ? getRawTemplate(technique.tooltip) : undefined,
    technique.effects,
    [],
    entity,
    () => {},
    variables,
    [],
    new Set<string>(),
  );
  return extractNumericPlaceholders(tooltip).template;
};
