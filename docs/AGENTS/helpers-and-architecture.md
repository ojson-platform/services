# Agent Guide – Helpers and Architecture

This document mirrors the `@ojson/models` helper module conventions, adapted for `@ojson/services`.

## Helper module structure and API patterns

- **Module decomposition for helpers**:
  - split helpers into three kinds of files:
    - `*.ts` – core logic and wrapping of the context;
    - `types.ts` – public types and (optionally) internal symbols;
    - `utils.ts` – pure helper functions (no side effects, no context mutation).
  - This keeps files small, improves navigation, and makes it clear where to add new types vs. logic vs. utilities.

- **Public types in `types.ts` (required for helper modules)**:
  - all public types of a helper module must be declared in `types.ts`;
  - the module entry point should:
    - re-export types via `export type * from './types';`;
    - re-export implementations via `export {withX} from './with-x';` (or analogous functions).

