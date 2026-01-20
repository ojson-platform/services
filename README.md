# @ojson/services

This package provides the `withServices` wrapper that adds `await ctx.service(serviceFn)`:

- services are async factory functions `(ctx, configSlice) => Promise<ServiceAPI>`;
- per-context memoization of initialized service APIs;
- per-session immutable config snapshot with optional `configScope` selection.

See `docs/` for architecture and design decisions.

