import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ui/themed-text";
import { useCart } from "@/features/shop/cart-provider";
import { getProducts } from "@/features/shop/shop-api";
import {
  CartButton,
  ErrorState,
  Header,
  LoadingState,
  ProductCard,
  Screen,
  shopColors,
} from "@/features/shop/shop-ui";
import { Product } from "@/features/shop/types";
import { useAuth } from "@/providers/auth-provider";

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const { itemCount, addItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const retryProducts = async () => {
    setLoading(true);
    setError("");
    try {
      setProducts(await getProducts());
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    async function loadProducts() {
      try {
        const result = await getProducts();
        if (isActive) setProducts(result);
      } catch {
        if (isActive) setError("Check your connection and try again.");
      } finally {
        if (isActive) setLoading(false);
      }
    }

    void loadProducts();
    return () => {
      isActive = false;
    };
  }, []);

  return (
    <Screen>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <Header title="Shop" action={<CartButton itemCount={itemCount} />} />
        <View style={styles.welcomeRow}>
          <ThemedText type="small" themeColor="textSecondary">
            Welcome, {user?.name ?? "shopper"}
          </ThemedText>
          <Pressable onPress={signOut}>
            <ThemedText type="small" style={{ color: shopColors.accent }}>
              Sign out
            </ThemedText>
          </Pressable>
        </View>
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={retryProducts} />
        ) : (
          <FlatList
            data={products}
            numColumns={2}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() => router.push(`/(protected)/product/${item.id}`)}
                onAddToCart={() => addItem(item)}
              />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  welcomeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  list: { paddingBottom: 24 },
});
