import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  return (
    <SafeAreaView
      style={{
        height: "100%",
        width: "100%",
      }}
    >
      <Header></Header>
      <Footer></Footer>
    </SafeAreaView>
  );
}
