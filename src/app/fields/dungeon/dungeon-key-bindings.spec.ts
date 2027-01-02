import {describe, expect, it} from 'vitest';

import {DEFAULT_KEY_BINDINGS, KeyBindings, resolveActionId} from './dungeon-key-bindings';

describe('dungeon key bindings', () => {
  it.each([
    ['k', 'moveUp'], ['8', 'moveUp'], ['ArrowUp', 'moveUp'],
    ['j', 'moveDown'], ['2', 'moveDown'], ['ArrowDown', 'moveDown'],
    ['l', 'moveRight'], ['6', 'moveRight'], ['ArrowRight', 'moveRight'],
    ['h', 'moveLeft'], ['4', 'moveLeft'], ['ArrowLeft', 'moveLeft'],
    ['a', 'attack'], ['g', 'pickUp'], ['s', 'search'], ['d', 'disarm'],
    ['<', 'upStairs'], ['>', 'downStairs'], ['.', 'wait']
  ])('resolves %s to %s in the default bindings', (key, actionId) => {
    expect(resolveActionId(key, DEFAULT_KEY_BINDINGS)).toBe(actionId);
  });

  it('resolves keys using a supplied binding table without changing the defaults', () => {
    const customBindings: KeyBindings = {w: 'moveUp'};

    expect(resolveActionId('w', customBindings)).toBe('moveUp');
    expect(resolveActionId('k', customBindings)).toBeUndefined();
    expect(resolveActionId('k', DEFAULT_KEY_BINDINGS)).toBe('moveUp');
  });

  it('returns undefined for an unbound key', () => {
    expect(resolveActionId('x', DEFAULT_KEY_BINDINGS)).toBeUndefined();
  });
});