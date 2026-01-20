# Agent Guide – Development Infrastructure

## Overview

This document describes the development infrastructure for `@ojson/services`: build, testing, code quality tools, git hooks, and CI.

## Build System

### TypeScript compilation

- **Compiler**: TypeScript (`tsc`)
- **Build command**: `npm run build`
- **Output**: `build/` directory
- **Notes**:
  - `tsconfig.json` excludes `**/*.spec.ts` from build.
  - The package is ESM (`"type": "module"`).

## Testing

### Unit tests

- **Framework**: Vitest
- **Command**: `npm test` (alias for `npm run test:units`)
- **Fast command**: `npm run test:units:fast`
- **Test files**: `**/*.spec.ts`

## Code Quality

### ESLint

- **Version**: v9 (flat config)
- **Config**: `eslint.config.js`
- **Command**: `npm run lint` or `npm run lint:fix`
- **Plugins**:
  - `@typescript-eslint/eslint-plugin` – TypeScript rules
  - `eslint-plugin-import` – import order validation
  - `eslint-config-prettier` – disables conflicting formatting rules
- **Key rules**:
  - `import/order`: type imports first, then runtime imports; groups separated by empty lines
  - `@typescript-eslint/no-unused-vars`: allows `_` prefix for intentionally unused vars/args
  - `@typescript-eslint/no-explicit-any`: warning (disabled in `*.spec.ts`)
- **Ignores**: `build/`, `node_modules/`, `dist/`, `*.config.*`, `scripts/`

### Prettier

- **Config**: `.prettierrc.json`
- **Command**: `npm run format` or `npm run format:check`
- **Ignores**: `.prettierignore`

## Git Hooks

### Pre-commit (Husky + lint-staged)

- **Tool**: Husky
- **Hook**: `.husky/pre-commit`
- **lint-staged config**: `.lintstagedrc.json`
- **Checks**:
  - For `*.ts`: ESLint + Prettier
  - For `src/**/*.spec.ts`: unit tests via `npm run test:units:fast`

## CI/CD (GitHub Actions)

### Workflows

- ` .github/workflows/test.yml` – unit tests + build (Node.js matrix: 20.x, 22.x)
- ` .github/workflows/lint.yml` – ESLint + Prettier check (Node.js 22.x)
- ` .github/workflows/security.yml` – `npm audit` (push/PR + weekly schedule)
- ` .github/workflows/release-please.yml` – automated release PRs/tags via release-please
- ` .github/workflows/publish.yml` – publish to npm on GitHub release

### Release automation (release-please)

- **Config**: `.release-please-config.json`
- **Manifest**: `.release-please-manifest.json`
- **Tag prefix**: `v` (e.g. `v0.1.0`)
- **Token**: workflow uses `${{ secrets.RELEASE_PLEASE_TOKEN || secrets.GITHUB_TOKEN }}`.

### Publish to npm

- **Workflow**: `.github/workflows/publish.yml`
- **Trigger**: GitHub release (created/published)
- **Secret required**: `NPM_TOKEN`
- **Command**: `npm publish --provenance --access public`

### Dependency updates (Dependabot)

- **Config**: `.github/dependabot.yml`
- Weekly npm updates (minor/patch), grouped by prod/dev deps.

## NPM Scripts

### Build

- `npm run build` – compile TypeScript to `build/`
- `npm run prebuild` – clean `build/`

### Testing

- `npm test` – run unit tests
- `npm run test:units` – run unit tests
- `npm run test:units:fast` – run unit tests (currently same as `test:units`, reserved for future)

### Code quality

- `npm run lint` – run ESLint
- `npm run lint:fix` – run ESLint with auto-fix
- `npm run format` – format code with Prettier
- `npm run format:check` – check formatting

## Project Structure

### Source code

- `src/` – package source code
  - helpers follow pattern: `index.ts`, `types.ts`, `*.ts` (implementation)

### Tests

- `src/**/*.spec.ts` – unit tests

### Configuration files

- `tsconfig.json` – TypeScript config
- `vitest.config.ts` – Vitest config
- `eslint.config.js` – ESLint config (flat config)
- `.prettierrc.json` – Prettier config
- `.lintstagedrc.json` – lint-staged config
- `.husky/pre-commit` – pre-commit hook
- `.github/` – GitHub workflows and templates
- `.release-please-config.json` – release-please configuration
- `.release-please-manifest.json` – release-please manifest

## Node.js support

- **Supported version**: Node.js >= 20

