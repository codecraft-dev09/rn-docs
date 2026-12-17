import { Image } from "expo-image";
import { router } from "expo-router";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ui/themed-text";
import { useCart } from "@/features/shop/cart-provider";
import {
  ActionButton,
  Header,
  Screen,
  shopColors,
} from "@/features/shop/shop-ui";

export default function CartScreen() {
  const { items, total, updateQuantity } = useCart();
  return (
    <Screen>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <ThemedText type="small" style={{ color: shopColors.accent }}>
            ‹ Continue shopping
          </ThemedText>
        </Pressable>
        <Header title="Your cart" />
        {items.length === 0 ? (
          <View style={styles.empty}>
            <ThemedText type="subtitle" style={styles.emptyTitle}>
              Your cart is empty
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Find something you love in the shop.
            </ThemedText>
            <ActionButton
              title="Browse products"
              onPress={() => router.replace("/(protected)/(tabs)")}
            />
          </View>
        ) : (
          <>
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.product.id)}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <View style={styles.item}>
                  <Image
                    source={{ uri: item.product.image }}
                    contentFit="contain"
                    style={styles.image}
                  />
                  <View style={styles.details}>
                    <ThemedText type="smallBold" numberOfLines={2}>
                      {item.product.title}
                    </ThemedText>
                    <ThemedText type="small">
                      ${item.product.price.toFixed(2)}
                    </ThemedText>
                    <View style={styles.quantity}>
                      <Pressable
                        onPress={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                        style={styles.quantityButton}
                      >
                        <ThemedText type="smallBold">−</ThemedText>
                      </Pressable>
                      <ThemedText type="smallBold">{item.quantity}</ThemedText>
                      <Pressable
                        onPress={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                        style={styles.quantityButton}
                      >
                        <ThemedText type="smallBold">+</ThemedText>
                      </Pressable>
                      <Pressable
                        onPress={() => updateQuantity(item.product.id, 0)}
                      >
                        <ThemedText type="small" style={styles.remove}>
                          Remove
                        </ThemedText>
                      </Pressable>
                    </View>
                  </View>
                </View>
              )}
            />
            <View style={styles.summary}>
              <View style={styles.totalRow}>
                <ThemedText type="small">Subtotal</ThemedText>
                <ThemedText type="smallBold">${total.toFixed(2)}</ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                Shipping and taxes calculated at checkout.
              </ThemedText>
              <ActionButton
                title="Continue to checkout"
                onPress={() => router.push("/(protected)/checkout")}
              />
            </View>
          </>
        )}
      </SafeAreaView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  back: { paddingVertical: 8 },
  list: { paddingBottom: 12 },
  item: {
    flexDirection: "row",
    gap: 14,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#e7e9ee",
  },
  image: { width: 76, height: 86 },
  details: { flex: 1, justifyContent: "center", gap: 8 },
  quantity: { flexDirection: "row", alignItems: "center", gap: 12 },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eef0f4",
  },
  remove: { color: shopColors.accent },
  summary: {
    borderTopWidth: 1,
    borderColor: "#e7e9ee",
    paddingVertical: 16,
    gap: 14,
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  emptyTitle: { fontSize: 24, lineHeight: 30 },
});
