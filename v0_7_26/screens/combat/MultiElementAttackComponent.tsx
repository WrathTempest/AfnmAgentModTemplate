import React from 'react';
import { useAnimationQueue } from './useAnimationQueue';
import AnimatedAttackComponent from './AnimatedAttackComponent';
import { elementToColourRaw } from '../../types/element';
import { useQueuedTechniqueVfx } from './vfx/useQueuedTechniqueVfx';

interface MultiElementAttackComponentProps {
  keyBase: string[];
  // Either a concrete rect (e.g. the main avatar's cached RAF bounds) or a lazy
  // getter. Buff/artefact visuals pass a getter that reads getBoundingClientRect
  // (a forced layout reflow); resolving it lazily keeps that read off the ~99% of
  // renders where this visual is not currently firing an attack.
  source: DOMRect | (() => DOMRect | undefined);
  target: DOMRect | (() => DOMRect | undefined);
  delay?: number;
  emitterId?: string;
  audioGain?: number;
  projectileDensity?: number;
}

export const MultiElementAttackComponent: React.FC<MultiElementAttackComponentProps> = ({
  keyBase,
  source,
  target,
  delay,
  emitterId,
  audioGain,
  projectileDensity,
}) => {
  useQueuedTechniqueVfx({
    keyBase,
    source,
    target,
    delay,
    emitterId,
    audioGain,
    projectileDensity,
  });
  const attack = useAnimationQueue([...keyBase, 'attack'], delay);
  const blossomAttack = useAnimationQueue([...keyBase, 'attack', 'blossom'], delay);
  const bloodAttack = useAnimationQueue([...keyBase, 'attack', 'blood'], delay);
  const cloudAttack = useAnimationQueue([...keyBase, 'attack', 'cloud'], delay);
  const celestialAttack = useAnimationQueue([...keyBase, 'attack', 'celestial'], delay);
  const fistAttack = useAnimationQueue([...keyBase, 'attack', 'fist'], delay);
  const weaponAttack = useAnimationQueue([...keyBase, 'attack', 'weapon'], delay);
  const noneAttack = useAnimationQueue([...keyBase, 'attack', 'none'], delay);

  // Only read the source rect when at least one element actually has a queued
  // attack. When nothing is firing we skip the getBoundingClientRect entirely.
  const hasAttack =
    attack.length > 0 ||
    blossomAttack.length > 0 ||
    bloodAttack.length > 0 ||
    cloudAttack.length > 0 ||
    celestialAttack.length > 0 ||
    fistAttack.length > 0 ||
    weaponAttack.length > 0 ||
    noneAttack.length > 0;

  const resolvedSource = hasAttack ? (typeof source === 'function' ? source() : source) : undefined;
  const resolvedTarget = hasAttack ? (typeof target === 'function' ? target() : target) : undefined;
  const attackSeed = (id: string) => (emitterId === undefined ? id : `${id}:${emitterId}`);

  if (!resolvedSource || !resolvedTarget) {
    return null;
  }

  return (
    <>
      {attack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={'white'}
          oneway={false}
          projectileDensity={projectileDensity}
          element="none"
        />
      ))}
      {noneAttack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={'white'}
          oneway={false}
          projectileDensity={projectileDensity}
          element="none"
        />
      ))}
      {blossomAttack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={elementToColourRaw.blossom}
          oneway={false}
          projectileDensity={projectileDensity}
          element="blossom"
        />
      ))}
      {bloodAttack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={elementToColourRaw.blood}
          oneway={false}
          projectileDensity={projectileDensity}
          element="blood"
        />
      ))}
      {cloudAttack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={elementToColourRaw.cloud}
          oneway={false}
          projectileDensity={projectileDensity}
          element="cloud"
        />
      ))}
      {celestialAttack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={elementToColourRaw.celestial}
          oneway={false}
          projectileDensity={projectileDensity}
          element="celestial"
        />
      ))}
      {fistAttack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={elementToColourRaw.fist}
          oneway={false}
          projectileDensity={projectileDensity}
          element="fist"
        />
      ))}
      {weaponAttack.map((anim) => (
        <AnimatedAttackComponent
          key={anim.id}
          seed={attackSeed(anim.id)}
          audioGain={audioGain}
          source={resolvedSource}
          target={resolvedTarget}
          color={elementToColourRaw.weapon}
          oneway={false}
          projectileDensity={projectileDensity}
          element="weapon"
        />
      ))}
    </>
  );
};
