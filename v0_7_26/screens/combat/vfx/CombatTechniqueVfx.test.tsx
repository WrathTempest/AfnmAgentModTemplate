// @vitest-environment jsdom
import React, { useContext } from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CombatContext } from '../../../components/contexts/combat/combatContext';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import { SfxManagerContext } from '../../../components/audio/AudioManagerContext';
import { CombatTechniqueVfx } from './CombatTechniqueVfx';
import type { CombatVfxCue } from '../../../types/combatVfx';

afterEach(cleanup);

describe('combat cue playback lifecycle', () => {
  it('does not replay a released sound when combat speed changes', () => {
    const cancel = vi.fn();
    const playSfx = vi.fn();
    const playSfxSequence = vi.fn(() => cancel);
    const cue: CombatVfxCue = {
      attack: true,
      technique: {
        name: 'Test cast',
        icon: '',
        type: 'fist',
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      },
    };
    function Scene({ speed }: { speed: number }) {
      const combat = useContext(CombatContext);
      const vfx = useContext(VfxContext);
      return (
        <CombatContext.Provider value={{ ...combat, speedMult: speed }}>
          <VfxContext.Provider value={{ ...vfx, quality: 'off' }}>
            <SfxManagerContext.Provider value={{ playSfx, playSfxSequence }}>
              <CombatTechniqueVfx
                cue={cue}
                seed="same-cue"
                source={new DOMRect(0, 0, 90, 90)}
                target={new DOMRect(200, 0, 90, 90)}
              />
            </SfxManagerContext.Provider>
          </VfxContext.Provider>
        </CombatContext.Provider>
      );
    }
    const view = render(<Scene speed={1} />);
    view.rerender(<Scene speed={0.5} />);
    expect(playSfxSequence).toHaveBeenCalledOnce();
    expect(playSfxSequence.mock.calls[0]).toHaveLength(2);
    expect(cancel).not.toHaveBeenCalled();
    view.unmount();
    expect(cancel).toHaveBeenCalledWith(true);
  });
});
