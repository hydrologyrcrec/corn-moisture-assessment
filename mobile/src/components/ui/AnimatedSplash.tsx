import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function AnimatedSplash({
  onComplete,
}: {
  onComplete: () => void;
}) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onComplete();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [onComplete]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Corn MoistureIQ</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "yellow",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "black",
    letterSpacing: 0.5,
  },
});