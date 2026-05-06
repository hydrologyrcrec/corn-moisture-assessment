// import { Stack } from "expo-router";

// export default function RootLayout() {
//   return (
//     <Stack screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="index" />
//       <Stack.Screen name="capture" />
//     </Stack>
//   );
// }

import { Slot } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";

export default function RootLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "yellow" }}>
        <Header />
      </SafeAreaView>

      <View style={{ flex: 1 }}>
        <Slot />
      </View>

      <SafeAreaView edges={["bottom"]} style={{ backgroundColor: "yellow" }}>
        <Footer />
      </SafeAreaView>
    </View>
  );
}