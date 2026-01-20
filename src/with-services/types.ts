import type {BaseContext} from '../context';

export type DeepReadonly<T> = T extends (...args: unknown[]) => unknown
  ? T
  : T extends ReadonlyArray<infer U>
    ? ReadonlyArray<DeepReadonly<U>>
    : T extends object
      ? {readonly [K in keyof T]: DeepReadonly<T[K]>}
      : T;

export type ServiceFactory<CTX extends BaseContext, T> = {
  (ctx: CTX, config: unknown): Promise<T> | T;
  /**
   * Optional config scope key. If not set, the service receives `undefined`.
   * If set to "pg", the service receives `config.pg` (or `undefined` if missing).
   */
  configScope?: string;
};

export type WithServices<CTX extends BaseContext> = CTX & {
  service<T>(service: ServiceFactory<CTX, T>): Promise<T>;
};

export type ServicesOptions = {
  /**
   * Immutable config snapshot for this session.
   * If omitted, config is `{}`.
   */
  config?: Record<string, unknown>;
};

