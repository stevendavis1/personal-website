# Frontend — React SPA

React 19 single-page application served from S3 via CloudFront.

## Tech Stack

- **React 19** + **React Router 7** (client-side routing)
- **Vite 7** (bundler, dev server, `/api` proxy to backend)
- **TypeScript 5.9** (`strict: true`, `erasableSyntaxOnly: true`)
- **Tailwind CSS v4** (utility-first, configured via `@tailwindcss/vite` plugin — no `tailwind.config.js`)
- **shadcn/ui** (new-york style, neutral theme, oklch colors in `index.css`)
- **TanStack Query 5** (server state / data fetching)
- **react-hook-form 7** + **zod 4** (form state + validation)
- **AWS Amplify v6** (Cognito auth SDK, modular imports from `aws-amplify/auth`)
- **sonner** (toast notifications)
- **lucide-react** (icons)

## Commands

```bash
npm install              # Install dependencies
npm run dev              # Dev server on http://localhost:5173 (proxies /api to :8000)
npx vitest run           # Run all 31 tests
npm run build            # tsc type-check + vite production build → dist/
```

## Deploy

```bash
npm run build
aws s3 sync dist/ s3://stevendavis.click --delete
aws cloudfront create-invalidation --distribution-id E12PF4NAOCXG6J --paths "/*"
```

## Project Structure

```
src/
  App.tsx                ErrorBoundary → QueryClientProvider → AuthProvider → BrowserRouter → Routes
  main.tsx               ReactDOM entry point
  index.css              Tailwind v4 imports + shadcn CSS variables (oklch, neutral theme)
  components/
    ui/                  shadcn/ui components (button, card, input, form, label, textarea, navigation-menu, avatar, sonner)
    layout/              Navbar.tsx, Footer.tsx, Layout.tsx (root layout with Toaster)
    ErrorBoundary.tsx    React error boundary (class component)
    ProtectedRoute.tsx   Redirects unauthenticated users to /login
    RoleRoute.tsx        Shows "Access Denied" if user lacks required Cognito group
  pages/                 HomePage, LoginPage, SignupPage, WelcomePage, FeedbackFormPage, FeedbackListPage, NotFoundPage
  context/               AuthContext.tsx — Amplify session management, JWT payload extraction, Hub listener for OAuth
  hooks/                 useAuth.ts (AuthContext wrapper), useFeedback.ts (TanStack Query hooks for feedback API)
  services/              api.ts (fetch wrapper with Bearer token), auth.ts (Amplify.configure + re-exports)
  types/                 index.ts (User, FeedbackItem, FeedbackCreatePayload, AuthState interfaces)
  lib/                   utils.ts (shadcn cn() helper using clsx + tailwind-merge)
  test/                  setup.ts (imports @testing-library/jest-dom/vitest)
  __tests__/             9 test files, 31 tests total
```

## Routes

| Path | Page | Auth |
|------|------|------|
| `/` | HomePage | Public |
| `/feedback` | FeedbackFormPage | Public |
| `/login` | LoginPage | Public |
| `/signup` | SignupPage | Public |
| `/welcome` | WelcomePage | ProtectedRoute |
| `/feedback/list` | FeedbackListPage | ProtectedRoute + RoleRoute(feedback-viewer) |
| `*` | NotFoundPage | Public |

## Environment Variables

Defined in `.env.development` and `.env.production` (prefixed with `VITE_`):

- `VITE_COGNITO_USER_POOL_ID` — Cognito user pool ID (`us-east-1_KNiA8jR4X`)
- `VITE_COGNITO_CLIENT_ID` — Cognito app client ID (`71o5qv1p4q2b89k665lmljdcte`)
- `VITE_COGNITO_DOMAIN` — Cognito hosted UI domain (production only; omitted in dev/tests to skip OAuth init)
- `VITE_API_BASE_URL` — API base URL (`http://localhost:8000` in dev, empty in prod for relative URLs via CloudFront)

## Key Conventions and Gotchas

### erasableSyntaxOnly

TypeScript parameter properties (`constructor(public x: number)`) are disallowed. Use explicit field declarations and assignments.

### Zod v4 + @hookform/resolvers

Uses `zod` v4 but imports from `"zod"` (not `"zod/v4"`). The resolver import is `@hookform/resolvers/zod`. Avoid `z.email()` shorthand with zodResolver — use `z.string().min(1, "...").email("...")`. For optional-but-valid-if-present email fields: `z.string().email("...").or(z.literal(""))`.

### HTML inputs and Zod

Don't use `type="email"` on inputs when zod handles email validation. jsdom's HTML5 constraint validation interferes with form submission in tests. Use `type="text"` and let zod validate.

### shadcn/ui

When running `npx shadcn@latest add <component>`, verify components land in `src/components/ui/` (CLI sometimes creates a literal `@/` directory). The `sonner.tsx` was rewritten to remove `next-themes` dependency — it imports directly from `"sonner"` with `theme="light"` hardcoded.

### Tailwind CSS v4

Uses `@import "tailwindcss"` in CSS (no `@tailwind` directives). No `tailwind.config.js` — configured via `@tailwindcss/vite` plugin. Theme colors are oklch CSS custom properties in `index.css`.

### Vitest

The `/// <reference types="vitest/config" />` triple-slash directive is required at the top of `vite.config.ts` for TypeScript to recognize the `test` property.

### Amplify v6 Auth

`Amplify.configure()` runs at module load time in `services/auth.ts`. The `auth.ts` config conditionally includes the `loginWith.oauth` block only when `VITE_COGNITO_DOMAIN` is set, so tests (which don't set env vars) skip OAuth initialization. The `AuthContext` uses a Hub listener to detect `signInWithRedirect` events for Google OAuth.

### Test Patterns

Tests mock `@/services/auth` module-wide via `vi.mock()` to prevent Amplify initialization. Each test wraps components in the necessary providers (AuthContext.Provider, BrowserRouter, QueryClientProvider). API calls are mocked via `globalThis.fetch = vi.fn()`.

## Notes

- The `next-themes` package in `package.json` is unused (leftover from shadcn/ui sonner) and can be safely removed.
- The `@/*` path alias is configured in `tsconfig.app.json` and `vite.config.ts`.
