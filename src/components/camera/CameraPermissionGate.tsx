import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  permission: "granted" | "denied" | "undetermined";
};

export default function CameraPermissionGate({ permission }: Props) {
  if (permission === "granted") return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Camera permission required</Text>
      <Text style={styles.subtitle}>
        Please enable camera access in device settings to capture corn images.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#475569",
  },
});