import { View, Image, Pressable, Text } from "react-native";

export default function PreviewScreen({
  photoUri,
  onRetake,
  onUse,
}: {
  photoUri: string;
  onRetake: () => void;
  onUse: () => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Image source={{ uri: photoUri }} style={{ flex: 1 }} />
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
      {/* Retake */}
      <Pressable onPress={onRetake} style={{ position: "absolute", bottom: 40, left: 40 }}>
        <Text style={{ color: "white", fontSize: 20 }}>Retake</Text>
      </Pressable>

      {/* Use */}
      <Pressable onPress={onUse} style={{ position: "absolute", bottom: 40, right: 40 }}>
        <Text style={{ color: "white", fontSize: 20 }}>Use</Text>
      </Pressable>
    </View>
    </View>
  );
}