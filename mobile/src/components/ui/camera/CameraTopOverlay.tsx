import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";

export default function CameraTopOverlay() {
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 90,
        backgroundColor: "black",
        justifyContent: "flex-end",
        paddingHorizontal: 20,
        paddingBottom: 14,
      }}
    >
      <Pressable onPress={() => router.replace("/")}>
        <Text style={{ color: "white", fontSize: 18, fontWeight: "600" }}>
          Cancel
        </Text>
      </Pressable>
    </View>
  );
}