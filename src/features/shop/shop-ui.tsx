import { Image } from "expo-image";
import { Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import { PropsWithChildren, ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Product } from "./types";

export const shopColors = {
  accent: "#2563eb",
  muted: "#667085",
  border: "#e7e9ee",
};

export function Screen({ children }: PropsWithChildren) {
  return <ThemedView style={styles.screen}>{children}</ThemedView>;
}

export function Header({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <ThemedText type="subtitle" style={styles.heading}>
        {title}
      </ThemedText>
      {action}
    </View>
  );
}

type CartButtonProps = {
  mode?: "open" | "add";
  itemCount?: number;
  label?: string;
  compact?: boolean;
  onPress?: () => void;
};

export function CartButton({
  mode = "open",
  itemCount = 0,
  label,
  compact = false,
  onPress,
}: CartButtonProps) {
  if (mode === "add") {
    const buttonLabel = label ?? (compact ? "Add" : "Add to cart");
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
        onPress={onPress}
        style={({ pressed }) => [
          styles.addCartButton,
          compact && styles.compactAddCartButton,
          pressed && { opacity: 0.75 },
        ]}
      >
        <SymbolView
          name={{
            ios: "bag.badge.plus",
            android: "add_shopping_cart",
            web: "add_shopping_cart",
          }}
          size={16}
          tintColor="#fff"
        />
        <ThemedText type="smallBold" style={styles.addCartText}>
          {buttonLabel}
        </ThemedText>
      </Pressable>
    );
  }

  return (
    <Link href="/(protected)/cart" asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Shopping cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
        style={({ pressed }) => [
          styles.cartButton,
          pressed && { opacity: 0.7 },
        ]}
      >
        <SymbolView
          name={{ ios: "bag", android: "shopping_cart", web: "shopping_cart" }}
          size={21}
          tintColor={shopColors.accent}
        />
        {itemCount > 0 && (
          <View style={styles.cartBadge}>
            <ThemedText type="smallBold" style={styles.cartBadgeText}>
              {itemCount > 99 ? "99+" : itemCount}
            </ThemedText>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

export function ProductCard({
  product,
  onPress,
  onAddToCart,
}: {
  product: Product;
  onPress: () => void;
  onAddToCart: () => void;
}) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.productDetails,
          pressed && { opacity: 0.8 },
        ]}
      >
        <Image
          source={{ uri: product.image }}
          contentFit="contain"
          style={styles.productImage}
        />
        <View style={styles.cardInfo}>
          <ThemedText type="small" numberOfLines={2}>
            {product.title}
          </ThemedText>
          <ThemedText type="smallBold">${product.price.toFixed(2)}</ThemedText>
          <ThemedText type="small" style={styles.rating}>
            ★ {product.rating.rate} · {product.category}
          </ThemedText>
        </View>
      </Pressable>
      <CartButton mode="add" compact onPress={onAddToCart} />
    </View>
  );
}

export function ActionButton({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        (pressed || disabled) && { opacity: 0.65 },
      ]}
    >
      <ThemedText type="smallBold" style={styles.buttonText}>
        {title}
      </ThemedText>
    </Pressable>
  );
}

export function LoadingState() {
  return (
    <View style={styles.state}>
      <ActivityIndicator size="large" color={shopColors.accent} />
      <ThemedText type="small" themeColor="textSecondary">
        Loading products…
      </ThemedText>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <View style={styles.state}>
      <ThemedText type="smallBold">Couldn’t load products</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {message}
      </ThemedText>
      <ActionButton title="Try again" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  heading: { fontSize: 26, lineHeight: 32 },
  cartButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: shopColors.border,
    borderRadius: 14,
  },
  cartBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: shopColors.accent,
  },
  cartBadgeText: { color: "#fff", fontSize: 10, lineHeight: 14 },
  addCartButton: {
    flexDirection: "row",
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: shopColors.accent,
  },
  compactAddCartButton: {
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  addCartText: { color: "#fff" },
  card: {
    flex: 1,
    minHeight: 265,
    borderWidth: 1,
    borderColor: shopColors.border,
    borderRadius: 14,
    padding: 12,
    margin: 6,
    gap: 10,
  },
  productDetails: { flex: 1, gap: 10 },
  productImage: { width: "100%", height: 125 },
  cardInfo: { gap: 5 },
  rating: { color: shopColors.muted, textTransform: "capitalize" },
  button: {
    backgroundColor: shopColors.accent,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  buttonText: { color: "#fff" },
  state: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 24,
  },
});
