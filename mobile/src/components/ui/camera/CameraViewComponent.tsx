import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Camera, CameraView } from "expo-camera";
import CaptureButton from "./CaptureButton";
import PreviewScreen from "./PreviewScreen";

export default function CameraViewComponent() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const cameraRef = useRef<CameraView | null>(null);

  // Permissions
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  // Preview mode
  if (photoUri) {
    return (
      <PreviewScreen
        photoUri={photoUri}
        onRetake={() => setPhotoUri(null)}
        onUse={() => {
          console.log("Use photo:", photoUri);
        }}
      />
    );
  }

  // Permission states
  if (hasPermission === null || hasPermission === false) return null;

  // Capture logic
  const takePicture = async () => {
    if (!cameraRef.current || !isReady || isTakingPhoto) return;
    try {
      setIsTakingPhoto(true);
      const photo = await cameraRef.current.takePictureAsync();
      setPhotoUri(photo.uri);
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

      <CaptureButton onPress={takePicture} disabled={isTakingPhoto} />
    </View>
  );
}