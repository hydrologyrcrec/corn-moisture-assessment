import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { Camera, CameraView } from "expo-camera";

export default function CameraScreen() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const cameraRef = useRef<CameraView | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Ask permission
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  if (hasPermission === null) return <Text>Requesting permission...</Text>;
  if (hasPermission === false) return <Text>No access to camera</Text>;

  // Capture function
  const takePicture = async () => {
    if (!cameraRef.current || !isReady || isTakingPhoto) return;
  
    try {
      setIsTakingPhoto(true);
      const photo = await cameraRef.current.takePictureAsync();
      console.log(photo.uri);
    } catch (e) {
      console.log("Capture error:", e);
    } finally {
      setIsTakingPhoto(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
        <CameraView
            ref={cameraRef}
            style={{ flex: 1 }}
            onCameraReady={() => setIsReady(true)}
        />

        {/* Overlay UI OUTSIDE CameraView */}
        <Pressable
            disabled={isTakingPhoto}
            onPress={takePicture}
            style={{
            position: "absolute",
            bottom: 40,
            alignSelf: "center",
            backgroundColor: "white",
            padding: 20,
            borderRadius: 50,
            }}
        />
    </View>
  );
}