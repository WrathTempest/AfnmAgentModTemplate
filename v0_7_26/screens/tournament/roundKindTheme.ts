import type { TournamentRoundKind } from '../../types/tournament';
import { tr } from '../../util/translation';
import type { TranslatableString } from '../../types/translatable';

/**
 * How each kind of round presents itself on the board.
 *
 * A card that changes discipline halfway through has to be readable at a glance from the
 * overview camera, so every round carries its kind twice: named under its title on the
 * nameplate, and in the colour of the stone it is drawn on. A fought round is the grey
 * arena stone the bracket has always used; a crafted round is warm firebrick, lit from
 * inside like a bench with a pot on it.
 *
 * Adding a kind means adding an entry here. The panel rules are generated from this record
 * (see BRACKET_CSS), so nothing else needs to learn the new colour.
 */
export interface RoundKindTheme {
  /**
   * Named under the round's title on its nameplate. Carries its own translation context:
   * "Combat" and "Crafting" are each translated half a dozen other ways in this game (a screen,
   * a stat category, an item kind), so the round kind needs its own reading.
   */
  label: TranslatableString;
  /** Base stone the round's panel is cut from. */
  stone: string;
  /** The light pooling in the middle of that stone. */
  wash: string;
  /** Colour of the motes drifting inside the panel. */
  spark: string;
  /** Inner shadow, which carries the warmth or coolness of the stone into the edges. */
  shadow: string;
}

export const ROUND_KIND_THEME: Record<TournamentRoundKind, RoundKindTheme> = {
  combat: {
    label: tr('Combat', {}, 'roundKind'),
    stone: '#8b8373',
    wash: 'rgba(178,171,155,.16)',
    spark: '#ffe9a8',
    shadow: 'rgba(40,34,23,.5)',
  },
  crafting: {
    label: tr('Crafting', {}, 'roundKind'),
    stone: '#7c5a3f',
    wash: 'rgba(255,176,92,.20)',
    spark: '#ffc069',
    shadow: 'rgba(48,24,8,.55)',
  },
};

/** The CSS rules that paint each kind's panel, generated so a new kind needs no new rule. */
export const roundKindCss = (): string =>
  (Object.keys(ROUND_KIND_THEME) as TournamentRoundKind[])
    .map((kind) => {
      const t = ROUND_KIND_THEME[kind];
      return `
.bkt-panel-fill.kind-${kind} {
  background:
    radial-gradient(ellipse 82% 68% at 50% 44%, ${t.wash}, transparent 72%),
    ${t.stone};
  box-shadow: inset 0 0 46px 12px ${t.shadow}, inset 0 0 100px 34px ${t.shadow};
}
.bkt-spark.kind-${kind} {
  background: radial-gradient(circle, #fff, ${t.spark} 45%, transparent 70%);
}`;
    })
    .join('\n');
