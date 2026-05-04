import React from "react";
import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";

import AnimatedSplash from "@/src/features/bootstrap/components/AnimatedSplash";
import { useAppBootstrap } from "@/src/features/bootstrap/hooks/useAppBootstrap";
import CameraPermissionGate from "@/src/components/camera/CameraPermissionGate";

export default function Index() {
  const { stage, cameraPermission, deviceId, error, runBootstrap } =
    useAppBootstrap();

  // 1. Splash screen
  if (stage === "splash") {
    return <AnimatedSplash onComplete={runBootstrap} />;
  }

  // 2. Bootstrapping (loading)
  if (stage === "bootstrapping") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.text}>Preparing app...</Text>
      </View>
    );
  }

  // 3. Error state
  if (stage === "error") {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Startup failed</Text>
        <Text style={styles.text}>{error}</Text>
        <Button title="Retry" onPress={runBootstrap} />
      </View>
    );
  }

  // 4. Camera permission gate
  if (cameraPermission !== "granted") {
    return <CameraPermissionGate permission={cameraPermission} />;
  }

  // 5. MAIN APP UI (your original layout)
  return (
    <View style={styles.screen}>
      <SafeAreaView edges={["top"]} style={styles.headerSafe}>
        <Header />
      </SafeAreaView>
  
      <View style={styles.body}>
        <Text style={styles.title}>Corn Moisture Assessment</Text>
        <Text style={styles.text}>Device ID: {deviceId}</Text>
  
        <Button
          title="Go to Capture"
          onPress={() => router.push("/capture")}
        />
      </View>
  
      <SafeAreaView edges={["bottom"]} style={styles.footerSafe}>
        <Footer />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    height: "100%",
    width: "100%",
  },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  center: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
  },
  text: {
    fontSize: 16,
    color: "#334155",
    marginBottom: 16,
    textAlign: "center",
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#B91C1C",
    marginBottom: 12,
  },
  screen: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerSafe: {
    backgroundColor: "yellow",
  },
  footerSafe: {
    backgroundColor: "yellow",
  },
});