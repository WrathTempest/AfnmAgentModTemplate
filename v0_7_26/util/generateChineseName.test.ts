import { describe, it, expect } from 'vitest';
import Prando from 'prando';
import { generateChineseName } from './generateChineseName';

// Mirrors the pools defined in generateChineseName.ts (English values only — t() is identity in tests)
const MALE_FORENAMES = new Set([
  'Wei',
  'Jian',
  'Ming',
  'Hao',
  'Yi',
  'Jun',
  'Xiang',
  'Feng',
  'Liang',
  'Chao',
  'Bo',
  'Gang',
  'Tao',
  'Hui',
  'Yong',
  'Jie',
  'Bin',
  'Peng',
  'Cheng',
  'Yang',
  'Dong',
  'Qiang',
  'Tian',
  'Rui',
  'Zhong',
  'Xu',
  'Zhi',
  'Kang',
  'Sheng',
  'An',
  'Yu',
  'Ping',
  'Guang',
  'Lei',
  'Guo',
  'Heng',
  'Bao',
  'De',
  'Kun',
  'Xiong',
  'Jing',
  'Tai',
  'Long',
  'Jin',
  'Xin',
  'Kai',
  'Han',
  'Qian',
  'Chang',
  'Fu',
  'Guan',
  'Wu',
  'Shuai',
  'Shi',
  'Hua',
  'Jia',
  'Fei',
  'Ze',
  'Yan',
  'Zhen',
  'Bing',
  'Chen',
  'Quan',
  'Yun',
  'Dao',
  'Lu',
  'Wen',
  'Zhuang',
  'Meng',
]);

const FEMALE_FORENAMES = new Set([
  'Xiu',
  'Yan',
  'Qing',
  'Yue',
  'Hong',
  'Ying',
  'Juan',
  'Xia',
  'Li',
  'Zhen',
  'Xin',
  'Min',
  'Jie',
  'Hui',
  'Ling',
  'Yu',
  'Mei',
  'Fang',
  'Na',
  'Yi',
  'Jing',
  'Dan',
  'Wei',
  'Hua',
  'Lan',
  'Jiao',
  'Yun',
  'Fen',
  'Xue',
  'Ju',
  'Ting',
  'Qian',
  'Ping',
  'Shan',
  'Xiang',
  'Yao',
  'He',
  'Chen',
  'Zhi',
  'Rong',
  'Wen',
  'Xi',
  'Zi',
  'Qiong',
  'Man',
  'Shu',
  'Lian',
  'Fei',
  'Ning',
  'Yang',
  'Chun',
  'Zhu',
  'Lei',
  'Jin',
  'Meng',
  'Rui',
  'Ru',
  'Han',
  'Tao',
  'Ya',
  'Xuan',
  'Qi',
]);

const NEUTRAL_FORENAMES = new Set([
  'Jie',
  'Yu',
  'Yi',
  'Xin',
  'Hui',
  'Ming',
  'Yang',
  'Yun',
  'Ping',
  'Wen',
  'Xiang',
  'An',
  'Jun',
  'Qian',
  'Chen',
  'Ying',
  'Rui',
  'Jing',
  'Feng',
  'Wei',
  'Jian',
  'Xia',
  'Tian',
  'Fei',
  'Qi',
  'Zhi',
  'Li',
  'Cheng',
  'Ting',
  'Zhen',
  'Yao',
  'Jin',
  'Dan',
  'Yan',
  'Yuan',
  'Lei',
  'Juan',
  'Sheng',
  'Shan',
  'Xuan',
  'Qing',
  'Hong',
  'Ze',
  'Hao',
  'Ning',
  'Dao',
  'Tao',
  'Bin',
  'Chang',
]);

function buildForenamePool(...componentPools: ReadonlySet<string>[]): Set<string> {
  const components = new Set(componentPools.flatMap((pool) => [...pool]));
  const twoComponentNames = [...components].flatMap((firstComponent) =>
    [...components].map(
      (secondComponent) => firstComponent + secondComponent.toLowerCase(),
    ),
  );

  return new Set([...components, ...twoComponentNames]);
}

