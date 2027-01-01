import { Random } from './random';
import { describe, expect, it } from 'vitest';

describe('Random', () => {
  it('should create an instance', () => {
    expect(new Random(1n)).toBeTruthy();
  });

  it('1 to next', () => {
    const r = new Random(1n);
    expect(r.nextInt()).toEqual(-1155869325);
    expect(r.nextInt()).toEqual(431529176);
    expect(r.nextInt()).toEqual(1761283695);
    expect(r.nextInt()).toEqual(1749940626);
    expect(r.nextInt()).toEqual(892128508);
    expect(r.nextInt()).toEqual(155629808);
    expect(r.nextInt()).toEqual(1429008869);
    expect(r.nextInt()).toEqual(-1465154083);
    expect(r.nextInt()).toEqual(-138487339);
    expect(r.nextInt()).toEqual(-1242363800);
    expect(r.nextInt()).toEqual(26273138);
  });
});
