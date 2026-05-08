import { Text, View } from "react-native";

export default function InfoSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 10 }}>
        {title}
      </Text>

      {children}
    </View>
  );
}