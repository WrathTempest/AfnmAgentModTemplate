// @vitest-environment jsdom

import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import { ResearchQueue } from './ResearchQueue';
import type { CalendarState, ResearchQueueEntry } from '../../types/reduxState';

vi.mock('./ResearchQueueCard', () => ({
  ResearchQueueCard: () => null,
}));

const calendar: CalendarState = {
  year: 1079,
  month: 5,
  day: 26,
  events: [],
  resetFlags: [],
};

// 'testRecipe' is not in the recipe map so researchDaysForName falls back to BASE_RESEARCH_DAYS (30).
const queue: ResearchQueueEntry[] = [
  {
    material: 'testMaterial',
    remaining: ['testRecipe'],
    discovered: [],
    progress: 0,
  },
];

const renderQueue = (): string => {
  const container = document.createElement('div');
  document.body.appendChild(container);

  render(
    createElement(
      DndProvider,
      { backend: HTML5Backend },
      createElement(ResearchQueue, {
        queue,
        calendar,
        speed: 1,
        onReorder: () => {},
        onRemove: () => {},
        onDropMaterial: () => {},
        onCollect: () => {},
      }),
    ),
    { container },
  );

  return container.innerHTML;
};

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

describe('ResearchQueue year display (issue #10910)', () => {
  it('renders the full target year in the queue summary without compact abbreviation', () => {
    const html = renderQueue();
    expect(html).toContain('Year 1079');
    expect(html).not.toContain('1.08K');
    expect(html).not.toContain('1.08k');
  });
});