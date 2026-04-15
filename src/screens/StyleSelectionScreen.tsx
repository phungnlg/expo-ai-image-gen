import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  useImageStore,
  StagingStyle,
  RoomType,
  GenerationProvider,
} from "../store/useImageStore";
import { generateStagedImage } from "../services/imageGeneration";
import { CreditsBadge } from "../components/CreditsBadge";

interface StyleOption {
  id: StagingStyle;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}

const STYLES: StyleOption[] = [
  { id: "modern", label: "Modern", icon: "cube-outline", description: "Clean lines, neutral tones" },
  { id: "minimalist", label: "Minimalist", icon: "remove-outline", description: "Sparse, zen-like calm" },
  { id: "luxury", label: "Luxury", icon: "diamond-outline", description: "Premium, opulent finishes" },
  { id: "scandinavian", label: "Scandinavian", icon: "snow-outline", description: "Light wood, hygge warmth" },
  { id: "industrial", label: "Industrial", icon: "construct-outline", description: "Exposed brick, raw textures" },
  { id: "coastal", label: "Coastal", icon: "boat-outline", description: "Ocean-inspired, airy blues" },
  { id: "mid-century", label: "Mid-Century", icon: "ellipse-outline", description: "Retro iconic shapes" },
  { id: "traditional", label: "Traditional", icon: "library-outline", description: "Classic elegance, rich wood" },
];

