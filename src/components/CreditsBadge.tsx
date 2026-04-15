import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useImageStore } from "../store/useImageStore";

export function CreditsBadge() {
  const credits = useImageStore((s) => s.credits);

  const isLow = credits <= 3;
  const badgeColor = isLow ? "#EF4444" : "#22D3EE";

  return (
    <View style={[styles.badge, { borderColor: badgeColor }]}>
      <Ionicons
        name={isLow ? "warning-outline" : "sparkles-outline"}
        size={16}
        color={badgeColor}
      />
      <Text style={[styles.text, { color: badgeColor }]}>
        {credits} credit{credits !== 1 ? "s" : ""} remaining
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
  },
  text: {
    fontSize: 13,
    fontWeight: "700",
  },
});
