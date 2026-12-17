import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ui/themed-text";
import { useCart } from "@/features/shop/cart-provider";
import { ActionButton, Header, Screen } from "@/features/shop/shop-ui";

export default function CheckoutScreen() {
  const { items, total, clearCart } = useCart();
  const [complete, setComplete] = useState(false);

  function placeOrder() {
    clearCart();
    setComplete(true);
  }

  return (
    <Screen>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <Header title={complete ? "Order placed" : "Checkout"} />
        {complete ? (
          <View style={styles.message}>
            <ThemedText type="subtitle" style={styles.confirmation}>
              Thanks for your order!
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Your order has been confirmed.
            </ThemedText>
            <ActionButton
              title="Back to shop"
              onPress={() => router.replace("/(protected)/(tabs)")}
            />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.message}>
            <ThemedText type="small">Your cart is empty.</ThemedText>
            <ActionButton
              title="Browse products"
              onPress={() => router.replace("/(protected)/(tabs)")}
            />
          </View>
        ) : (
          <View style={styles.checkout}>
            <ThemedText type="smallBold">Order summary</ThemedText>
            {items.map(({ product, quantity }) => (
              <View key={product.id} style={styles.row}>
                <ThemedText type="small" style={styles.productName}>
                  {product.title} × {quantity}
                </ThemedText>
                <ThemedText type="small">
                  ${(product.price * quantity).toFixed(2)}
                </ThemedText>
              </View>
            ))}
            <View style={[styles.row, styles.total]}>
              <ThemedText type="smallBold">Total</ThemedText>
              <ThemedText type="smallBold">${total.toFixed(2)}</ThemedText>
            </View>
            <ThemedText type="small" themeColor="textSecondary">
              Demo checkout · no payment will be collected.
            </ThemedText>
            <ActionButton title="Place order" onPress={placeOrder} />
          </View>
        )}
      </SafeAreaView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  checkout: { gap: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  productName: { flex: 1 },
  total: { borderTopWidth: 1, borderColor: "#e7e9ee", paddingTop: 16 },
  message: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  confirmation: { fontSize: 24, lineHeight: 30 },
});
