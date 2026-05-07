import { useState } from "react";
import { View, Image, Pressable, Text, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { uploadImageForPrediction } from "@/src/services/api/imageApi";
import CameraTopOverlay from "./CameraTopOverlay";

export default function PreviewScreen({
  photoUri,
  onRetake,
  onUse,
}: {
  photoUri: string;
  onRetake: () => void;
  onUse: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleUsePhoto() {
    if (uploading) return;

    try {
      setUploading(true);
      setErrorMessage(null);
      await uploadImageForPrediction(photoUri);
      onUse();
      router.push("/results");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to upload image."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: "black" }}>
      <Image
        source={{ uri: photoUri }}
        style={{ flex: 1 }}
        resizeMode="contain"
      />

      <CameraTopOverlay />

      {errorMessage && (
        <View
          style={{
            position: "absolute",
            top: 60,
            left: 20,
            right: 20,
            backgroundColor: "#fee2e2",
            padding: 12,
            borderRadius: 10,
          }}
        >
          <Text style={{ color: "#991b1b", textAlign: "center" }}>
            {errorMessage}
          </Text>
        </View>
      )}

      <View
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          alignItems: "center",
          backgroundColor: "black",
          height: 100,
          justifyContent: "center",
        }}
      >
        <Pressable
          onPress={onRetake}
          disabled={uploading}
          style={{ position: "absolute", bottom: 40, left: 40 }}
        >
          <Text style={{ color: "white", fontSize: 20 }}>Retake</Text>
        </Pressable>

        <Pressable
          onPress={handleUsePhoto}
          disabled={uploading}
          style={{ position: "absolute", bottom: 40, right: 40 }}
        >
          {uploading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={{ color: "white", fontSize: 20 }}>Use</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}