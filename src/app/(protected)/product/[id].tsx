import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ui/themed-text";
import { useCart } from "@/features/shop/cart-provider";
import { getProduct } from "@/features/shop/shop-api";
import { CartButton, ErrorState, LoadingState, Screen, shopColors } from "@/features/shop/shop-ui";
import { Product } from "@/features/shop/types";

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addItem, itemCount } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try { setProduct(await getProduct(Number(id))); }
    catch { setError("We couldn’t retrieve this item. Please try again."); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { void loadProduct(); }, [loadProduct]);

  return <Screen><SafeAreaView edges={["top"]} style={styles.safeArea}>
    <View style={styles.topRow}>
      <Pressable onPress={() => router.back()}><ThemedText type="small" style={{ color: shopColors.accent }}>‹  Back</ThemedText></Pressable>
      <CartButton itemCount={itemCount} />
    </View>
    {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void loadProduct()} /> : product && (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Image source={{ uri: product.image }} contentFit="contain" style={styles.image} />
        <ThemedText type="small" themeColor="textSecondary" style={styles.category}>{product.category}</ThemedText>
        <ThemedText type="subtitle" style={styles.title}>{product.title}</ThemedText>
        <ThemedText type="small" style={styles.rating}>★ {product.rating.rate} · {product.rating.count} reviews</ThemedText>
        <ThemedText type="subtitle" style={styles.price}>${product.price.toFixed(2)}</ThemedText>
        <ThemedText type="default" themeColor="textSecondary">{product.description}</ThemedText>
        <CartButton mode="add" label="Add to cart" onPress={() => addItem(product)} />
      </ScrollView>
    )}
  </SafeAreaView></Screen>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10 },
  content: { gap: 16, paddingBottom: 24 },
  image: { width: "100%", height: 260, marginVertical: 10 },
  category: { textTransform: "capitalize" },
  title: { fontSize: 24, lineHeight: 30 },
  rating: { color: shopColors.muted },
  price: { fontSize: 26, lineHeight: 32, color: shopColors.accent },
});
