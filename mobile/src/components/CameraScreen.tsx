// import { useEffect, useRef, useState } from "react";
// import { View, Text, Pressable } from "react-native";
// import { Camera, CameraView } from "expo-camera";

// export default function CameraScreen() {
//   const [hasPermission, setHasPermission] = useState<boolean | null>(null);
//   const cameraRef = useRef<CameraView | null>(null);
//   const [isTakingPhoto, setIsTakingPhoto] = useState(false);
//   const [isReady, setIsReady] = useState(false);

//   // Ask permission
//   useEffect(() => {
//     (async () => {
//       const { status } = await Camera.requestCameraPermissionsAsync();
//       setHasPermission(status === "granted");
//     })();
//   }, []);

//   if (hasPermission === null) return <Text>Requesting permission...</Text>;
//   if (hasPermission === false) return <Text>No access to camera</Text>;

//   // Capture function
//   const takePicture = async () => {
//     if (!cameraRef.current || !isReady || isTakingPhoto) return;
  
//     try {
//       setIsTakingPhoto(true);
//       const photo = await cameraRef.current.takePictureAsync();
//       console.log(photo.uri);
//     } catch (e) {
//       console.log("Capture error:", e);
//     } finally {
//       setIsTakingPhoto(false);
//     }
//   };

//   return (
//     <View style={{ flex: 1 }}>
//         <CameraView
//             ref={cameraRef}
//             style={{ flex: 1 }}
//             onCameraReady={() => setIsReady(true)}
//         />

//         {/* Overlay UI OUTSIDE CameraView */}
//         <Pressable
//             disabled={isTakingPhoto}
//             onPress={takePicture}
//             style={{
//             position: "absolute",
//             bottom: 40,
//             alignSelf: "center",
//             backgroundColor: "white",
//             padding: 20,
//             borderRadius: 50,
//             }}
//         />
//     </View>
//   );
// }

import { useCallback, useRef, useState } from "react";
import { View, Text, Pressable, Linking, Alert } from "react-native";
import { useFocusEffect } from "expo-router";
import { Camera, CameraView } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";

export default function CameraScreen() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [hasGalleryPermission, setHasGalleryPermission] = useState<boolean | null>(null);
  const cameraRef = useRef<CameraView | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useFocusEffect(
    useCallback(() => {
      async function checkPermissions() {
        const cameraPermission = await Camera.getCameraPermissionsAsync();

        if (!cameraPermission.granted && cameraPermission.canAskAgain) {
          const requested = await Camera.requestCameraPermissionsAsync();
          setHasCameraPermission(requested.granted);
        } else {
          setHasCameraPermission(cameraPermission.granted);
        }

        const mediaPermission = await MediaLibrary.getPermissionsAsync(false, ["photo"]);

        if (!mediaPermission.granted && mediaPermission.canAskAgain) {
          const requested = await MediaLibrary.requestPermissionsAsync();
          setHasGalleryPermission(requested.granted);
        } else {
          setHasGalleryPermission(mediaPermission.granted);
        }
      }

      checkPermissions();
    }, [])
  );

  const openSettings = () => {
    Alert.alert(
      "Permission needed",
      "Please enable camera and photo access from Settings.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]
    );
  };

  if (hasCameraPermission === null) {
    return <Text>Checking camera permission...</Text>;
  }

  if (hasCameraPermission === false) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 12 }}>
          Camera access is required
        </Text>
        <Text style={{ textAlign: "center", marginBottom: 20 }}>
          Please allow camera access to capture corn images.
        </Text>
        <Pressable onPress={openSettings}>
          <Text style={{ color: "blue", fontSize: 16 }}>Open Settings</Text>
        </Pressable>
      </View>
    );
  }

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

  const openGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      openSettings();
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      console.log(result.assets[0].uri);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        onCameraReady={() => setIsReady(true)}
      />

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

      <Pressable
        onPress={openGallery}
        style={{
          position: "absolute",
          bottom: 45,
          left: 40,
          backgroundColor: "black",
          borderColor: "#d1d5db",
          borderWidth: 1,
          width: 52,
          height: 52,
          borderRadius: 12,
        }}
      />
    </View>
  );
}