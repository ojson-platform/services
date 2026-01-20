# Agent Guide – Core

## Package goal

`@ojson/services` provides a service-layer wrapper (`withServices`) for resolving backend/service APIs from a request context:

- `await ctx.service(serviceFn)` initializes a service API for the current context.
- Services are async factory functions `(ctx, configSlice) => Promise<ServiceAPI>`.
- Service initialization is memoized per context.

## Project layout

- Public exports: `src/index.ts`
- `withServices` module: `src/with-services/`
  - `src/with-services/types.ts` – public types
  - `src/with-services/with-services.ts` – implementation

## Boundaries

- `@ojson/services` must remain backend-agnostic.
- `@ojson/services` must not implement database transactions; it only provides a place for backend bindings to live.

See ADRs under `docs/ADR/` for design rationale.

