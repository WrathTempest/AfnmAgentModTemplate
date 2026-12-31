import { z } from 'zod';
import {
  gameQuerySchema,
  pageGameData,
  MAX_GAME_REPLY_CHARS,
  type GameFlowAction,
  type GameFlowQuery,
  type GameMcpReply,
} from '../../shared/gameMcp';
import { beginGameAction, gameActionGeneration, gameActionPriority } from './gameActions';
import type { FlowExecution, FlowPlan, GameFlow } from '../types/inventoryHelpers';

export function defineGameFlow<T>(
  schema: z.ZodType<T>,
  flow: Omit<GameFlow, 'inputSchema' | 'plan'> & { plan: (input: T) => FlowPlan },
): GameFlow {
  return {
    ...flow,
    inputSchema: z.toJSONSchema(schema, { io: 'input' }),
    plan: (input) => flow.plan(schema.parse(input)),
  };
}

const flows = new Map<string, () => GameFlow | undefined>();
const offered = new Map<string, string>();
let nextId = 0;

export function registerGameFlow(read: () => GameFlow | undefined): () => void {
  const id = `flow-${++nextId}`;
  flows.set(id, read);
  return () => {
    flows.delete(id);
    offered.delete(id);
  };
}

function revision(flow: GameFlow) {
  const text = JSON.stringify([flow.name, flow.state, flow.options, flow.inputSchema]);
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return `${gameActionGeneration()}-${(hash >>> 0).toString(16)}-${text.length}`;
}

function availableFlows() {
  const current = [...flows].flatMap(([id, read]) => {
    const flow = read();
    return flow ? [{ id, ...flow }] : [];
  });
  const priority = Math.max(
    gameActionPriority(),
    ...current.map((flow) => Math.floor(flow.priority)),
  );
  return current.filter((flow) => Math.floor(flow.priority) === priority);
}

export function listGameFlows(query: GameFlowQuery): GameMcpReply {
  const current = availableFlows();
  const terms = query.query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matches = (entry: unknown) =>
    terms.every((term) => JSON.stringify(entry).toLocaleLowerCase().includes(term));
  if (query.id) {
    const flow = current.find((entry) => entry.id === query.id);
    if (!flow) return { text: 'Flow unavailable. List flows again.', isError: true };
    const version = revision(flow);
    offered.set(flow.id, version);
    const flowState = (query.compact && flow.compactState) || flow.state;
    if (query.target !== 'options' || query.optionId !== undefined) {
      const option =
        query.optionId === undefined
          ? undefined
          : flow.options.find((entry) => entry.id === query.optionId);
      if (query.optionId !== undefined && !option)
        return { text: 'Option unavailable. Inspect the flow again.', isError: true };
      const value =
        query.target === 'state'
          ? flowState
          : query.target === 'schema'
            ? flow.inputSchema
            : { ...option, ...flow.optionDetails?.(option ?? {}) };
      const page = pageGameData(
        value,
        gameQuerySchema.parse({ path: query.path, offset: query.offset, limit: query.limit }),
        MAX_GAME_REPLY_CHARS - 500,
      );
      if (page.isError) return page;
      return {
        text: JSON.stringify({
          id: flow.id,
          revision: version,
          target: query.target,
          optionId: query.optionId,
          page: JSON.parse(page.text),
        }),
      };
    }
    if (query.path.length)
      return {
        text: 'Use target=state/schema or optionId before expanding a path.',
        isError: true,
      };
    const options = flow.options.filter(matches);
    const statePage = pageGameData(
      flowState,
      gameQuerySchema.parse({ limit: 25 }),
      MAX_GAME_REPLY_CHARS / 4,
    );
    if (statePage.isError) return statePage;
    const { data: state, nextOffset: stateNextOffset } = z
      .object({ data: z.unknown(), nextOffset: z.number().nullable() })
      .parse(JSON.parse(statePage.text));
    for (let limit = query.limit; limit >= 1; limit = Math.floor(limit / 2)) {
      const expanded =
        query.detail && flow.optionDetails
          ? options.map((option, index) =>
              index >= query.offset && index < query.offset + limit
                ? { ...option, ...flow.optionDetails?.(option) }
                : option,
            )
          : options;
      const page = pageGameData(expanded, gameQuerySchema.parse({ offset: query.offset, limit }));
      if (page.isError) return page;
      const text = JSON.stringify({
        id: flow.id,
        name: flow.name,
        revision: version,
        state,
        ...(stateNextOffset !== null ? { stateNextOffset } : {}),
        ...(query.detail ? { description: flow.description, inputSchema: flow.inputSchema } : {}),
        options: JSON.parse(page.text),
      });
      if (text.length <= MAX_GAME_REPLY_CHARS) return { text };
    }
    return {
      text: 'Flow context exceeds the reply budget. Inspect target=state, target=schema, or an optionId separately.',
      isError: true,
    };
  }
  return pageGameData(
    current
      .filter((flow) => matches([flow.name, flow.description]))
      .map((flow) => ({
        id: flow.id,
        name: flow.name,
        description: flow.description,
        optionCount: flow.options.length,
      })),
    gameQuerySchema.parse({ offset: query.offset, limit: query.limit }),
  );
}

export function runGameFlow(request: GameFlowAction): GameMcpReply {
  const flow = availableFlows().find((entry) => entry.id === request.id);
  if (!flow || offered.get(request.id) !== request.revision || revision(flow) !== request.revision)
    return { text: 'Flow changed or unavailable. Inspect it again before acting.', isError: true };
  try {
    const plan = flow.plan(request.input);
    let execution: FlowExecution | void = undefined;
    let newRevision: string | null | undefined;
    if (!request.dryRun) {
      if (!beginGameAction()) throw new Error('Wait for the previous action to finish.');
      offered.clear();
      if (plan.reportsResult) execution = plan.commit();
      else plan.commit();
      if (execution) {
        const next = execution.canContinue
          ? availableFlows().find((entry) => entry.id === request.id)
          : undefined;
        newRevision = next ? revision(next) : null;
        if (newRevision) offered.set(request.id, newRevision);
      }
    }
    const result = { dryRun: request.dryRun, newRevision, ...plan.summary, ...execution?.result };
    const text = JSON.stringify(result);
    return text.length <= MAX_GAME_REPLY_CHARS
      ? { text }
      : pageGameData(result, gameQuerySchema.parse({ limit: 25 }));
  } catch (error) {
    return {
      text: JSON.stringify({
        error: error instanceof Error ? error.message.slice(0, 2000) : 'Invalid operation.',
      }),
      isError: true,
    };
  }
}
