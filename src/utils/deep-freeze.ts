import type {DeepReadonly} from '../with-services';

/**
 * Deeply freezes a JSON-like value, producing an immutable (deep readonly) snapshot.
 *
 * Note: this is intentionally small and does not try to handle exotic objects
 * (Date, Map, Set, class instances). Service configs should be plain objects.
 */
export function deepFreeze<T>(value: T): DeepReadonly<T> {
  if (!value || typeof value !== 'object') {
    return value as DeepReadonly<T>;
  }
  if (Object.isFrozen(value)) {
    return value as DeepReadonly<T>;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      deepFreeze(item);
    }
    return Object.freeze(value) as DeepReadonly<T>;
  }
  for (const v of Object.values(value as Record<string, unknown>)) {
    deepFreeze(v);
  }
  return Object.freeze(value) as DeepReadonly<T>;
}

