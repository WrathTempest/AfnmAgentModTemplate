import { describe, expect, test } from 'vitest';
import { expandTooltipTags, stripCombatLogTags } from './tooltipTagExpander';

// ── expandTooltipTags — basic tags ───────────────────────────────────────────

describe('expandTooltipTags — basic tags', () => {
  test('empty string returns empty string', () => {
    expect(expandTooltipTags('')).toBe('');
  });

  test('plain text with no tags is returned unchanged', () => {
    expect(expandTooltipTags('hello world')).toBe('hello world');
  });

  test('<num> expands to tooltip-num span', () => {
    const result = expandTooltipTags('<num>5</num>');
    expect(result).toBe('<span class="tooltip-num">5</span>');
  });

  test('<shard> expands to animated shard span', () => {
    const result = expandTooltipTags('<shard>crystal</shard>');
    expect(result).toContain('class="tooltip-shard"');
    expect(result).toContain('crystal');
    expect(result).toContain('</span>');
  });

  test('<name> expands to tooltip-name span', () => {
    const result = expandTooltipTags('<name>Iron Body</name>');
    expect(result).toBe('<span class="tooltip-name">Iron Body</span>');
  });

  test('<n> expands to tooltip-name span (alias)', () => {
    const result = expandTooltipTags('<n>Iron Body</n>');
    expect(result).toBe('<span class="tooltip-name">Iron Body</span>');
  });

  test('<loc> expands to lavender span', () => {
    const result = expandTooltipTags('<loc>Azure Peak</loc>');
    expect(result).toContain('color: #e5bbfa');
    expect(result).toContain('Azure Peak');
    expect(result).toContain('</span>');
  });

  test('<rlm> expands to gold span', () => {
    const result = expandTooltipTags('<rlm>Body Forging</rlm>');
    expect(result).toContain('color: #ffe8a1');
    expect(result).toContain('Body Forging');
  });

  test('<buf> expands to pink/magenta span', () => {
    const result = expandTooltipTags('<buf>Iron Skin</buf>');
    expect(result).toContain('color: #ffadfe');
    expect(result).toContain('Iron Skin');
  });

  test('<itm> expands to pink item span', () => {
    const result = expandTooltipTags('<itm>Moonstone</itm>');
    expect(result).toContain('color: #ff8cb8');
    expect(result).toContain('Moonstone');
  });

  test('<char> expands to green span', () => {
    const result = expandTooltipTags('<char>Elder Wei</char>');
    expect(result).toContain('color: #a8ffb1');
    expect(result).toContain('Elder Wei');
  });

  test('<elem> expands to teal span', () => {
    const result = expandTooltipTags('<elem>Fire</elem>');
    expect(result).toContain('color: #a8ffeb');
    expect(result).toContain('Fire');
  });
});

// ── expandTooltipTags — crafting/harmony log colors ─────────────────────────

describe('expandTooltipTags — crafting/harmony colors', () => {
  test('<gold> expands to gold color span', () => {
    const result = expandTooltipTags('<gold>+10</gold>');
    expect(result).toContain('color: #ffd700');
    expect(result).toContain('+10');
  });

  test('<red> expands to tomato color span', () => {
    const result = expandTooltipTags('<red>-5</red>');
    expect(result).toContain('color: #ff6347');
    expect(result).toContain('-5');
  });

  test('<info> expands to cyan span', () => {
    const result = expandTooltipTags('<info>note</info>');
    expect(result).toContain('color: #00bfff');
  });

  test('<success> expands to lime green span', () => {
    const result = expandTooltipTags('<success>crafted</success>');
    expect(result).toContain('color: #32cd32');
  });

  test('<orange> expands to orange span', () => {
    const result = expandTooltipTags('<orange>warning</orange>');
    expect(result).toContain('color: #ffa500');
  });

  test('<purple> expands to purple span', () => {
    const result = expandTooltipTags('<purple>alchemical</purple>');
    expect(result).toContain('color: #9370db');
  });

  test('<goldenrod> expands to goldenrod span', () => {
    const result = expandTooltipTags('<goldenrod>inscription</goldenrod>');
    expect(result).toContain('color: #daa520');
  });

  test('<stability> expands to olive span', () => {
    const result = expandTooltipTags('<stability>80</stability>');
    expect(result).toContain('color: #baac11');
  });

  test('<stacks> expands to brown/peru span', () => {
    const result = expandTooltipTags('<stacks>3</stacks>');
    expect(result).toContain('color: #cd853f');
  });

  test('<pool> expands to violet span', () => {
    const result = expandTooltipTags('<pool>50</pool>');
    expect(result).toContain('color: #c55ae8');
  });

  test('<toxicity> expands to dark goldenrod span', () => {
    const result = expandTooltipTags('<toxicity>20</toxicity>');
    expect(result).toContain('color: #b8860b');
  });

  test('<heat> expands to orange-red span', () => {
    const result = expandTooltipTags('<heat>hot</heat>');
    expect(result).toContain('color: #ff6b35');
  });

  test('<completion> expands to green span', () => {
    const result = expandTooltipTags('<completion>100%</completion>');
    expect(result).toContain('color: #32cd32');
  });

  test('<perfection> expands to cyan span', () => {
    const result = expandTooltipTags('<perfection>100%</perfection>');
    expect(result).toContain('color: #00ffff');
  });

  test('<roll> expands to cornsilk span', () => {
    const result = expandTooltipTags('<roll>75</roll>');
    expect(result).toContain('color: #fff8dc');
  });

  test('<good> expands to green span', () => {
    const result = expandTooltipTags('<good>+bonus</good>');
    expect(result).toContain('color: #32cd32');
  });

  test('<bad> expands to red span', () => {
    const result = expandTooltipTags('<bad>-penalty</bad>');
    expect(result).toContain('color: #ff6347');
  });

  test('<muted> expands to gray span (no text shadow)', () => {
    const result = expandTooltipTags('<muted>de-emphasized</muted>');
    expect(result).toContain('color: #888888');
  });
});

