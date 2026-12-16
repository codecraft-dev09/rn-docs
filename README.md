# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Authentication

This is a mock authentication flow with two demo accounts. Sign in as a student with **student@example.com** and **demo123**. The admin demo account (**admin@example.com** / **demo123**) is rejected because only students may use the app.

For the step-by-step rebuild plan, see [the Expo SDK 57 auth implementation guide](docs/auth-implementation-guide.md).

### How it works

1. `src/features/auth/auth-api.ts` checks credentials against mock users and returns a user plus a fake token.
2. `src/providers/auth-provider.tsx` enforces the student-only rule, stores the token, and shares the signed-in user with the app.
3. On startup, the provider reads the token, looks up its user in mock data, and restores valid student sessions.
4. `src/app/_layout.tsx` uses Expo Router's `Stack.Protected` to show either the login or app routes.
5. Sign out deletes the token and clears the user; the route guard returns to login.

`src/lib/storage.ts` uses SecureStore on iOS and Android and localStorage on web. Mock data replaces the network calls, while keeping the login, role check, session restoration, and logout flow. If you add a real API call later, use Axios.

### Practice implementing it in an interview

Build it in this order: login screen → fake `login()` function → auth context with `user`, `signIn`, and `signOut` → restore a saved token on startup → protect routes. Explain that client-side route guards control navigation; a real backend must still validate the token and authorize protected data.
