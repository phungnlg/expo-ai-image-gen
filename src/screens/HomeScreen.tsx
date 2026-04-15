import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useImageStore } from "../store/useImageStore";
import { CreditsBadge } from "../components/CreditsBadge";

export default function HomeScreen() {
  const router = useRouter();
  const { sourceImageUri, setSourceImage, clearSourceImage, credits } =
    useImageStore();

  const pickImage = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please grant photo library access to select room photos."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSourceImage(result.assets[0].uri);
    }
  }, [setSourceImage]);

  const takePhoto = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please grant camera access to capture room photos."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSourceImage(result.assets[0].uri);
    }
  }, [setSourceImage]);

  const handleContinue = useCallback(() => {
    if (!sourceImageUri) {
      Alert.alert("No Image", "Please select or capture a room photo first.");
      return;
    }
    if (credits <= 0) {
      Alert.alert("No Credits", "You have no credits remaining.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/style-selection");
  }, [sourceImageUri, credits, router]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <CreditsBadge />

      <Text style={styles.title}>Virtual Room Staging</Text>
      <Text style={styles.subtitle}>
        Upload an empty room photo and let AI furnish it with stunning interior
        designs for your real estate listings.
      </Text>

      {sourceImageUri ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: sourceImageUri }} style={styles.preview} />
          <TouchableOpacity style={styles.removeBtn} onPress={clearSourceImage}>
            <Ionicons name="close-circle" size={28} color="#EF4444" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="image-outline" size={64} color="#475569" />
          <Text style={styles.placeholderText}>No room photo selected</Text>
        </View>
      )}

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
          <Ionicons name="images-outline" size={22} color="#F8FAFC" />
          <Text style={styles.uploadBtnText}>Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.uploadBtn} onPress={takePhoto}>
          <Ionicons name="camera-outline" size={22} color="#F8FAFC" />
          <Text style={styles.uploadBtnText}>Camera</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[
          styles.continueBtn,
          !sourceImageUri && styles.continueBtnDisabled,
        ]}
        onPress={handleContinue}
        disabled={!sourceImageUri}
      >
        <Text style={styles.continueBtnText}>Choose Staging Style</Text>
        <Ionicons name="arrow-forward" size={20} color="#0F172A" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#F8FAFC",
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#94A3B8",
    lineHeight: 22,
    marginBottom: 24,
  },
  previewContainer: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 20,
    position: "relative",
  },
  preview: {
    width: "100%",
    height: 220,
    borderRadius: 16,
  },
  removeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    borderRadius: 14,
  },
  placeholder: {
    height: 220,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#1E293B",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    backgroundColor: "#0F172A",
  },
  placeholderText: {
    color: "#475569",
    marginTop: 12,
    fontSize: 15,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  uploadBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1E293B",
    paddingVertical: 14,
    borderRadius: 12,
  },
  uploadBtnText: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "600",
  },
  continueBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#22D3EE",
    paddingVertical: 16,
    borderRadius: 14,
  },
  continueBtnDisabled: {
    opacity: 0.4,
  },
  continueBtnText: {
    color: "#0F172A",
    fontSize: 17,
    fontWeight: "700",
  },
});
