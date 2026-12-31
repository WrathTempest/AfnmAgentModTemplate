import { z } from 'zod';
import { defineGameFlow } from './gameFlows';

/** Semantic selection for screens whose tabs are not gameplay buttons. */
export function choiceFlow(
  name: string,
  current: string | undefined,
  choices: {
    id: string;
    label: string;
    select: () => void;
  }[],
) {
  return defineGameFlow(z.object({ choice: z.string().min(1) }).strict(), {
    name,
    description:
      'Choose a screen section directly by ID, then inspect its available flows and actions.',
    priority: 0,
    state: { current },
    options: choices.map(({ id, label }) => ({ id, label })),
    plan: ({ choice }) => {
      const selected = choices.find((entry) => entry.id === choice);
      if (!selected) throw new Error('Choice unavailable.');
      return { summary: { choice }, commit: selected.select };
    },
  });
}
