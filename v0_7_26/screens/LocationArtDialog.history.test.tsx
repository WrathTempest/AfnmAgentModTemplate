// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type {} from '../../world-map-editor/src/electron';
import { LocationArtDialog } from '../../world-map-editor/src/LocationArtDialog';
import type { LocationSceneCandidate } from '../../world-map-editor/shared/locationScene';
import type { ParsedMapLocation } from '../../world-map-editor/shared/mapGraph';

const location: ParsedMapLocation = {
  id: 'example',
  label: 'Example',
  description: '',
  children: [],
  icon: '',
  position: { x: 0, y: 0 },
  size: 'small',
  sourceFile: 'src/data/locations/example.ts',
  sourceExport: 'example',
  worldMapArt: [],
  worldMap: { generation: 'base' },
};
const candidates: LocationSceneCandidate[] = [
  {
    id: 'composited',
    kind: 'composited',
    createdAt: '2026-10-04T12:00:00Z',
    candidatePath: '/composited.png',
    imageDataUrl: 'data:image/png;base64,COMPOSITED',
  },
  {
    id: 'raw',
    kind: 'raw',
    createdAt: '2026-10-04T12:00:00Z',
    candidatePath: '/raw.png',
    imageDataUrl: 'data:image/png;base64,RAW',
  },
];
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('location candidate review', () => {
  it('keeps the edit image separate, opens generated candidates and retains rejected history', async () => {
    const next = candidates.map((entry) => ({ ...entry, id: `new-${entry.id}` }));
    const generate = vi.fn(async () => ({
      success: true,
      value: {
        candidatePath: next[0].candidatePath,
        imageDataUrl: next[0].imageDataUrl,
        candidates: next,
      },
    }));
    const publish = vi.fn(async () => ({ success: true, value: { image: '/accepted.png' } }));
    Object.defineProperty(window, 'worldMapEditor', {
      configurable: true,
      value: {
        loadLocationScene: vi.fn(async () => ({
          success: true,
          value: {
            promptBase: 'Fixed art style and references.',
            finishingPromptBase: 'Repaint Image 1 using Images 2 and 3.',
            referenceImageCount: 4,
            art: { image: '/original.png' },
            imageDataUrl: 'data:image/png;base64,ORIGINAL',
            buildings: [],
            candidates,
          },
        })),
        generateLocationScene: generate,
        suggestLocationScenePrompt: vi.fn(async () => ({ success: true, value: {
          prompt: 'Small riverside homes.',
          promptBase: 'Location-specific architecture and fixed demo style.',
          fullPrompt: 'Composed demo layout with small riverside homes.',
          finishingPrompt: 'Demo repaint retaining local rain and colours.',
        } })),
        publishLocationScene: publish,
      },
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const mapDoubleClick = vi.fn();
    const view = render(<div onDoubleClick={mapDoubleClick}><LocationArtDialog location={location} onClose={() => {}} /></div>);
    await screen.findByText(
      'Drag any building. Positions are saved directly to the location file when dropped.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    const history = screen.getByRole('region', { name: 'Candidate history' });
    expect(within(history).getAllByRole('button')).toHaveLength(2);
    fireEvent.change(screen.getByRole('textbox', { name: 'Artwork prompt' }), {
      target: { value: 'Repair the roof.' },
    });
    fireEvent.doubleClick(screen.getByRole('textbox', { name: 'Artwork prompt' }));
    expect(mapDoubleClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Edit full prompt' }));
    expect(screen.getByRole('textbox', { name: 'Full artwork prompt' }).getAttribute('aria-label')).toBe('Full artwork prompt');
    expect(screen.getByRole('textbox', { name: 'Full artwork prompt' })).toHaveProperty('value', expect.stringContaining('Fixed art style and references.'));
    fireEvent.change(screen.getByRole('textbox', { name: 'Full artwork prompt' }), { target: { value: 'Custom full prompt.' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Full painting prompt' }), { target: { value: 'Custom painting prompt.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate candidate' }));
    const review = await screen.findByRole('dialog', { name: 'Review location candidate' });
    expect(within(review).getByRole('img').getAttribute('src')).toBe(next[0].imageDataUrl);
    expect(review.querySelector('canvas')).toBeNull();
    expect(screen.getByRole('img', { name: 'Example' }).getAttribute('src')).toBe(
      'data:image/png;base64,ORIGINAL',
    );
    expect(within(history).getAllByRole('button')).toHaveLength(4);
    expect(generate).toHaveBeenCalledWith(
      expect.not.objectContaining({ editCandidatePath: expect.anything() }),
    );
    expect(generate).toHaveBeenCalledWith(expect.objectContaining({ fullPrompt: 'Custom full prompt.', finishingPrompt: 'Custom painting prompt.', edit: false }));
    fireEvent.click(within(review).getByRole('button', { name: 'Reject candidate' }));
    expect(screen.queryByRole('dialog', { name: 'Review location candidate' })).toBeNull();
    expect(within(history).getAllByRole('button')).toHaveLength(4);
    fireEvent.click(within(history).getAllByRole('button', { name: /Raw response/ })[0]);
    const rawReview = screen.getByRole('dialog', { name: 'Review location candidate' });
    expect(within(rawReview).getByRole('img').getAttribute('src')).toBe(next[1].imageDataUrl);
    expect(rawReview.querySelector('canvas')).toBeNull();
    fireEvent.click(within(rawReview).getByRole('button', { name: 'Accept candidate' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Review location candidate' })).toBeNull(),
    );
    expect(publish).toHaveBeenCalledWith(
      expect.objectContaining({ candidatePath: next[1].candidatePath }),
    );
    view.unmount();
    const reopened = render(<LocationArtDialog location={location} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(screen.getByRole('textbox', { name: 'Artwork prompt' })).toHaveProperty('value', 'Repair the roof.');
    expect(screen.getByRole('textbox', { name: 'Full artwork prompt' })).toHaveProperty('value', 'Custom full prompt.');
    await screen.findByRole('textbox', { name: 'Full painting prompt' });
    expect(screen.getByRole('textbox', { name: 'Full painting prompt' })).toHaveProperty('value', 'Custom painting prompt.');
    reopened.unmount();
    render(<LocationArtDialog location={{ ...location, sourceExport: 'anotherLocation' }} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(screen.getByRole('textbox', { name: 'Artwork prompt' })).toHaveProperty('value', '');
    await screen.findByText('Drag any building. Positions are saved directly to the location file when dropped.');
    fireEvent.click(screen.getByRole('button', { name: 'Generate prompt' }));
    await screen.findByText('Prompt ready. Review it, then generate the art.');
    expect(screen.getByRole('textbox', { name: 'Full artwork prompt' })).toHaveProperty('value', 'Composed demo layout with small riverside homes.');
    expect(screen.getByRole('textbox', { name: 'Full painting prompt' })).toHaveProperty('value', 'Demo repaint retaining local rain and colours.');
    fireEvent.click(screen.getByRole('button', { name: 'Generate candidate' }));
    await screen.findByRole('dialog', { name: 'Review location candidate' });
    expect(generate).toHaveBeenLastCalledWith(expect.objectContaining({
      fullPrompt: 'Composed demo layout with small riverside homes.',
      finishingPrompt: 'Demo repaint retaining local rain and colours.',
    }));
  });
});