// ── expandTooltipTags — crafting technique types ─────────────────────────────

describe('expandTooltipTags — technique types', () => {
  test('<fusion> expands to lime span', () => {
    const result = expandTooltipTags('<fusion>Fusion</fusion>');
    expect(result).toContain('color: lime');
  });

  test('<refine> expands to cyan span', () => {
    const result = expandTooltipTags('<refine>Refine</refine>');
    expect(result).toContain('color: cyan');
  });

  test('<support> expands to magenta span', () => {
    const result = expandTooltipTags('<support>Support</support>');
    expect(result).toContain('color: #eb34db');
  });

  test('<stabilize> expands to orange span', () => {
    const result = expandTooltipTags('<stabilize>Stabilize</stabilize>');
    expect(result).toContain('color: orange');
  });
});

// ── expandTooltipTags — formation qi types ───────────────────────────────────

describe('expandTooltipTags — formation qi types', () => {
  test('<fist> expands to gold span', () => {
    const result = expandTooltipTags('<fist>Fist</fist>');
    expect(result).toContain('color: #ffd700');
  });

  test('<blood> expands to red span', () => {
    const result = expandTooltipTags('<blood>Blood</blood>');
    expect(result).toContain('color: #ff3636');
  });

  test('<blossom> expands to pink span', () => {
    const result = expandTooltipTags('<blossom>Blossom</blossom>');
    expect(result).toContain('color: #ff63dd');
  });

  test('<cloud> expands to teal span', () => {
    const result = expandTooltipTags('<cloud>Cloud</cloud>');
    expect(result).toContain('color: #45d1d1');
  });

  test('<celestial> expands to white span', () => {
    const result = expandTooltipTags('<celestial>Celestial</celestial>');
    expect(result).toContain('color: #FFFFFF');
  });

  test('<weapon> expands to light blue span', () => {
    const result = expandTooltipTags('<weapon>Weapon</weapon>');
    expect(result).toContain('color: #99d1ff');
  });

  test('<fmtn> expands to light purple span', () => {
    const result = expandTooltipTags('<fmtn>Formation</fmtn>');
    expect(result).toContain('color: #e5a6ef');
  });
});

// ── expandTooltipTags — custom <col> tag ─────────────────────────────────────

describe('expandTooltipTags — custom color tag', () => {
  test('<col=#ff0000> expands to red span', () => {
    const result = expandTooltipTags('<col=#ff0000>red text</col>');
    expect(result).toContain('color: #ff0000');
    expect(result).toContain('red text');
    expect(result).toContain('</span>');
  });

  test('<col=#abc> expands to 3-digit hex span', () => {
    const result = expandTooltipTags('<col=#abc>text</col>');
    expect(result).toContain('color: #abc');
  });

  test('<col=#AABBCC> expands to uppercase hex span', () => {
    const result = expandTooltipTags('<col=#AABBCC>text</col>');
    expect(result).toContain('color: #AABBCC');
  });

  test('multiple <col> tags all expand', () => {
    const result = expandTooltipTags('<col=#ff0000>red</col> and <col=#0000ff>blue</col>');
    expect(result).toContain('color: #ff0000');
    expect(result).toContain('color: #0000ff');
    expect(result).toContain('red');
    expect(result).toContain('blue');
  });
});

