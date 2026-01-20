# ADR 0001: Introduce `@ojson/services` as a separate package

## Status

Accepted

## Context

The `@ojson/models` package provides `withModels` and a set of helper wrappers
(`withCache`, `withTelemetry`, `withTransactions`, etc.). As transaction orchestration evolved,
we needed an explicit service layer to:

- encapsulate backend access (DBs, HTTP services);
- provide a stable integration point for retries/circuit breakers/rate limits (future);
- bind backend-specific transactions while keeping `withTransactions` backend-agnostic.

Keeping this functionality inside `@ojson/models` would blur module boundaries and
grow the core package beyond its scope.

## Decision

We introduce a new package in this repository: `services/` (published as `@ojson/services`).

The package provides a minimal `withServices` wrapper with the following responsibilities:

- `await ctx.service(serviceFn)` resolves a service API for the current context;
- service functions are async factories `(ctx, configSlice) => Promise<ServiceAPI>`;
- per-context memoization of service initialization;
- per-session immutable config snapshot passed as `configSlice` (selected by `configScope`).

Non-goals (by design):

- reading config from filesystem;
- watching config changes during a session (sessions must remain stable).

## Rationale

- **Separation of concerns**: `withServices` is a service-layer primitive, not a models primitive.
- **Scalability**: allows building provider-specific bindings (PG, MySQL, HTTP) without coupling to `withModels`.
- **Testability**: integration tests can live in examples without introducing DB dependencies in core.

## Consequences

### Positive

- Clearer architecture: `withTransactions` orchestrates, `withServices` binds.
- A dedicated place to iterate on service API design.

### Negative

- A multi-package repository requires additional build/release plumbing.

