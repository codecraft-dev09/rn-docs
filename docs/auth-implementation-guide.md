# Build this Expo authentication flow from scratch

This guide follows the organization of the reference guide in `rn-docs`, adapted to this project's Expo SDK 57 / React Native 0.86 setup. The goal is a small interview exercise you can rebuild in about 30–60 minutes.

The finished app has mock student and admin accounts, a persisted token, a student-only rule, a login screen, protected tabs, and sign out. It does not contact a backend.

## Step 0 — Know the target

Expo SDK 57 uses React Native 0.86 and React 19.2.3. Check `package.json` before using Expo APIs, then consult the [SDK 57 docs](https://docs.expo.dev/versions/v57.0.0/) and the [Expo Router authentication guide](https://docs.expo.dev/router/advanced/authentication/).

The important parts of this project's structure are:

```text
src/
├── app/                         Routes and layouts only
│   ├── _layout.tsx              Auth provider + route guards
│   ├── (auth)/login.tsx         Public login screen
│   └── (protected)/             Signed-in screens
│       ├── _layout.tsx
│       └── (tabs)/
│           ├── _layout.tsx
│           ├── index.tsx
│           └── explore.tsx
├── features/auth/auth-api.ts    Mock login and current-user lookup
├── lib/storage.ts               Secure token storage by platform
├── providers/auth-provider.tsx  Shared auth state and actions
├── types/auth.ts                User and context types
├── components/                  Reusable UI
├── constants/                   Shared app constants
└── hooks/                       Shared UI hooks
```

Keep this simple direction in mind: **screen → auth context → mock auth function → storage**. The root layout reads the context and protects the route groups.

## Step 1 — Create an Expo project

```bash
npx create-expo-app@latest play-with-auth --template default
cd play-with-auth
```

Select Expo SDK 57 if the CLI asks which SDK to use. If the generator uses a different SDK, switch the Expo package to this project's SDK 57 version and align the Expo packages:

```bash
npx expo install expo@~57.0.34
npx expo install --fix
```

The default template already includes Expo Router, TypeScript, a `src/` directory, starter screens, reusable components, and assets. Expo SDK 57 is tied to React Native 0.86; do not independently upgrade React Native to a mismatched version. See the [SDK compatibility table](https://docs.expo.dev/versions/).

## Step 2 — Clean up the starter carefully

The current project's scaffolding is the target. Keep its useful folders and root configuration; remove or replace starter content only when it is no longer used.

1. Replace the starter route tree with the `(auth)` and `(protected)` route groups described below. Move any useful tab screens into `(protected)/(tabs)/` before deleting the old route files.
2. Replace starter demo screen content with the login and signed-in screens for this exercise.
3. Keep `app.json`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `assets/`, and reusable components. They are project configuration or app resources, not auth clutter.
4. Remove starter images or components only after checking that no file imports or references them. This project still uses its theme, tab components, and several starter assets.
5. If you do not want AI instruction files in the repository, delete generated `AGENTS.md`, `CLAUDE.md`, or `.claude/` files. They are not required to run the app.

Do not create `ios/` or `android/` by hand. Expo generates native projects when needed; app configuration belongs in `app.json` and config plugins.

## Step 3 — Create only the folders this auth flow needs

From the project root:

```bash
mkdir -p "src/app/(auth)" \
         "src/app/(protected)/(tabs)" \
         src/features/auth \
         src/lib \
         src/providers \
         src/types
```

These are the folders used by the finished flow. The starter already supplies `src/components`, `src/constants`, and `src/hooks`; keep those for shared UI instead of making duplicate folders such as `utils`, `services`, or `common`.

Expo Router treats parenthesized directories as route groups. They organize routes but are omitted from the URL. For example, `(auth)/login` is still the `/login` route.

## Step 4 — Put each file in the right place

| File | Responsibility |
|---|---|
| `src/types/auth.ts` | `AuthUser`, login response, and auth context types |
| `src/features/auth/auth-api.ts` | Checks mock credentials and maps the fake token back to its user |
| `src/lib/storage.ts` | Reads, writes, and deletes a token on native and web |
| `src/providers/auth-provider.tsx` | Owns `user`, `isLoading`, `signIn`, and `signOut` |
| `src/app/_layout.tsx` | Wraps the app with the provider and declares auth route guards |
| `src/app/(auth)/_layout.tsx` | Stack layout for public auth routes |
| `src/app/(auth)/login.tsx` | Email/password form and login error/loading UI |
| `src/app/(protected)/_layout.tsx` | Stack layout for signed-in routes |
| `src/app/(protected)/(tabs)/_layout.tsx` | The signed-in tab navigator |
| `src/app/(protected)/(tabs)/index.tsx` | Home screen showing the user and a sign-out action |

Keep route components and layouts inside `src/app/`. Put auth behavior outside it so it can be explained and reused without mixing it into navigation files.

## Step 5 — Define the smallest auth types

In `src/types/auth.ts`, define a user with the fields this flow needs (`id`, `name`, `email`, and `role`). Define the roles as `student` or `admin`, and define a login response containing that user and a token. The context type exposes:

- `user: AuthUser | null`
- `isLoading: boolean` while the saved session is being read
- `signIn(email, password)`
- `signOut()`

Skip refresh tokens and more account types in the first pass. The student/admin role is included here to demonstrate the difference between authentication (who signed in) and authorization (whether that role may enter the app).

## Step 6 — Make a tiny mock auth API

In `src/features/auth/auth-api.ts`:

1. Define mock student and admin users. Both use `demo123`.
2. Make `login(email, password)` find the email in the mock users and compare the password. Normalize the email with `trim().toLowerCase()`.
3. Throw a readable error when credentials are wrong; otherwise return the matched user with a fake token such as `mock-token:1`.
4. Make `fetchCurrentUser(token)` map a known token back to its user and throw an error for an unknown token. This stands in for the real backend's current-user endpoint.
5. In the provider, allow only the student role. The admin credentials are valid, but the app rejects that account.

This is deliberately a local mock, not secure authentication. The login, current-user lookup, token validation, and role check run against in-memory data. A real app must send credentials to a server and let that server verify the account and role.

### If the exercise includes a real API

There is no HTTP call in this practice app. The mock `login()` and `fetchCurrentUser()` functions preserve the auth flow without a backend. If you replace them with real API calls, use Axios rather than `fetch`. Put the request in the auth API module (or a shared `src/lib/api.ts` if more features need the same configured client). Keep the screen unaware of HTTP details. For example:

```ts
import axios from "axios";

const api = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL });

export async function login(email: string, password: string) {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
}
```

Install Axios with `npm install axios` if needed. The current mock version does not need Axios or an API URL.

## Step 7 — Store the token across app restarts

Install Expo SecureStore using the SDK-aware installer:

```bash
npx expo install expo-secure-store
```

In `src/lib/storage.ts`, keep the platform choice small:

- iOS and Android: use `expo-secure-store` for the token.
- Web: use `localStorage`, because SecureStore is not available on web.

Expose three functions: `getStorageItem`, `setStorageItem`, and `removeStorageItem`. This keeps platform-specific storage out of the auth provider. SecureStore is for small secrets such as tokens; see the [SDK 57 SecureStore docs](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/).

## Step 8 — Put auth state in one React context

In `src/providers/auth-provider.tsx`:

1. Create an `AuthContext` with a `null` default and a `useAuth()` hook that reads it.
2. In `AuthProvider`, initialize `user` to `null` and `isLoading` to `true`.
3. In one startup effect, read the saved token and call `fetchCurrentUser(token)`. Restore the user only if the token is valid and the user is a student. Remove invalid or disallowed sessions. Then set `isLoading` to `false` so routing can start.
4. `signIn` calls `login`, saves the returned token, then updates `user`.
5. `signOut` deletes the saved token, then sets `user` to `null`.

The provider is the single source of auth state. Avoid duplicating `isAuthenticated` in context; derive it from `!!user` where the route guard needs it.

## Step 9 — Protect routes in Expo Router

The root layout at `src/app/_layout.tsx` wraps the navigator with `AuthProvider`. A child component inside the provider calls `useAuth()` and uses:

```tsx
<Stack>
  <Stack.Protected guard={!!user}>
    <Stack.Screen name="(protected)" />
  </Stack.Protected>

  <Stack.Protected guard={!user}>
    <Stack.Screen name="(auth)" />
  </Stack.Protected>
</Stack>
```

Wait until `isLoading` is false before showing the navigator, so the app does not briefly show the login screen while restoring a saved session. The pattern uses Expo Router's [protected routes](https://docs.expo.dev/router/advanced/protected/).

The group layouts are intentionally small: each returns a `Stack`, and the tabs layout returns the app's tab navigator. Route protection is client-side navigation behavior; it does not replace server authorization in a real app.

## Step 10 — Connect the screens

In `src/app/(auth)/login.tsx`:

1. Store email and password in local component state.
2. On submit, reject empty values, clear the old error, and set loading state.
3. Call `signIn` from `useAuth()`.
4. Show a caught error and re-enable the button if login fails.
5. Display both practice accounts: `student@example.com` / `demo123` can sign in; `admin@example.com` / `demo123` is rejected by the student-only rule.

In `src/app/(protected)/(tabs)/index.tsx`, read `user` and `signOut` from `useAuth()`. Show the user's name/email and call `signOut` from a button. The route guard will switch back to login when `user` becomes `null`.

## Step 11 — Run and check the flow

```bash
npx expo start
npx expo lint
npx tsc --noEmit
```

Check these cases manually:

1. A signed-out app opens the login screen.
2. Wrong credentials show an error and stay on login.
3. Student credentials open the protected tabs; admin credentials show an access-denied error.
4. Reloading the app restores a valid student session.
5. Sign out clears the session and returns to login.

## Step 12 — Interview order to remember

If you need to rebuild it without AI, work in this order:

1. Create the Expo project and route folders.
2. Define the user and auth context types.
3. Implement mock `login()` and current-user lookup by token.
4. Add token storage.
5. Build the provider with restore, sign-in, and sign-out.
6. Protect route groups in the root layout.
7. Connect the login and home screens.
8. Walk through wrong password, admin access denial, app restart, and sign-out.

That sequence keeps each step small: the screen calls context, context calls the auth function and storage, and the root layout reacts to context state.

## Expo references

- [SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/)
- [Create Expo app](https://docs.expo.dev/more/create-expo/)
- [Expo Router authentication](https://docs.expo.dev/router/advanced/authentication/)
- [Protected routes](https://docs.expo.dev/router/advanced/protected/)
- [SecureStore for SDK 57](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/)
