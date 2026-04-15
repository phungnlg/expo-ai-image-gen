import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  Dimensions,
} from "react-native";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useImageStore } from "../store/useImageStore";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IMAGE_HEIGHT = (SCREEN_WIDTH - 40) * 0.5625; // 16:9

export default function ResultScreen() {
  const router = useRouter();
  const { currentResult, reset } = useImageStore();

  const handleShare = useCallback(async () => {
    if (!currentResult) return;

    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert("Sharing Unavailable", "Sharing is not available on this device.");
      return;
    }

    try {
      await Sharing.shareAsync(currentResult.resultUri, {
        mimeType: "image/png",
        dialogTitle: "Share Staged Image",
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert("Share Failed", "Could not share the image.");
    }
  }, [currentResult]);

  const handleDownload = useCallback(async () => {
    if (!currentResult) return;

    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please grant media library access to save images."
      );
      return;
    }

    try {
      await MediaLibrary.saveToLibraryAsync(currentResult.resultUri);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Saved", "Image saved to your photo library.");
    } catch (error) {
      Alert.alert("Save Failed", "Could not save the image.");
    }
  }, [currentResult]);

  const handleNewGeneration = useCallback(() => {
    reset();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace("/");
  }, [reset, router]);

  const handleRegenerate = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.back();
  }, [router]);

  if (!currentResult) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No result available.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/")}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const styleLabel =
    currentResult.style.charAt(0).toUpperCase() + currentResult.style.slice(1);
  const roomLabel = currentResult.roomType
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Original</Text>
      <Image
        source={{ uri: currentResult.sourceUri }}
        style={styles.image}
        resizeMode="cover"
      />

      <Text style={[styles.label, { marginTop: 20 }]}>
        AI Staged - {styleLabel}
      </Text>
      <Image
        source={{ uri: currentResult.resultUri }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.metaRow}>
        <View style={styles.metaChip}>
          <Ionicons name="home-outline" size={14} color="#22D3EE" />
          <Text style={styles.metaText}>{roomLabel}</Text>
        </View>
        <View style={styles.metaChip}>
          <Ionicons name="color-palette-outline" size={14} color="#22D3EE" />
          <Text style={styles.metaText}>{styleLabel}</Text>
        </View>
        <View style={styles.metaChip}>
          <Ionicons name="hardware-chip-outline" size={14} color="#22D3EE" />
          <Text style={styles.metaText}>
            {currentResult.provider === "replicate"
              ? "Replicate"
              : "Stability AI"}
          </Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
          <Ionicons name="share-outline" size={22} color="#F8FAFC" />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handleDownload}>
          <Ionicons name="download-outline" size={22} color="#F8FAFC" />
          <Text style={styles.actionText}>Save</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.regenBtn} onPress={handleRegenerate}>
        <Ionicons name="refresh-outline" size={20} color="#22D3EE" />
        <Text style={styles.regenBtnText}>Try Different Style</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.newBtn} onPress={handleNewGeneration}>
        <Ionicons name="add-circle-outline" size={20} color="#0F172A" />
        <Text style={styles.newBtnText}>New Room Photo</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F172A" },
  content: { padding: 20, paddingBottom: 40 },
  emptyContainer: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: { color: "#94A3B8", fontSize: 16 },
  backBtn: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#1E293B",
    borderRadius: 10,
  },
  backBtnText: { color: "#F8FAFC", fontWeight: "600" },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  image: {
    width: "100%",
    height: IMAGE_HEIGHT,
    borderRadius: 14,
    backgroundColor: "#1E293B",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
    marginBottom: 20,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#1E293B",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  metaText: { color: "#CBD5E1", fontSize: 13, fontWeight: "600" },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1E293B",
    paddingVertical: 14,
    borderRadius: 12,
  },
  actionText: { color: "#F8FAFC", fontSize: 15, fontWeight: "600" },
  regenBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: "#22D3EE",
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  regenBtnText: { color: "#22D3EE", fontSize: 16, fontWeight: "700" },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#22D3EE",
    paddingVertical: 16,
    borderRadius: 14,
  },
  newBtnText: { color: "#0F172A", fontSize: 17, fontWeight: "700" },
});
