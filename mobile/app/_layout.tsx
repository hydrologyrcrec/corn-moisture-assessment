import { Slot, usePathname } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import { useState } from "react";
import AnimatedSplash from "@/src/components/ui/AnimatedSplash";

let hasShownStartupSplash = false;

export default function RootLayout() {
  const pathname = usePathname();
  const hideLayoutRoutes = ["/capture"];
  const showLayout = !hideLayoutRoutes.includes(pathname);
  const [showSplash, setShowSplash] = useState(!hasShownStartupSplash);

  if (showSplash) {
    return (
      <AnimatedSplash
        onComplete={() => {
          hasShownStartupSplash = true;
          setShowSplash(false);
        }}
      />
    );
  }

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