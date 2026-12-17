import { Stack } from "expo-router";

import { CartProvider } from "@/features/shop/cart-provider";

export default function ProtectedLayout() {
  return (
    <CartProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </CartProvider>
  );
}
