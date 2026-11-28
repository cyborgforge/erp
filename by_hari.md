# Shared UI setup

- Added a shared `@erp/ui` workspace package for theme tokens, the `cn()` utility, and shared shadcn components.
- Configured the POS app with Tailwind CSS v4, shadcn aliases, and the shared theme stylesheet.
- Radix belongs with shared components in `@erp/ui`; app-specific primitives can be added to that app. Tailwind remains configured per app.
- Dependencies are declared, but installation and lockfile refresh are pending because Corepack could not provide the workspace-pinned pnpm version.
