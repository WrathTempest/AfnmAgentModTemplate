import { useId } from 'react';
import type { TechniqueElement } from '../../types/element';
import { CombatTechniqueVfx } from './vfx/CombatTechniqueVfx';
import { combatVfx } from '../../data/vfx/vfx';
import { nativeVfx } from '../../data/vfx/techniques/native';

interface AnimatedAttackComponentProps {
  source: DOMRect | undefined;
  target: DOMRect | undefined;
  color: string;
  oneway: boolean;
  element?: TechniqueElement;
  seed?: string;
  audioGain?: number;
  projectileDensity?: number;
}

/** Buffs, artefacts and legacy attack emitters still enter through this adapter. */
export default function AnimatedAttackComponent(props: AnimatedAttackComponentProps) {
  const id = useId();
  if (!props.source || !props.target) return null;
  return (
    <CombatTechniqueVfx
      source={props.source}
      target={props.target}
      seed={props.seed ?? id}
      audioGain={props.audioGain}
      projectileDensity={props.projectileDensity}
      cue={{
        attack: true,
        technique: {
          name: props.seed ?? id,
          type: props.element ?? 'none',
          vfx: [combatVfx[props.element ?? 'native'] ?? nativeVfx],
          icon: '',
          effects: [{ kind: 'damage', amount: { value: 0.65, stat: 'power' } }],
        },
      }}
    />
  );
}
