import { useEffect, useRef, useState } from "react";
import { Alert, View } from "react-native";
import { Camera, CameraView } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";

import CaptureButton from "./CaptureButton";
import PreviewScreen from "./PreviewScreen";
import CameraTopOverlay from "./CameraTopOverlay";
import GalleryPreviewButton from "./GalleryPreviewButton";

export default function CameraViewComponent() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [hasMediaPermission, setHasMediaPermission] = useState<boolean>(false);
  const [recentPhotoUri, setRecentPhotoUri] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const cameraRef = useRef<CameraView | null>(null);

  // Permissions
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");

      const mediaStatus = await MediaLibrary.requestPermissionsAsync();
      const granted = mediaStatus.status === "granted";
      setHasMediaPermission(granted);

      if (granted) {
        const assets = await MediaLibrary.getAssetsAsync({
          first: 1,
          mediaType: "photo",
          sortBy: [["creationTime", false]],
        });

        if (assets.assets.length > 0) {
          const latestAsset = assets.assets[0];
          const assetInfo = await MediaLibrary.getAssetInfoAsync(latestAsset);
        
          setRecentPhotoUri(assetInfo.localUri ?? latestAsset.uri);
        }
      }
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

      if (!photo?.uri) {
        throw new Error("Photo capture failed.");
      }

      setPhotoUri(photo.uri);
    } catch (e) {
      console.log("Capture error:", e);
      Alert.alert("Capture failed", "Please try taking the photo again.");
    } finally {
      setIsTakingPhoto(false);
    }
  };

  const pickImageFromLibrary = async () => {
    try {
      if (!hasMediaPermission) {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          Alert.alert(
            "Photo access needed",
            "Please allow photo library access to upload an existing image."
          );
          return;
        }

        setHasMediaPermission(true);
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || result.assets.length === 0) {
        return;
      }

      setPhotoUri(result.assets[0].uri);
    } catch (error) {
      console.log("Image picker error:", error);
      Alert.alert("Upload failed", "Could not open your photo library.");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "black" }}>
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        onCameraReady={() => setIsReady(true)}
      />

      <CameraTopOverlay />

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 120,
          backgroundColor: "black",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <GalleryPreviewButton
          previewUri={recentPhotoUri}
          onPress={pickImageFromLibrary}
        />

        <CaptureButton onPress={takePicture} disabled={isTakingPhoto} />
      </View>
    </View>
  );
}