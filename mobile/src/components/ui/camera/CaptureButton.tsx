// import { Pressable, View } from "react-native";

// export default function CaptureButton({
//   onPress,
//   disabled,
// }: {
//   onPress: () => void;
//   disabled: boolean;
// }) {
//   return (
//     <View
//       style={{
//         position: "absolute",
//         bottom: 0,
//         width: "100%",
//         alignItems: "center",
//         backgroundColor: "black",
//         height: 100,
//         justifyContent: "center",
//       }}
//     >
//       <Pressable
//         onPress={onPress}
//         disabled={disabled}
//         style={{
//           width: 70,
//           height: 70,
//           borderRadius: 35,
//           backgroundColor: "white",
//         }}
//       />
//     </View>
//   );
// }

import { Pressable, View, Animated } from "react-native";
import { useRef } from "react";

export default function CaptureButton({
  onPress,
  disabled,
}: {
  onPress: () => void;
  disabled: boolean;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    // Blink animation: white → black → white
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }),
      Animated.timing(anim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: false,
      }),
    ]).start();

    onPress();
  };

  const backgroundColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["white", "black"],
  });

  return (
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
      <Pressable onPress={handlePress} disabled={disabled}>
        <Animated.View
          style={{
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor,
          }}
        />
      </Pressable>
    </View>
  );
}