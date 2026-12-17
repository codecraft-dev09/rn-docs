# Authentication and shop flow: a step-by-step guide

This guide walks through the authentication and shopping features in this Expo project. It is intended for someone learning the codebase and explains what each folder does, how data moves through the app, and the order to implement the features.

The project uses a mock auth API and a public product API. It demonstrates the app flow, but does not provide production login, payment processing, or order storage.

## 1. Start with the user flow

```text
App opens
  └─ AuthProvider checks the saved token
       ├─ Valid student session → protected Home and Explore tabs
       └─ No valid session       → Login

Home
  └─ Axios loads products → FlatList shows product cards
       ├─ Tap card → fetch product details
       └─ Add to cart → update shared CartContext

Cart
  └─ Change quantities or remove items → updated subtotal
       └─ Checkout → show order summary → demo confirmation

Sign out
  └─ Delete the saved token and clear the user → Login
```

Useful terms:

- **Authentication** checks who signed in.
- **Authorization** decides which screens or actions that user may access.
- A **token** is a value saved to remember a session. The token in this practice app is fake; a real server must issue and validate sessions.
- **Context** is React’s way to share state, such as the signed-in user or cart, across multiple screens.

## 2. Project and folder architecture

```text
src/
├── app/                                  # Expo Router routes and layouts
│   ├── _layout.tsx                       # AuthProvider, theme, route guards
│   ├── (auth)/
│   │   ├── _layout.tsx                   # Signed-out stack
│   │   └── login.tsx                     # Login form
│   └── (protected)/                      # All routes require sign-in
│       ├── _layout.tsx                   # Protected stack + CartProvider
│       ├── (tabs)/
│       │   ├── _layout.tsx               # Home and Explore tab bar
│       │   ├── index.tsx                 # Home product list
│       │   └── explore.tsx               # Explore screen
│       ├── product/[id].tsx              # Product details
│       ├── cart.tsx                      # Cart contents and subtotal
│       └── checkout.tsx                  # Demo order summary/confirmation
├── components/
│   ├── layout/                           # Native and web tab layouts
│   └── ui/                               # Shared themed and starter UI
├── features/
│   ├── auth/auth-api.ts                  # Mock login and session lookup
│   └── shop/
│       ├── cart-provider.tsx             # Shared cart state and actions
│       ├── shop-api.ts                   # Axios product requests
│       ├── shop-ui.tsx                   # Product cards and shop controls
│       └── types.ts                      # Product and cart item types
├── hooks/                                # Theme and color-scheme hooks
├── lib/storage.ts                        # Native/web token storage
├── providers/auth-provider.tsx           # Shared authentication state
├── themes/theme.ts                       # Colors, fonts, and spacing
└── types/auth.ts                         # Auth user, role, and context types
```

The `(auth)` and `(protected)` folder names are Expo Router route groups. Their names organize screens but are not part of the URL. The root layout guards the whole protected group, so Home, Explore, product details, cart, and checkout are only available after authentication.

The corresponding paths are `/login`, `/` for Home, `/explore`, `/product/:id`, `/cart`, and `/checkout`.

Keep route files and navigation layouts in `src/app/`. Put reusable business logic in `src/features/`, shared state in providers, and reusable visual components in `src/components/` or the relevant feature UI module.

## 3. Check the project setup

This repository uses Expo SDK 57, TypeScript, Expo Router, Axios, and Expo SecureStore. Check `package.json` before adding or upgrading dependencies. Expo packages should match the project SDK. If SecureStore is missing in a fresh project, add the SDK-compatible version with:

```bash
npx expo install expo-secure-store
```

Do not upgrade React Native independently of the Expo SDK.

## Part A — Authentication

### 4. Define the authentication types

Start in `src/types/auth.ts`:

- `AuthUser` contains the signed-in user’s ID, name, email, and role.
- `Role` lists the supported roles (`student` and `admin`).
- `LoginResponse` contains a user and token.
- `AuthContextValue` describes the values and functions screens can read from auth context.

