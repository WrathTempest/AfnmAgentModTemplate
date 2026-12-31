import {
  gameActionListSchema,
  type GameActionListQuery,
  type GameMcpReply,
} from '../../shared/gameMcp';

export interface GameAction {
  label: string;
  priority: number;
  run: () => void;
}

/** Only callbacks explicitly registered by game components can be invoked. */
const actions = new Map<string, () => GameAction | undefined>();
let nextId = 0;
let lastAction = 0;
let actionGeneration = 0;
const offered = new Map<string, string>();

export const gameActionGeneration = () => actionGeneration;

export function beginGameAction(): boolean {
  if (Date.now() - lastAction < 350) return false;
  lastAction = Date.now();
  actionGeneration++;
  offered.clear();
  return true;
}

export function registerGameAction(getAction: () => GameAction | undefined): () => void {
  const id = `action-${++nextId}`;
  actions.set(id, getAction);
  return () => {
    actions.delete(id);
    offered.delete(id);
  };
}

function availableActions() {
  const current = [...actions].flatMap(([id, getAction]) => {
    const action = getAction();
    return action ? [{ id, ...action }] : [];
  });
  const priority = Math.max(...current.map((action) => Math.floor(action.priority)));
  return current.filter((action) => Math.floor(action.priority) === priority);
}

export function gameActionPriority(): number {
  return Math.max(-1, ...availableActions().map((action) => Math.floor(action.priority)));
}

export function listGameActions(
  query: GameActionListQuery = gameActionListSchema.parse({}),
): GameMcpReply {
  const terms = query.query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const available = availableActions().filter(({ label }) =>
    terms.every((term) => label.toLocaleLowerCase().includes(term)),
  );
  const page = available.slice(query.offset, query.offset + query.limit);
  page.forEach(({ id, label }) => offered.set(id, label));
  return {
    text: JSON.stringify({
      total: available.length,
      offset: query.offset,
      nextOffset: query.offset + page.length < available.length ? query.offset + page.length : null,
      actions: page.map(({ id, label }) => ({ id, label: label.slice(0, 300) })),
    }),
  };
}

export function performGameAction(id: string): GameMcpReply {
  const action = availableActions().find((entry) => entry.id === id);
  if (!action || offered.get(id) !== action.label)
    return { text: 'Action unavailable. List actions again.', isError: true };
  if (!beginGameAction()) return { text: 'Wait for the previous action to finish.', isError: true };
  action.run();
  return {
    text: JSON.stringify({
      requested: true,
      next: 'Read game state and list actions again before continuing.',
    }),
  };
}