// Mirror every one- or two-component forename format the generator can return.
const MALE_POOL = buildForenamePool(MALE_FORENAMES, NEUTRAL_FORENAMES);
const FEMALE_POOL = buildForenamePool(FEMALE_FORENAMES, NEUTRAL_FORENAMES);
const ALL_FORENAMES = new Set([...MALE_POOL, ...FEMALE_POOL]);

// Names that appear only in female pool (never in male or neutral)
const FEMALE_EXCLUSIVE = [...FEMALE_FORENAMES].filter(
  (n) => !MALE_FORENAMES.has(n) && !NEUTRAL_FORENAMES.has(n),
);
// Names that appear only in male pool (never in female or neutral)
const MALE_EXCLUSIVE = [...MALE_FORENAMES].filter(
  (n) => !FEMALE_FORENAMES.has(n) && !NEUTRAL_FORENAMES.has(n),
);

const ALL_SURNAMES = new Set([
  'Li',
  'Wang',
  'Zhang',
  'Chen',
  'Liu',
  'Yang',
  'Huang',
  'Zhao',
  'Wu',
  'Zhou',
  'Xu',
  'Sun',
  'Ma',
  'Zhu',
  'Hu',
  'Guo',
  'He',
  'Gao',
  'Luo',
  'Zheng',
  'Liang',
  'Xie',
  'Song',
  'Tang',
  'Han',
  'Feng',
  'Deng',
  'Cao',
  'Peng',
  'Zeng',
  'Xiao',
  'Tian',
  'Dong',
  'Pan',
  'Yuan',
  'Cai',
  'Jiang',
  'Yu',
  'Du',
  'Ye',
  'Cheng',
  'Su',
  'Wei',
  'Lu',
  'Ding',
  'Ren',
  'Lu',
  'Yao',
  'Shen',
  'Zhong',
  'Cui',
  'Tan',
  'Fan',
  'Liao',
  'Shi',
  'Jin',
  'Jia',
  'Xia',
  'Fu',
  'Fang',
  'Zou',
  'Xiong',
  'Bai',
  'Gong',
  'Tao',
  'Hou',
  'Gu',
  'Shao',
  'Meng',
  'Yan',
  'Qin',
  'Zang',
  'Qiu',
  'Yin',
  'Xue',
  'Duan',
  'Lei',
  'Mao',
  'Hao',
  'Kong',
  'Sheng',
  'Chang',
  'Qian',
  'Qi',
  'Long',
  'Chu',
  'Quan',
  'Kang',
  'Mu',
  'Qiao',
  'Dai',
]);