Keeping these shapes in one file makes the auth API, provider, and screens agree on the data they exchange.

### 5. Implement the mock auth API

In `src/features/auth/auth-api.ts`, implement two functions:

1. `login(email, password)` normalizes the email, looks up a mock user, and returns the user with a fake token. Throw a clear error when the credentials do not match.
2. `fetchCurrentUser(token)` maps a saved token back to its mock user. Throw when the token is unknown.

The API checks whether the mock credentials match. The provider separately applies the student-only authorization rule. The mock account records live in this file; this guide does not repeat their credentials.

This API is for learning. A real app sends login requests to a backend, and the backend verifies the account and issues a real session. Do not treat a token made by app code as proof of identity.

### 6. Add platform-specific token storage

`src/lib/storage.ts` exports `getStorageItem`, `setStorageItem`, and `removeStorageItem`:

- iOS and Android use Expo SecureStore.
- Web uses `localStorage`, because SecureStore is unavailable there.

The provider calls these helpers instead of handling platform details itself. For a production website, choose the session design with the backend; `localStorage` does not provide the same protection as a secure, HTTP-only cookie.

### 7. Build the authentication context

`src/providers/auth-provider.tsx` is the shared source of truth for the session. It provides:

- `user`: the signed-in user, or `null` when signed out
- `isAuthenticated`: derived from whether `user` exists
- `isLoading`: whether a saved session is still being checked
- `signIn(email, password)` and `signOut()`

On app startup, the provider reads the saved token, calls `fetchCurrentUser`, checks the role, and restores the user if the session is valid. If validation fails, it removes the saved token. It then sets `isLoading` to `false`.

On sign-in, it calls `login`, checks the role, saves the token, and sets `user`. On sign-out, it removes the token and clears `user`.

### 8. Add the root route guards and screen layouts

In `src/app/_layout.tsx`, wrap the navigator with `AuthProvider`. A child navigator can then use the auth context to restrict route groups:

```tsx
<Stack>
  <Stack.Protected guard={isAuthenticated}>
    <Stack.Screen name="(protected)" />
  </Stack.Protected>

  <Stack.Protected guard={!isAuthenticated}>
    <Stack.Screen name="(auth)" />
  </Stack.Protected>
</Stack>
```

Wait until `isLoading` is false before showing the navigation state. This prevents the app from briefly showing Login while it is restoring a saved session.

The auth layout and protected layout each return a stack. The protected layout wraps its stack with `CartProvider`, so the cart is available to the signed-in shop screens.

Expo Router guards control client-side navigation. A production backend must independently authorize private API requests and actions.

### 9. Connect the login form

In `src/app/(auth)/login.tsx`:

1. Store email and password in local component state.
2. Check that both values are present before submitting.
3. Clear the previous error and show a loading state.
4. Call `signIn` from `useAuth()`.
5. If it throws, show the error and re-enable the button.

The login screen does not read tokens or call storage directly. Those responsibilities belong to the provider and storage module.

## Part B — Product list and details

### 10. Define the product and cart item types

In `src/features/shop/types.ts`, define the product fields returned by the API: ID, title, price, description, category, image, and rating. Define a cart item as a product plus its quantity.

These types let the list, details, and cart use the same product shape without passing untyped API data around.

### 11. Put product requests behind an Axios API module

In `src/features/shop/shop-api.ts`:

1. Create one Axios client with the product API base URL and a request timeout.
2. Implement `getProducts()` to request the product collection.
3. Implement `getProduct(id)` to request one product by ID.
4. Type each response with the `Product` type and return `response.data`.

Screens call these functions and handle the result. They do not build request URLs or know Axios details themselves.

### 12. Build the product list with FlatList

The Home screen is `src/app/(protected)/(tabs)/index.tsx`:

