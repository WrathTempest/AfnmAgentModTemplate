import { formationNodes, getNodeRole } from '../../../formations/formationNodes';

const buildNodeList = (
  complexity:
    | 'basicRouting'
    | 'basicEnhance'
    | 'advancedRouting'
    | 'advancedEnhance'
    | 'overpowered',
) =>
  Object.values(formationNodes)
    .filter((e) => getNodeRole(e) === 'node' && e.complexity === complexity)
    .map((e) => ({ nodeId: e.id, count: 15 }));

export const basicRoutingNodes = buildNodeList('basicRouting');
export const advancedRoutingNodes = buildNodeList('advancedRouting');
export const basicEnhanceNodes = buildNodeList('basicEnhance');
export const advancedEnhanceNodes = buildNodeList('advancedEnhance');
export const overpoweredNodes = buildNodeList('overpowered');