interface RoomOption {
  id: RoomType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const ROOMS: RoomOption[] = [
  { id: "living-room", label: "Living Room", icon: "tv-outline" },
  { id: "bedroom", label: "Bedroom", icon: "bed-outline" },
  { id: "kitchen", label: "Kitchen", icon: "restaurant-outline" },
  { id: "bathroom", label: "Bathroom", icon: "water-outline" },
  { id: "dining-room", label: "Dining Room", icon: "wine-outline" },
  { id: "office", label: "Office", icon: "desktop-outline" },
];

const PROVIDERS: { id: GenerationProvider; label: string; desc: string }[] = [
  { id: "replicate", label: "Replicate", desc: "ControlNet - better structure preservation" },
  { id: "stability", label: "Stability AI", desc: "SD3 - higher detail rendering" },
];

export default function StyleSelectionScreen() {
  const router = useRouter();
  const {
    sourceImageUri,
    selectedStyle,
    selectedRoomType,
    selectedProvider,
    generationStatus,
    setStyle,
    setRoomType,
    setProvider,
    setGenerationStatus,
    setCurrentResult,
    addGeneratedImage,
    deductCredit,
    setError,
  } = useImageStore();

  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = useCallback(async () => {
    if (!sourceImageUri || !selectedStyle || !selectedRoomType) {
      Alert.alert("Missing Selection", "Please select a style and room type.");
      return;
    }

    if (!deductCredit()) return;

    setIsGenerating(true);
    setGenerationStatus("generating");
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    try {
      const result = await generateStagedImage(
        sourceImageUri,
        selectedStyle,
        selectedRoomType,
        selectedProvider
      );

      setCurrentResult(result);
      addGeneratedImage(result);
      setGenerationStatus("completed");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push("/result");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Generation failed";
      setError(message);
      Alert.alert("Generation Failed", message);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsGenerating(false);
    }
  }, [
    sourceImageUri,
    selectedStyle,
    selectedRoomType,
    selectedProvider,
    deductCredit,
    setGenerationStatus,
    setCurrentResult,
    addGeneratedImage,
    setError,
    router,
  ]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <CreditsBadge />

      <Text style={styles.sectionTitle}>Room Type</Text>
      <View style={styles.grid}>
        {ROOMS.map((room) => (
          <TouchableOpacity
            key={room.id}
            style={[
              styles.roomCard,
              selectedRoomType === room.id && styles.roomCardSelected,
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              setRoomType(room.id);
            }}
          >
            <Ionicons
              name={room.icon}
              size={24}
              color={selectedRoomType === room.id ? "#22D3EE" : "#94A3B8"}
            />
            <Text
              style={[
                styles.roomLabel,
                selectedRoomType === room.id && styles.roomLabelSelected,
              ]}
            >
              {room.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Staging Style</Text>
      <View style={styles.stylesGrid}>
        {STYLES.map((style) => (
          <TouchableOpacity
            key={style.id}
            style={[
              styles.styleCard,
              selectedStyle === style.id && styles.styleCardSelected,
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              setStyle(style.id);
            }}
          >
            <Ionicons
              name={style.icon}
              size={28}
              color={selectedStyle === style.id ? "#22D3EE" : "#64748B"}
            />
            <Text
              style={[
                styles.styleLabel,
                selectedStyle === style.id && styles.styleLabelSelected,
              ]}
            >
              {style.label}
            </Text>
            <Text style={styles.styleDesc}>{style.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>AI Provider</Text>
      {PROVIDERS.map((p) => (
        <TouchableOpacity
          key={p.id}
          style={[
            styles.providerCard,
            selectedProvider === p.id && styles.providerCardSelected,
          ]}
          onPress={() => {
            Haptics.selectionAsync();
            setProvider(p.id);
          }}
        >
          <View style={styles.providerRow}>
            <View
              style={[
                styles.radio,
                selectedProvider === p.id && styles.radioSelected,
              ]}
            >
              {selectedProvider === p.id && <View style={styles.radioDot} />}
            </View>
            <View>
              <Text
                style={[
                  styles.providerLabel,
                  selectedProvider === p.id && styles.providerLabelSelected,
                ]}
              >
                {p.label}
              </Text>
              <Text style={styles.providerDesc}>{p.desc}</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={[
          styles.generateBtn,
          (!selectedStyle || !selectedRoomType || isGenerating) &&
            styles.generateBtnDisabled,
        ]}
        onPress={handleGenerate}
        disabled={!selectedStyle || !selectedRoomType || isGenerating}
      >
        {isGenerating ? (
          <>
            <ActivityIndicator color="#0F172A" size="small" />
            <Text style={styles.generateBtnText}>Generating...</Text>
          </>
        ) : (
          <>
            <Ionicons name="sparkles" size={20} color="#0F172A" />
            <Text style={styles.generateBtnText}>Generate Staged Image</Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F172A" },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#F8FAFC",
    marginTop: 20,
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  roomCard: {
    width: "31%",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#1E293B",
    borderWidth: 2,
    borderColor: "transparent",
  },
  roomCardSelected: {
    borderColor: "#22D3EE",
    backgroundColor: "#0C4A6E",
  },
  roomLabel: { color: "#94A3B8", fontSize: 12, marginTop: 6, fontWeight: "600" },
  roomLabelSelected: { color: "#22D3EE" },
  stylesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  styleCard: {
    width: "48%",
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#1E293B",
    borderWidth: 2,
    borderColor: "transparent",
  },
  styleCardSelected: {
    borderColor: "#22D3EE",
    backgroundColor: "#0C4A6E",
  },
  styleLabel: { color: "#F8FAFC", fontSize: 15, fontWeight: "700", marginTop: 8 },
  styleLabelSelected: { color: "#22D3EE" },
  styleDesc: { color: "#64748B", fontSize: 12, marginTop: 4 },
  providerCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#1E293B",
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  providerCardSelected: {
    borderColor: "#22D3EE",
    backgroundColor: "#0C4A6E",
  },
  providerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#475569",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: { borderColor: "#22D3EE" },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#22D3EE",
  },
  providerLabel: { color: "#F8FAFC", fontSize: 15, fontWeight: "600" },
  providerLabelSelected: { color: "#22D3EE" },
  providerDesc: { color: "#64748B", fontSize: 12, marginTop: 2 },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#22D3EE",
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 24,
  },
  generateBtnDisabled: { opacity: 0.4 },
  generateBtnText: { color: "#0F172A", fontSize: 17, fontWeight: "700" },
});
