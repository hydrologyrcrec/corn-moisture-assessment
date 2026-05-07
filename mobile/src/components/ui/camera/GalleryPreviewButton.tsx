import { Pressable, View } from "react-native";
import { Image } from "expo-image";

type Props = {
  previewUri: string | null;
  onPress: () => void;
};

export default function GalleryPreviewButton({ previewUri, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        position: "absolute",
        left: 45,
        bottom: 35,
        width: 58,
        height: 58,
        borderRadius: 12,
        overflow: "hidden",
        borderWidth: 1.5,
        borderColor: "#d1d5db",
        backgroundColor: "black",
        zIndex: 10,
      }}
    >
      {previewUri ? (
        <Image
          source={{ uri: previewUri }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
        />
      ) : (
        <View style={{ flex: 1, backgroundColor: "black" }} />
      )}
    </Pressable>
  );
}