import type { WorldSceneParticipant, WorldScene } from '../../../../../types/worldScene';
import * as callings from './callings';
import { forgedSeed } from './equipment';
import * as signs from './signs';

interface Story {
  resident: WorldSceneParticipant;
  resume(...activities: WorldScene['id'][]): void;
}

export interface Outcome {
  aim: string;
  apply(story: Story): void;
}

function train({ resident, resume }: Story) {
  if (resident.tags.has('courier')) resume('send-letter', 'route-compass');
  else resume('art-returning-sword', 'trial');
}

function equip(context: Story, forge: boolean) {
  const { resident } = context;
  if (forge || !resident.tags.has('blade')) resident.state.bladeSeed = forgedSeed(resident);
  resident.tags.add('blade');
  resident.tags.delete('broken');
  resident.item = 'sword';
  train(context);
}

export const blade: Outcome = {
  aim: 'Recover a spirit blade',
  apply: (context) => equip(context, true),
};
export const repair: Outcome = {
  aim: 'Restore a sword’s edge',
  apply: (context) => equip(context, false),
};
export const ward: Outcome = {
  aim: 'Raise a protective ward',
  apply: ({ resident, resume }) => {
    resident.tags.add('ward');
    if (resident.item === 'seal' || resident.item === 'knot') resident.item = undefined;
    if (resident.tags.has('courier')) resume('route-compass', 'send-letter');
    else if (resident.calling.id === callings.warden.id) resume('temper-bow', 'hunt');
    else resume('read-stars', 'breakthrough');
  },
};
export const curse: Outcome = {
  aim: 'Trace the source of the disturbance',
  apply: ({ resident, resume }) => {
    resident.tags.add('cursed');
    resume('dispel-curse', 'raise-ward');
  },
};
export const purify: Outcome = {
  aim: 'Cleanse the meridians',
  apply: ({ resident, resume }) => {
    resident.tags.delete('cursed');
    resume('raise-ward');
  },
};

function give(item: string, plan: Outcome['apply']): Outcome['apply'] {
  return (story) => {
    story.resident.item = item;
    plan(story);
  };
}

function treat({ resident, resume }: Story) {
  if (resident.tags.has('courier') || !resident.tags.has('kind')) {
    resident.tags.add('medicine');
    if (resident.tags.has('courier')) resume('route-compass', 'send-letter');
    else resume('meditate', 'breakthrough');
  } else resume('patient');
}

export const medicine: Outcome = { aim: 'Prepare a healing draught', apply: give('remedy', treat) };
export const pill: Outcome = { aim: 'Obtain a cultivation pill', apply: give('pill', treat) };
export const breakthrough: Outcome = {
  aim: 'Break through in cultivation',
  apply: (context) => {
    const { resident, resume } = context;
    resident.tags.add('advanced');
    if (resident.item === 'pearl' || resident.item === 'book') resident.item = undefined;
    if (resident.calling.id === callings.sword.id) train(context);
    else if (resident.tags.has('explore')) resume('read-stars', 'art-pearl-levitation');
    else resume('read-stars', 'route-compass');
  },
};
export const ruby: Outcome = {
  aim: 'Extract a ruby for the forge',
  apply: give('ruby', ({ resident, resume }) => {
    if (resident.tags.has('courier')) resume('forge-sword', 'route-compass');
    else resume('forge-sword', resident.calling.id === callings.smith.id ? 'gift' : 'trial');
  }),
};
export const jade: Outcome = {
  aim: 'Recover a piece of spirit jade',
  apply: give('jade', ({ resident, resume }) => {
    if (!resident.tags.has('explore')) resume('raise-ward');
    else if (resident.calling.id === callings.outlaw.id || resident.tags.has('patient'))
      resume('hide-cache');
    else resume('engrave-jade-seal', 'raise-ward');
  }),
};
export const pearl: Outcome = {
  aim: 'Obtain a spirit pearl',
  apply: give('pearl', ({ resident, resume }) => {
    if (resident.tags.has('explore'))
      resume('cleanse-pearl', 'art-pearl-levitation', 'breakthrough');
    else resume('read-stars', 'breakthrough');
  }),
};
export const manual: Outcome = {
  aim: 'Recover a cultivation manual',
  apply: give('book', ({ resident, resume }) => {
    if (resident.tags.has('courier')) resume('restore-manual', 'send-letter');
    else if (resident.calling.id === callings.sword.id)
      resume('restore-manual', 'art-returning-sword', 'trial');
    else resume('restore-manual', 'breakthrough');
  }),
};
export const tally: Outcome = {
  aim: 'Mark the trail with a tally',
  apply: give('tally', ({ resident, resume }) =>
    resume('read-stars', resident.tags.has('courier') ? 'send-letter' : 'route-compass'),
  ),
};
export const arrow: Outcome = {
  aim: 'Make a spirit arrow',
  apply: give('arrow', ({ resident, resume }) => {
    if (resident.tags.has('courier')) resume('route-compass');
    else resume('art-sky-shot', 'hunt');
  }),
};

function brew({ resident, resume }: Story) {
  if (resident.tags.has('courier')) resume('refine-elixir', 'take-remedy');
  else
    resume(
      resident.tags.has('explore') && resident.item === 'herb' ? 'brew-pill' : 'refine-elixir',
      'patient',
    );
}
export const dew: Outcome = { aim: 'Gather dew for an elixir', apply: give('dew', brew) };
export const herb: Outcome = { aim: 'Find a medicinal herb', apply: give('herb', brew) };
export const egg: Outcome = {
  aim: 'Save a spirit beast egg',
  apply: give('egg', ({ resume }) =>
    resume('warm-egg', 'first-feeding', 'tame-beast', 'teach-flight', 'beast-tracking'),
  ),
};

function vow({ resident, resume }: Story) {
  if (signs.grief(resident)) resume('honour-fallen', 'lantern-vow');
  else if (signs.friend(resident)) resume('send-letter', 'lantern-vow');
  else if (resident.item === 'knot') resume('raise-ward');
  else resume('lantern-vow', 'read-stars');
}
export const knot: Outcome = { aim: 'Bind a knot with qi', apply: give('knot', vow) };
export const lantern: Outcome = { aim: 'Light a guiding lantern', apply: give('lantern', vow) };
export const seal: Outcome = {
  aim: 'Obtain a seal for a ward',
  apply: give('seal', ({ resume }) => resume('raise-ward')),
};
export const insight: Outcome = {
  aim: 'Learn a new cultivation technique',
  apply: ({ resident, resume }) => {
    if (resident.tags.has('explore')) resume('meditate', 'breakthrough');
    else resume('read-stars', 'breakthrough');
  },
};
export const hunt: Outcome = {
  aim: 'Track a spirit beast',
  apply: ({ resident, resume }) => {
    if (resident.tags.has('courier')) resume('survey-lens', 'raise-ward');
    else resume(resident.tags.has('pet') ? 'beast-tracking' : 'temper-bow', 'hunt');
  },
};
export const trial: Outcome = { aim: 'Prepare for the sword trials', apply: train };