1. Keep `products`, `loading`, and `error` in local screen state.
2. Load products when the screen mounts by calling `getProducts()`.
3. While the request is pending, show the loading UI.
4. If it fails, show a friendly message and a retry button that calls the same loader again.
5. When it succeeds, render products with `FlatList`, a stable product ID key, and two columns.
6. On a card tap, navigate to `/product/[id]`. On the card’s Add button, call `addItem(product)` from `useCart()`.

`FlatList` renders visible rows efficiently and supports long lists. `ProductCard` in `shop-ui.tsx` keeps the card layout reusable; its `CartButton` supports both compact Add actions and the cart shortcut.

### 13. Fetch and show one product

`src/app/(protected)/product/[id].tsx` is the details route. Expo Router provides the dynamic `id` through `useLocalSearchParams()`.

1. Read the product ID from the route.
2. Call `getProduct(id)` and keep loading, error, and product state in the screen.
3. Show a loading state while the request is pending and a retry action if it fails.
4. Show the product image, title, category, rating, price, and description when it succeeds.
5. Reuse `CartButton` in add mode to add the product to the cart.

The product list and detail screen each have their own API call and UI state, so either screen can be implemented independently.

## Part C — Cart and checkout

### 14. Manage cart state with Context

`src/features/shop/cart-provider.tsx` owns the shared cart. Its `useCart()` hook exposes the items, item count, subtotal, and actions:

- `addItem(product)` adds a new item or increments the existing quantity.
- `updateQuantity(productId, quantity)` changes a quantity or removes the item when the quantity reaches zero.
- `clearCart()` empties the cart.
- `itemCount` and `total` are calculated from the current items.

Because the provider wraps the protected stack, Home, product details, cart, and checkout all see the same cart. This sample keeps cart state in memory; it resets when the provider is unmounted or the app restarts.

### 15. Show and edit the cart

`src/app/(protected)/cart.tsx` reads from `useCart()` and renders the cart rows with `FlatList`:

1. Display the product image, title, price, and quantity.
2. Use plus and minus buttons to call `updateQuantity`.
3. Use Remove to set the quantity to zero.
4. Calculate the subtotal from the context’s `total` value.
5. Show an empty-cart message when there are no items.
6. Navigate to checkout from the Continue button.

The cart button in the Home and details headers also reads `itemCount`, so its badge stays in sync with the shared state.

### 16. Complete the demo checkout

`src/app/(protected)/checkout.tsx` shows an order summary from the cart items and total. **Place order** clears the cart and shows a confirmation screen.

This is a UI practice flow only. It does not collect shipping details, process a payment, create an order on a server, or persist order history. A real checkout needs backend order creation and payment integration.

## 17. Run and review the whole flow

Start the app:

```bash
npm run start
```

You can review types and lint with:

```bash
npm run lint
npx tsc --noEmit
```

Walk through the app manually:

1. With no valid saved session, Login is shown.
2. Invalid credentials show an error and keep the user signed out.
3. A valid student account opens Home and Explore.
4. A disallowed role is rejected and no session is saved.
5. Restarting the app restores a valid saved session.
6. Home loads the product list; retry works after a request error.
7. Opening a product shows its details; Add updates the cart badge.
8. Add from Home and details, edit quantities in Cart, and confirm the subtotal updates.
9. Checkout shows the order summary, clears the demo cart, and displays confirmation.
10. Sign out clears the session and returns to Login.

## 18. Interview implementation order

Build the features in layers so each part remains explainable:

1. Auth types, mock auth API, and token storage.
2. Auth provider with restore, sign-in, and sign-out.
3. Root provider and protected route groups.
4. Login UI and a protected Home shell.
5. Product types and Axios API functions.
6. Product list with FlatList, loading, error, retry, and navigation.
7. Product details with an ID route and add-to-cart action.
8. Cart Context, quantity controls, subtotal, and empty state.
9. Demo checkout summary and confirmation.

## Official references

- [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/)
- [Expo Router authentication](https://docs.expo.dev/router/advanced/authentication/)
- [Expo Router protected routes](https://docs.expo.dev/router/advanced/protected/)
- [Expo SecureStore for SDK 57](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/)
