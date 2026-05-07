import { Slot, usePathname } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";

export default function RootLayout() {
  const pathname = usePathname();
  const hideLayoutRoutes = ["/capture"];
  const showLayout = !hideLayoutRoutes.includes(pathname);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {showLayout && (
        <SafeAreaView edges={["top"]} style={{ backgroundColor: "yellow" }}>
          <Header />
        </SafeAreaView>
      )}

      <View style={{ flex: 1 }}>
        <Slot />
      </View>

      {showLayout && (
        <SafeAreaView edges={["bottom"]} style={{ backgroundColor: "yellow" }}>
          <Footer />
        </SafeAreaView>
      )}
    </View>
  );
}