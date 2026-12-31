import type { BattleSimulation } from './simulation';
import { BATTLE_STEP, clamp } from './rules';

const HIT_MIN_SPEED = 0.15;
const HIT_RECOVERY = 0.16;
const END_START_SPEED = 0.45;
const END_SLOWDOWN = 1.1;
const smoothstep = (progress: number) => progress * progress * (3 - 2 * progress);

/** Wall-clock pacing stays outside the deterministic, saveable simulation. */
export class BattlePlayback {
  time: number;
  finished: boolean;
  private hitAge = HIT_RECOVERY;
  private endAge: number | undefined;
  private endScale = 1;
  private endSpeed = 1;

  constructor(readonly simulation: BattleSimulation) {
    this.time = simulation.time + simulation.state.remainder;
    this.finished = !!simulation.state.result;
  }

  get timeScale(): number {
    if (this.finished) return 0;
    if (this.endAge !== undefined)
      return this.endScale * (1 - smoothstep(clamp(this.endAge / END_SLOWDOWN, 0, 1)));
    return (
      HIT_MIN_SPEED + (1 - HIT_MIN_SPEED) * smoothstep(clamp(this.hitAge / HIT_RECOVERY, 0, 1))
    );
  }

  advance(seconds: number, speed: number, onStep?: () => void): void {
    if (!Number.isFinite(seconds) || seconds < 0 || !Number.isFinite(speed) || speed <= 0)
      throw new Error('Invalid battle playback duration or speed');
    let remaining = seconds;
    while (remaining > 1e-9 && !this.finished) {
      // Inspect every simulation tick, even at 8x speed or after a long frame.
      // Effect durations use real seconds so fast playback still shows the impact.
      const elapsed = Math.min(remaining, 1 / 240, BATTLE_STEP / speed);
      const scale = this.timeScale;
      const duration = elapsed * speed * scale;
      remaining -= elapsed;
      if (this.endAge !== undefined) {
        // Preserve the final impact's pacing even if the playback speed is changed.
        this.time += elapsed * this.endSpeed * scale;
        this.endAge = Math.min(END_SLOWDOWN, this.endAge + elapsed);
        this.finished = this.endAge >= END_SLOWDOWN;
        continue;
      }
      const sequence = this.simulation.state.sequence;
      const tick = this.simulation.state.tick;
      this.simulation.advance(duration);
      this.time = this.simulation.time + this.simulation.state.remainder;
      // Present every tick so accelerated playback cannot skip a short cast or contact.
      if (this.simulation.state.tick !== tick) onStep?.();
      this.hitAge += elapsed;
      if (this.simulation.state.result) {
        // Keep the impact moving as it slows, reaching rest only when the ending completes.
        this.endAge = 0;
        this.endScale = Math.min(scale, END_START_SPEED / speed);
        this.endSpeed = speed;
      } else if (
        this.simulation.state.tick !== tick &&
        this.simulation.state.visuals.some(
          (event) => event.id > sequence && event.kind === 'defeat',
        )
      ) {
        // Simultaneous deaths share one slowdown instead of stacking delays.
        this.hitAge = 0;
      }
    }
  }
}
