import { describe, expect, it } from 'vitest';
import { getPlayerEscapeAction } from './playerEscapeNavigation';

describe('player Escape navigation', () => {
  it('returns from a location hub to the world map', () => {
    expect(getPlayerEscapeAction({ currentScreen: 'location' })).toBe('map');
  });
  it('keeps authored location exits on their confirmation flow', () => {
    expect(getPlayerEscapeAction({ currentScreen: 'location', hasLeaveAction: true })).toBe(
      'settings',
    );
  });
  it('preserves Escape blocking during an existing guided tutorial', () => {
    expect(getPlayerEscapeAction({ currentScreen: 'location', hasTutorial: true })).toBe('none');
  });
  it('opens settings on the world map', () => {
    expect(getPlayerEscapeAction({ currentScreen: 'map' })).toBe('settings');
  });
});