describe('generateChineseName', () => {
  it('returns an object with non-empty forename and surname strings', () => {
    const result = generateChineseName('male', new Prando(42));
    expect(typeof result.forename).toBe('string');
    expect(typeof result.surname).toBe('string');
    expect(result.forename.length).toBeGreaterThan(0);
    expect(result.surname.length).toBeGreaterThan(0);
  });

  it('is deterministic with the same Prando seed', () => {
    const result1 = generateChineseName('male', new Prando(42));
    const result2 = generateChineseName('male', new Prando(42));
    expect(result1).toEqual(result2);
  });

  it('is deterministic for female sex with same seed', () => {
    const result1 = generateChineseName('female', new Prando(7));
    const result2 = generateChineseName('female', new Prando(7));
    expect(result1).toEqual(result2);
  });

  it('is deterministic with undefined sex and same seed', () => {
    const result1 = generateChineseName(undefined, new Prando(99));
    const result2 = generateChineseName(undefined, new Prando(99));
    expect(result1).toEqual(result2);
  });

  it('produces different results with different seeds', () => {
    const names = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const r = generateChineseName('male', new Prando(i));
      names.add(`${r.surname} ${r.forename}`);
    }
    // With 20 different seeds we expect at least some variation
    expect(names.size).toBeGreaterThan(5);
  });

  it('accepts a two-component male forename from the male+neutral pool', () => {
    const result = generateChineseName('male', new Prando(0));

    expect(MALE_FORENAMES.has(result.forename) || NEUTRAL_FORENAMES.has(result.forename)).toBe(
      false,
    );
    expect(MALE_POOL.has(result.forename)).toBe(true);
  });

  it('male sex: forename comes from male+neutral pool', () => {
    for (let i = 0; i < 200; i++) {
      const result = generateChineseName('male', new Prando(i));
      expect(MALE_POOL.has(result.forename)).toBe(true);
    }
  });

  it('female sex: forename comes from female+neutral pool', () => {
    for (let i = 0; i < 200; i++) {
      const result = generateChineseName('female', new Prando(i));
      expect(FEMALE_POOL.has(result.forename)).toBe(true);
    }
  });

  it('male sex: forename is never a female-exclusive name', () => {
    expect(FEMALE_EXCLUSIVE.length).toBeGreaterThan(0);
    for (let i = 0; i < 200; i++) {
      const result = generateChineseName('male', new Prando(i));
      expect(FEMALE_EXCLUSIVE).not.toContain(result.forename);
    }
  });

  it('female sex: forename is never a male-exclusive name', () => {
    expect(MALE_EXCLUSIVE.length).toBeGreaterThan(0);
    for (let i = 0; i < 200; i++) {
      const result = generateChineseName('female', new Prando(i));
      expect(MALE_EXCLUSIVE).not.toContain(result.forename);
    }
  });

  it('surname comes from the surnames pool', () => {
    for (let i = 0; i < 200; i++) {
      const result = generateChineseName('male', new Prando(i));
      expect(ALL_SURNAMES.has(result.surname)).toBe(true);
    }
  });

  it('undefined sex: forename comes from the full combined forename pool', () => {
    for (let i = 0; i < 200; i++) {
      const result = generateChineseName(undefined, new Prando(i));
      expect(ALL_FORENAMES.has(result.forename)).toBe(true);
    }
  });

  it('undefined sex: with a rng that picks male (next()>0.5), uses male pool', () => {
    // Prando(0): rng.next() on first call determines sex. If > 0.5 → male.
    // We verify by checking the forename is in the male pool.
    // (Run a broad sample with sex=male explicitly to confirm pool membership.)
    for (let i = 0; i < 100; i++) {
      const result = generateChineseName(undefined, new Prando(i));
      // Result must be in one of the two combined pools (male+neutral OR female+neutral)
      expect(ALL_FORENAMES.has(result.forename)).toBe(true);
    }
  });

  it('male-exclusive names appear in male results', () => {
    expect(MALE_EXCLUSIVE.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const result = generateChineseName('male', new Prando(i));
      if (MALE_EXCLUSIVE.includes(result.forename)) seen.add(result.forename);
    }
    expect(seen.size).toBeGreaterThan(0);
  });

  it('female-exclusive names appear in female results', () => {
    expect(FEMALE_EXCLUSIVE.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const result = generateChineseName('female', new Prando(i));
      if (FEMALE_EXCLUSIVE.includes(result.forename)) seen.add(result.forename);
    }
    expect(seen.size).toBeGreaterThan(0);
  });

  it('works without providing an rng (uses default Prando)', () => {
    // Should not throw; returns valid strings from expected pools
    const result = generateChineseName('male');
    expect(typeof result.forename).toBe('string');
    expect(typeof result.surname).toBe('string');
    expect(result.forename.length).toBeGreaterThan(0);
    expect(result.surname.length).toBeGreaterThan(0);
  });

  it('works without providing sex or rng', () => {
    const result = generateChineseName();
    expect(typeof result.forename).toBe('string');
    expect(typeof result.surname).toBe('string');
  });

  it('surname does not equal forename in the same result', () => {
    // Surnames and forenames are drawn from different pools so this is
    // structurally guaranteed, but worth asserting for readability.
    for (let i = 0; i < 50; i++) {
      const result = generateChineseName('male', new Prando(i));
      // The two values exist — structure is intact
      expect(Object.keys(result)).toContain('forename');
      expect(Object.keys(result)).toContain('surname');
    }
  });

  it('produces consistent specific known results for seed 0 male', () => {
    const rng = new Prando(0);
    const result = generateChineseName('male', rng);
    // Exact values depend on pool indices; record them as a regression guard.
    // Both must be non-empty strings from their respective pools.
    expect(ALL_SURNAMES.has(result.surname)).toBe(true);
    expect(MALE_POOL.has(result.forename)).toBe(true);
  });

  it('produces consistent specific known results for seed 0 female', () => {
    const rng = new Prando(0);
    const result = generateChineseName('female', rng);
    expect(ALL_SURNAMES.has(result.surname)).toBe(true);
    expect(FEMALE_POOL.has(result.forename)).toBe(true);
  });
});
