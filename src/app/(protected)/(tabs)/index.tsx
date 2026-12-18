import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useSWR from "swr";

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
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/providers/auth-provider";

export default function HomeScreen() {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const { itemCount, addItem } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const {
    data: products,
    error,
    isLoading,
    mutate,
  } = useSWR("products", getProducts);

  useEffect(() => {
    const timeout = setTimeout(
      () => setDebouncedQuery(query.trim().toLowerCase()),
      500,
    );
    return () => clearTimeout(timeout);
  }, [query]);

  const visibleProducts = (products ?? []).filter((product) =>
    `${product.title} ${product.category}`
      .toLowerCase()
      .includes(debouncedQuery),
  );

  function toggleSearch() {
    if (searchOpen) {
      setQuery("");
      setDebouncedQuery("");
    }
    setSearchOpen(!searchOpen);
  }

  return (
    <Screen>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <Header
          title="Shop"
          action={
            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  searchOpen ? "Close search" : "Search products"
                }
                onPress={toggleSearch}
                style={styles.searchButton}
              >
                <SymbolView
                  name={{
                    ios: searchOpen ? "xmark" : "magnifyingglass",
                    android: searchOpen ? "close" : "search",
                    web: searchOpen ? "close" : "search",
                  }}
                  size={20}
                  tintColor={shopColors.accent}
                />
              </Pressable>
              <CartButton itemCount={itemCount} />
            </View>
          }
        />
        {searchOpen && (
          <TextInput
            autoFocus
            accessibilityLabel="Search products"
            onChangeText={setQuery}
            placeholder="Search products"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="search"
            style={[
              styles.searchInput,
              { backgroundColor: theme.backgroundElement, color: theme.text },
            ]}
            value={query}
          />
        )}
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

        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState
            message="Check your connection and try again."
            onRetry={() => void mutate()}
          />
        ) : (
          <FlatList
            data={visibleProducts}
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
            ListEmptyComponent={
              <ThemedText style={styles.emptyText} themeColor="textSecondary">
                {debouncedQuery
                  ? "No products match your search."
                  : "No products found."}
              </ThemedText>
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: shopColors.border,
    borderRadius: 14,
  },
  searchInput: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: shopColors.border,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  welcomeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  list: { paddingBottom: 24 },
  emptyText: { textAlign: "center", paddingVertical: 32 },
});