// ── expandTooltipTags — {or} and {else} markers ──────────────────────────────

describe('expandTooltipTags — {or} and {else} markers', () => {
  test('{or} expands to a formatted "or" break element', () => {
    const result = expandTooltipTags('option A{or}option B');
    // Should contain the br tags and 'or' text (from t('or') returning 'or' in tests)
    expect(result).toContain('<br/>');
    expect(result).toContain('or');
    expect(result).not.toContain('{or}');
  });

  test('{else} expands to a formatted "else" break element', () => {
    const result = expandTooltipTags('condition A{else}condition B');
    expect(result).toContain('<br/>');
    expect(result).toContain('else');
    expect(result).not.toContain('{else}');
  });
});

// ── expandTooltipTags — plural expressions [[...]] ───────────────────────────

describe('expandTooltipTags — plural expressions', () => {
  test('singular value selects the matching word', () => {
    const result = expandTooltipTags('[[1 | 1 : stack | stacks]]');
    expect(result).toBe('stack');
  });

  test('plural value selects the default word', () => {
    const result = expandTooltipTags('[[3 | 1 : stack | stacks]]');
    expect(result).toBe('stacks');
  });

  test('zero selects default word', () => {
    const result = expandTooltipTags('[[0 | 1 : stack | stacks]]');
    expect(result).toBe('stacks');
  });

  test('exact match condition works for value = 1', () => {
    const result = expandTooltipTags('[[1 | 1 : one | other]]');
    expect(result).toBe('one');
  });

  test('exact match condition fails for value = 2', () => {
    const result = expandTooltipTags('[[2 | 1 : one | other]]');
    expect(result).toBe('other');
  });

  test('range condition: value in range selects word', () => {
    const result = expandTooltipTags('[[3 | 2-4 : few | many]]');
    expect(result).toBe('few');
  });

  test('range condition: value below range selects default', () => {
    const result = expandTooltipTags('[[1 | 2-4 : few | many]]');
    expect(result).toBe('many');
  });

  test('range condition: value above range selects default', () => {
    const result = expandTooltipTags('[[5 | 2-4 : few | many]]');
    expect(result).toBe('many');
  });

  test('greater-than condition: value above threshold selects word', () => {
    const result = expandTooltipTags('[[6 | >5 : many | few]]');
    expect(result).toBe('many');
  });

  test('greater-than condition: value equal to threshold selects default', () => {
    const result = expandTooltipTags('[[5 | >5 : many | few]]');
    expect(result).toBe('few');
  });

  test('less-than condition: value below threshold selects word', () => {
    const result = expandTooltipTags('[[3 | <5 : small | large]]');
    expect(result).toBe('small');
  });

  test('greater-or-equal condition: value equal selects word', () => {
    const result = expandTooltipTags('[[5 | >=5 : many | few]]');
    expect(result).toBe('many');
  });

  test('less-or-equal condition: value equal selects word', () => {
    const result = expandTooltipTags('[[5 | <=5 : small | large]]');
    expect(result).toBe('small');
  });

  test('modulo condition: %10=1 matches 1', () => {
    const result = expandTooltipTags('[[1 | %10=1 : singular | plural]]');
    expect(result).toBe('singular');
  });

  test('modulo condition: %10=1 matches 11', () => {
    const result = expandTooltipTags('[[11 | %10=1 : singular | plural]]');
    expect(result).toBe('singular');
  });

  test('modulo condition: %10=1 does not match 2', () => {
    const result = expandTooltipTags('[[2 | %10=1 : singular | plural]]');
    expect(result).toBe('plural');
  });

  test('modulo range condition: %10=2-4 matches 2', () => {
    const result = expandTooltipTags('[[2 | %10=2-4 : few | other]]');
    expect(result).toBe('few');
  });

  test('modulo range condition: %10=2-4 matches 14', () => {
    const result = expandTooltipTags('[[14 | %10=2-4 : few | other]]');
    expect(result).toBe('few');
  });

  test('modulo range condition: %10=2-4 does not match 15', () => {
    const result = expandTooltipTags('[[15 | %10=2-4 : few | other]]');
    expect(result).toBe('other');
  });

  test('modulo not-equals condition: %100!=11 excludes 11', () => {
    const result = expandTooltipTags('[[11 | %100!=11 : not11 | is11]]');
    expect(result).toBe('is11');
  });

  test('modulo not-equals condition: %100!=11 matches 1', () => {
    const result = expandTooltipTags('[[1 | %100!=11 : not11 | is11]]');
    expect(result).toBe('not11');
  });

  test('compound condition with &: both conditions must hold', () => {
    // 1 % 10 = 1 AND 1 % 100 != 11 → singular
    const result = expandTooltipTags('[[1 | %10=1&%100!=11 : singular | plural]]');
    expect(result).toBe('singular');
  });

  test('compound condition: 11 fails because %100!=11 is false', () => {
    // 11 % 10 = 1 but 11 % 100 = 11 (NOT != 11) → plural
    const result = expandTooltipTags('[[11 | %10=1&%100!=11 : singular | plural]]');
    expect(result).toBe('plural');
  });

  test('multiple conditions checked in order, first match wins', () => {
    const result = expandTooltipTags('[[1 | 1 : one | 2-9 : few | many]]');
    expect(result).toBe('one');
  });

  test('second condition matches when first does not', () => {
    const result = expandTooltipTags('[[5 | 1 : one | 2-9 : few | many]]');
    expect(result).toBe('few');
  });

  test('default (last) word returned when no condition matches', () => {
    const result = expandTooltipTags('[[10 | 1 : one | 2-9 : few | many]]');
    expect(result).toBe('many');
  });

  test('plural expression embedded in surrounding text', () => {
    const result = expandTooltipTags('You have 3 [[3 | 1 : item | items]] left.');
    expect(result).toBe('You have 3 items left.');
  });

  test('multiple plural expressions in one string', () => {
    const result = expandTooltipTags('[[1 | 1 : one | many]] and [[2 | 1 : one | many]]');
    expect(result).toBe('one and many');
  });
});

