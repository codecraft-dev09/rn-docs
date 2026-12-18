import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useSWR from "swr";

import { ThemedText } from "@/components/ui/themed-text";
import { useCart } from "@/features/shop/cart-provider";
import { getProduct } from "@/features/shop/shop-api";
import { CartButton, ErrorState, LoadingState, Screen, shopColors } from "@/features/shop/shop-ui";

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addItem, itemCount } = useCart();
  const {
    data: product,
    error,
    isLoading,
    mutate,
  } = useSWR(id ? ["product", id] : null, () => getProduct(Number(id)));

  return <Screen><SafeAreaView edges={["top"]} style={styles.safeArea}>
    <View style={styles.topRow}>
      <Pressable onPress={() => router.back()}><ThemedText type="small" style={{ color: shopColors.accent }}>‹  Back</ThemedText></Pressable>
      <CartButton itemCount={itemCount} />
    </View>
    {isLoading ? <LoadingState /> : error ? <ErrorState message="We couldn’t retrieve this item. Please try again." onRetry={() => void mutate()} /> : product && (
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
