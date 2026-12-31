// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import type { CombatContextProps } from '../../components/contexts/combat/combatContext';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import type { GameSettingsProps } from '../../types/mod';
import type { Buff } from '../../types/buff';
import { MemoAvatarComponent } from './AvatarComponent';

vi.mock('../../components/game/AvatarCanvas', () => ({
  AvatarCanvas: () => createElement('div', { id: 'avatarCanvas' }),
}));
vi.mock('./BuffForeground', () => ({ default: () => null }));
vi.mock('./BuffBackground', () => ({ default: () => null }));
vi.mock('../../components/audio/useAnimSfx', () => ({ useAnimSfx: () => {} }));
vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));
vi.mock('../../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

const makeImage = () => ({
  image: 'img',
  scale: 1,
  imageOffset: { x: 0, y: 0 },
});

const baseCombatContext: CombatContextProps = {
  speed: 'Normal',
  setSpeed: () => {},
  previousSpeed: 'Normal',
  speedMult: 1,
  openBuffPanelKeys: [],
  buffPanelPositions: {},
  toggleBuffPanel: () => {},
  closeBuffPanel: () => {},
  moveBuffPanel: () => {},
  bringBuffPanelToFront: () => {},
};

const makeGameSettings = (hideCombatAvatars: boolean): GameSettingsProps =>
  ({
    enableStancePreview: false,
    setEnableStancePreview: () => {},
    removeCombatNumbers: false,
    setRemoveCombatNumbers: () => {},
    fastRewardAnimations: false,
    setFastRewardAnimations: () => {},
    showCraftingRawNumbers: false,
    setShowCraftingRawNumbers: () => {},
    skipSeenDialogue: false,
    setSkipSeenDialogue: () => {},
    skipDialogueMode: 'flash',
    setSkipDialogueMode: () => {},
    skipAllDialogue: false,
    setSkipAllDialogue: () => {},
    hideEmptySlotWarnings: false,
    setHideEmptySlotWarnings: () => {},
    pauseAutoBattleOnLowHealth: false,
    setPauseAutoBattleOnLowHealth: () => {},
    sexuality: 'straight',
    setSexuality: () => {},
    eventHistoryLimit: 20,
    setEventHistoryLimit: () => {},
    tooltipLockTimeMs: 1500,
    setTooltipLockTimeMs: () => {},
    combatZoom: 1,
    setCombatZoom: () => {},
    vfxScale: 1,
    setVfxScale: () => {},
    rightClickTravelEnabled: false,
    setRightClickTravelEnabled: () => {},
    hideBugReportButton: false,
    setHideBugReportButton: () => {},
    hideCombatAvatars,
    setHideCombatAvatars: () => {},
    confirmUnlockDelayMs: 500,
    setConfirmUnlockDelayMs: () => {},
  }) as unknown as GameSettingsProps;

const renderAvatar = (
  hideCombatAvatars: boolean,
  isAdditional = false,
  overlayBuffs: Buff[] = [],
) => {
  const spriteRef = { current: undefined } as React.MutableRefObject<HTMLElement | undefined>;
  const vfxContextValue = {
    quality: 'high' as const,
    setQuality: () => {},
    accessibilityMode: false,
    setAccessibilityMode: () => {},
  };
  return render(
    <CombatContext.Provider value={baseCombatContext}>
      <VfxContext.Provider value={vfxContextValue}>
        <GameSettings.Provider value={makeGameSettings(hideCombatAvatars)}>
          <MemoAvatarComponent
            idleImage={makeImage()}
            supportImage={makeImage()}
            defensiveImage={makeImage()}
            utilityImage={makeImage()}
            aggressiveImage={makeImage()}
            offensiveImage={makeImage()}
            hitImage={makeImage()}
            dead={false}
            spawnRoar={undefined}
            spriteRef={spriteRef}
            left
            overlayBuffs={overlayBuffs}
            foregroundBuffs={[]}
            backgroundBuffs={[]}
            avatarEffectBuffs={[]}
            dropletCount={0}
            source={undefined}
            target={undefined}
            backgroundImage=""
            isAdditional={isAdditional}
          />
        </GameSettings.Provider>
      </VfxContext.Provider>
    </CombatContext.Provider>,
  );
};

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('hide combat avatars setting (issue #9721)', () => {
  it('renders the avatar box when hideCombatAvatars is off', () => {
    const { container } = renderAvatar(false);
    expect(container.querySelector('#avatar')).not.toBeNull();
  });

  it('keeps the root combatant visible when hideCombatAvatars is on', () => {
    // Root combatants (the player and primary opponent) are not flagged
    // isAdditional and must keep rendering even with the toggle on, so the
    // player always sees both sides of the fight.
    const { container } = renderAvatar(true, false);
    expect(container.querySelector('#avatar')).not.toBeNull();
  });

  it('hides additional characters when hideCombatAvatars is on', () => {
    // Party members, buff companions and buff guardians are the targets of
    // the toggle (reviewer feedback on #9721: additional characters only).
    const { container } = renderAvatar(true, true);
    expect(container.querySelector('#avatar')).toBeNull();
  });
});

describe('combat overlay buffs', () => {
  it('renders an overlay without a scrolling animation', () => {
    const buff: Buff = {
      name: 'static-overlay',
      icon: 'overlay.png',
      canStack: false,
      stats: undefined,
      stacks: 1,
      combatImage: { position: 'overlay', image: 'overlay.png' },
    };
    const { container } = renderAvatar(false, false, [buff]);
    expect(container.querySelector('#overlay')).not.toBeNull();
  });
});
