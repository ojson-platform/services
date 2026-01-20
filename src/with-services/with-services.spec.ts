import {describe, expect, it} from 'vitest';

import type {BaseContext} from '../context';
import {withServices} from './with-services';

class TestContext implements BaseContext {
  constructor(
    public readonly name: string,
    public readonly parent: BaseContext | undefined = undefined,
  ) {}

  create(name: string): BaseContext {
    return new TestContext(name, this);
  }

  end(): void {}
  fail(_error?: unknown): void {}
  async call(
    name: string,
    action: (ctx: BaseContext) => unknown | Promise<unknown>,
  ): Promise<unknown> {
    return await action(this.create(name));
  }
}

describe('withServices', () => {
  it('should pass undefined when configScope is not set', async () => {
    const ctx = withServices({config: {pg: {dsn: 'x'}}})(new TestContext('root')) as any;

    const service = (async (_ctx: BaseContext, cfg: unknown) => {
      return {cfg};
    }) as any;

    const api = await ctx.service(service);
    expect(api.cfg).toBe(undefined);
  });

  it('should pass scoped config slice when configScope is set', async () => {
    const ctx = withServices({config: {pg: {dsn: 'x'}}})(new TestContext('root')) as any;

    const service = (async (_ctx: BaseContext, cfg: unknown) => {
      return {cfg};
    }) as any;
    service.configScope = 'pg';

    const api = await ctx.service(service);
    expect(api.cfg).toEqual({dsn: 'x'});
    expect(Object.isFrozen(api.cfg)).toBe(true);
  });

  it('should pass undefined when configScope key is missing', async () => {
    const ctx = withServices({config: {}})(new TestContext('root')) as any;

    const service = (async (_ctx: BaseContext, cfg: unknown) => {
      return {cfg};
    }) as any;
    service.configScope = 'pg';

    const api = await ctx.service(service);
    expect(api.cfg).toBe(undefined);
  });

  it('should memoize service initialization per context', async () => {
    const ctx = withServices({config: {}})(new TestContext('root')) as any;

    let calls = 0;
    const service = async () => {
      calls += 1;
      return {ok: true as const};
    };

    const a = await ctx.service(service);
    const b = await ctx.service(service);
    expect(a).toBe(b);
    expect(calls).toBe(1);
  });

  it('should not share memoized service across child contexts', async () => {
    const wrap = withServices({config: {}});
    const parent = wrap(new TestContext('root')) as any;
    const child = parent.create('child') as any;

    let calls = 0;
    const service = async () => {
      calls += 1;
      return {ok: true as const};
    };

    await parent.service(service);
    await child.service(service);
    expect(calls).toBe(2);
  });

  it('should memoize concurrent initialization (same promise)', async () => {
    const ctx = withServices({config: {}})(new TestContext('root')) as any;

    let calls = 0;
    let resolve!: (value: unknown) => void;
    const gate = new Promise(r => {
      resolve = r;
    });

    const service = async () => {
      calls += 1;
      await gate;
      return {ok: true as const};
    };

    const p1 = ctx.service(service);
    const p2 = ctx.service(service);

    resolve(undefined);

    const [a, b] = await Promise.all([p1, p2]);
    expect(a).toBe(b);
    expect(calls).toBe(1);
  });
});

