import { AppInfo } from "@/constants/AppConstants";
import { StyleSheet, Text, View } from "react-native";

export default function Header() {
    return (
      <View style={styles.header}>
        <Text style={styles.title}>Corn Moisture Assessment</Text>
      </View>
    );
  }
  
  const styles = StyleSheet.create({
    header: {
      height: 64,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
      backgroundColor: "yellow",
    },
    title: {
      fontSize: 24,
      fontWeight: "700",
      textAlign: "center",
    },
  });