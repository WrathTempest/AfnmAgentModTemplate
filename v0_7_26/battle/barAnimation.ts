import type { BattleUnit } from '../types/battle';
import { clamp } from './rules';

interface Tween {
  from: number;
  to: number;
  start: number;
}

interface BarAnimation {
  health: Tween;
  healthTrail: Tween;
  barrier: Tween;
  barrierTrail: Tween;
  qi: Tween;
}

// Match AnimatedBarFill's CSS ease-out and ease-in-out curves on the canvas.
function ease(progress: number, slow: boolean): number {
  let lower = 0;
  let upper = 1;
  for (let iteration = 0; iteration < 16; iteration++) {
    const t = (lower + upper) / 2;
    const x = 3 * (1 - t) ** 2 * t * (slow ? 0.42 : 0) + 3 * (1 - t) * t ** 2 * 0.58 + t ** 3;
    if (x < progress) lower = t;
    else upper = t;
  }
  const t = (lower + upper) / 2;
  return 3 * (1 - t) * t ** 2 + t ** 3;
}

function sample(tween: Tween, now: number, slow = false): number {
  const progress = clamp((now - tween.start) / (slow ? 1.5 : 0.3), 0, 1);
  if (progress === 0) return tween.from;
  if (progress === 1 || tween.from === tween.to) return tween.to;
  return tween.from + (tween.to - tween.from) * ease(progress, slow);
}

function retarget(tween: Tween, target: number, now: number, slow = false): void {
  if (tween.to === target) return;
  tween.from = sample(tween, now, slow);
  tween.to = target;
  tween.start = now;
}

const stationary = (value: number, now: number): Tween => ({ from: value, to: value, start: now });

export class BattleBarAnimator {
  private actors = new Map<number, BarAnimation>();

  clear(): void {
    this.actors.clear();
  }

  update(unit: BattleUnit, now: number, immediate: boolean) {
    const health = unit.maxhp > 0 ? clamp(unit.hp / unit.maxhp, 0, 1) : 0;
    const barrier = unit.maxbarrier > 0 ? Math.max(0, unit.barrier / unit.maxbarrier) : 0;
    const qi = unit.maxFinisherQi > 0 ? clamp(unit.finisherQi / unit.maxFinisherQi, 0, 1) : 0;
    let actor = this.actors.get(unit.id);
    if (!actor || immediate) {
      actor = {
        health: stationary(health, now),
        healthTrail: stationary(health, now),
        barrier: stationary(barrier, now),
        barrierTrail: stationary(barrier, now),
        qi: stationary(qi, now),
      };
      this.actors.set(unit.id, actor);
    } else {
      retarget(actor.health, health, now);
      retarget(actor.healthTrail, health, now, true);
      retarget(actor.barrier, barrier, now);
      retarget(actor.barrierTrail, barrier, now, true);
      retarget(actor.qi, qi, now);
    }
    return {
      health: sample(actor.health, now),
      healthTrail: sample(actor.healthTrail, now, true),
      barrier: sample(actor.barrier, now),
      barrierTrail: sample(actor.barrierTrail, now, true),
      qi: sample(actor.qi, now),
    };
  }
}
