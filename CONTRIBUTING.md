# Contributing to Finanzify Pro

Thank you for your interest in contributing! This project follows **MAVIM v3.0** — a structured engineering methodology.

## Quick Start

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/YOUR_USERNAME/Finanzify_Pro.git`
3. **Install**: `npm run install:all`
4. **Start**: `npm run dev`

## Commit Convention

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(dashboard): add budget alert notifications
fix(auth): correct token expiry handling
docs(readme): add deployment instructions
style(transactions): improve card hover state
refactor(api): extract validation middleware
```

## Branch Naming

```
feat/feature-name
fix/bug-description
docs/what-you-documented
```

## Pull Request Guidelines

- Keep PRs focused — one feature/fix per PR
- Include a clear description of what changed and why
- Reference any related issues with `Closes #123`
- Make sure the app builds: `npm run build`

## MAVIM Compliance

If adding new modules or significant features, follow the **GSD Planning Gate**:
- **PROBLEM**: What problem does this solve?
- **EVIDENCE**: Why is this needed?
- **SCOPE**: What files will change?
- **VALIDATION**: How will you test it?
- **CONFLICT**: Does this break anything?

## Code Style

- TypeScript strict mode
- Functional React components only
- Zustand for global state (no prop drilling beyond 2 levels)
- Tailwind + CSS custom classes (no inline styles for reusable patterns)
- Framer Motion for all animations

## Questions?

Open a [Discussion](https://github.com/MerariJafet/Finanzify_Pro/discussions) or an [Issue](https://github.com/MerariJafet/Finanzify_Pro/issues).
