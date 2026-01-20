import type {BaseContext} from '../context';
import type {DeepReadonly, ServiceFactory, ServicesOptions, WithServices} from './types';

import {deepFreeze} from '../utils/deep-freeze';

const __WithServicesWrapped__ = Symbol('WithServicesWrapped');

/** @internal Wraps `ctx.create` so children inherit service behavior. */
const wrapCreate =
  <CTX extends BaseContext>(
    create: CTX['create'],
    wrap: (ctx: CTX) => WithServices<CTX>,
  ) =>
  function (this: CTX, name: string): BaseContext {
    return wrap(create.call(this, name) as CTX) as unknown as BaseContext;
  };

function has(obj: unknown, key: string): obj is Record<string, unknown> {
  return !!obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key);
}

/** @internal Attaches service state and methods to a context. */
const wrapContext = <CTX extends BaseContext>(
  ctx: CTX,
  config: DeepReadonly<Record<string, unknown>>,
): WithServices<CTX> => {
  if ((ctx as CTX & {[__WithServicesWrapped__]?: boolean})[__WithServicesWrapped__]) {
    return ctx as WithServices<CTX>;
  }
  (ctx as CTX & {[__WithServicesWrapped__]?: boolean})[__WithServicesWrapped__] = true;

  const localClients: Map<unknown, Promise<unknown>> = new Map<unknown, Promise<unknown>>();

  Object.assign(ctx, {
    create: wrapCreate(
      ctx.create.bind(ctx) as CTX['create'],
      (child: CTX) => wrapContext(child, config),
    ),
    /**
     * Resolve a service API for this context.
     * The service is a factory function `(ctx, configSlice) => Promise<ServiceAPI>`.
     */
    async service<T>(this: CTX, service: ServiceFactory<CTX, T>): Promise<T> {
      const existing = localClients.get(service);
      if (!existing) {
        const scope = service.configScope;
        const slice = scope && has(config, scope) ? config[scope] : undefined;
        localClients.set(service, Promise.resolve(service(this, slice)) as Promise<T>);
      }
      return await (localClients.get(service) as Promise<T>);
    },
  });

  return ctx as WithServices<CTX>;
};

/**
 * Enhance a context with async service initialization and per-context memoization.
 *
 * @param options - Services configuration snapshot for this session.
 */
export function withServices(options: ServicesOptions = {}) {
  const snapshot = deepFreeze(options.config ?? {});

  return function <CTX extends BaseContext>(ctx: CTX): WithServices<CTX> {
    return wrapContext(ctx, snapshot);
  };
}

