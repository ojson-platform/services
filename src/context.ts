/**
 * Minimal base context interface that defines the required lifecycle API.
 *
 * This is intentionally duplicated from `@ojson/models` to keep `@ojson/services`
 * decoupled from model execution internals.
 */
export interface BaseContext {
  readonly name: string;
  readonly parent: BaseContext | undefined;
  create(name: string): BaseContext;
  end(): void;
  fail(error?: unknown): void;
  call(
    name: string,
    action: (ctx: BaseContext) => unknown | Promise<unknown>,
  ): Promise<unknown>;
}

