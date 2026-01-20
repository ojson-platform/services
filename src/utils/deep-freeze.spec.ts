import {describe, expect, it} from 'vitest';

import {deepFreeze} from './deep-freeze';

describe('deepFreeze', () => {
  it('should return primitives as-is', () => {
    expect(deepFreeze(1)).toBe(1);
    expect(deepFreeze('x')).toBe('x');
    expect(deepFreeze(true)).toBe(true);
    expect(deepFreeze(null)).toBe(null);
    expect(deepFreeze(undefined)).toBe(undefined);
  });

  it('should deep-freeze objects and arrays', () => {
    const value = {
      a: 1,
      nested: {
        b: [1, {c: 2}],
      },
    };

    const frozen = deepFreeze(value);

    expect(Object.isFrozen(frozen)).toBe(true);
    expect(Object.isFrozen(frozen.nested)).toBe(true);
    expect(Object.isFrozen(frozen.nested.b)).toBe(true);
    expect(Object.isFrozen(frozen.nested.b[1] as object)).toBe(true);

    expect(() => {
      (frozen as any).a = 2;
    }).toThrow();
  });

  it('should not attempt to freeze functions', () => {
    const fn = () => 1;
    expect(deepFreeze(fn)).toBe(fn);
  });
});

