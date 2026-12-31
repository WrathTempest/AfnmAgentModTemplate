import { addMetric } from './playerMetrics';

export function recordItemUse(item: { name: string; kind: string }, count = 1) {
  addMetric(`itemsUsed/${item.name}`, count);
  if (item.kind === 'pill') addMetric('pillsConsumed', count);
  if (item.kind === 'transport_seal') addMetric('transportSealsUsed', count);
  if (item.kind === 'formation') addMetric('formationItemsUsed', count);
}

export function recordHerbHarvest(items: { name: string; stacks: number }[]) {
  for (const item of items) addMetric(`herbsHarvested/${item.name}`, item.stacks);
}