// ── expandTooltipTags — combined tags ────────────────────────────────────────

describe('expandTooltipTags — combined tags', () => {
  test('multiple different tags in one string all expand', () => {
    const result = expandTooltipTags('<num>5</num> <name>Iron Body</name>');
    expect(result).toContain('<span class="tooltip-num">5</span>');
    expect(result).toContain('<span class="tooltip-name">Iron Body</span>');
  });

  test('adjacent same tags both expand', () => {
    const result = expandTooltipTags('<num>1</num><num>2</num>');
    expect(result).toBe('<span class="tooltip-num">1</span><span class="tooltip-num">2</span>');
  });
});

// ── stripCombatLogTags ────────────────────────────────────────────────────────

describe('stripCombatLogTags', () => {
  test('empty string returns empty string', () => {
    expect(stripCombatLogTags('')).toBe('');
  });

  test('plain text with no tags is returned unchanged', () => {
    expect(stripCombatLogTags('hello world')).toBe('hello world');
  });

  test('strips <num> tags leaving content', () => {
    expect(stripCombatLogTags('<num>5</num>')).toBe('5');
  });

  test('strips <name> tags leaving content', () => {
    expect(stripCombatLogTags('<name>Iron Body</name>')).toBe('Iron Body');
  });

  test('strips <gold> span (HTML-like) tags', () => {
    // After expandTooltipTags would produce <span ...>, stripCombatLogTags removes <...>
    // But stripCombatLogTags works on raw markup tags (before expansion)
    expect(stripCombatLogTags('<gold>gain</gold>')).toBe('gain');
  });

  test('strips all markup tags from a mixed string', () => {
    expect(stripCombatLogTags('<num>5</num> <name>Iron Body</name>')).toBe('5 Iron Body');
  });

  test('{or} is replaced with " or "', () => {
    const result = stripCombatLogTags('option A{or}option B');
    expect(result).toBe('option A or option B');
  });

  test('{else} is replaced with " else "', () => {
    const result = stripCombatLogTags('if A{else}if B');
    expect(result).toBe('if A else if B');
  });

  test('plural expression [[...]] is evaluated before stripping', () => {
    const result = stripCombatLogTags('3 [[3 | 1 : item | items]]');
    expect(result).toBe('3 items');
  });

  test('exports a tagged buff stack count using the singular form', () => {
    expect(stripCombatLogTags('<num>1</num> [[<num>1</num> | <2 : <name>stack</name> | stacks]]')).toBe('1 stack');
  });

  test('plural expression singular case is evaluated', () => {
    const result = stripCombatLogTags('1 [[1 | 1 : item | items]]');
    expect(result).toBe('1 item');
  });

  test('strips HTML-like tags with attributes', () => {
    const result = stripCombatLogTags('<span class="foo">text</span>');
    expect(result).toBe('text');
  });

  test('handles a complex combat log line', () => {
    const result = stripCombatLogTags('<name>Iron Fist</name> deals <num>42</num> damage.');
    expect(result).toBe('Iron Fist deals 42 damage.');
  });
});
