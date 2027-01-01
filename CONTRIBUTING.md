# Contributing to Maringa Frontend

Thank you for contributing to Maringa's Next.js business operations dashboard!

## Prerequisites

- Node.js `>= 20` and `npm`

## Development Workflow

1. **Fork & Clone** the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-change
   ```
2. **Install Dependencies & Configure Env**:
   ```bash
   npm install
   cp .env.example .env
   ```
3. **Run Dev Server, Linter & Build**:
   ```bash
   npm run dev
   npm run lint
   npm run build
   ```

## Pull Request Guidelines

- Keep PRs focused on a single issue or feature.
- Reference the related GitHub issue (e.g., `Closes #12`).
- Ensure `npm run lint` and `npm run build` pass with zero errors.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
