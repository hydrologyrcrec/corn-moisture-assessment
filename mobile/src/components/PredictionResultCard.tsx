import { Image, Text, View } from "react-native";
import { ImagePrediction } from "@/src/types/image";

type Props = {
    item: ImagePrediction;
};

function formatDate(value: string) {
    return new Date(value).toLocaleString();
}

function formatPrediction(value: number | null) {
    if (value === null || value === undefined) return "Not ready";
    return `${value.toFixed(2)}%`;
}

export default function PredictionResultCard({ item }: Props) {
    return (
        <View
            style={{
                flexDirection: "row",
                backgroundColor: "#ffffff",
                borderRadius: 16,
                padding: 12,
                marginBottom: 14,
                shadowColor: "#000",
                shadowOpacity: 0.1,
                shadowRadius: 6,
                elevation: 3,
                gap: 12,
            }}
        >
            <View style={{ width: 120, height: 120, backgroundColor: "#f2f2f2", borderRadius: 12, overflow: "hidden" }}>
                {item.image_url ? (
                    <Image
                        source={{ uri: item.image_url }}
                        style={{ width: "100%", height: "100%" }}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ color: "#777", fontSize: 12 }}>No image</Text>
                    </View>
                )}
            </View>

            <View style={{ flex: 1, justifyContent: "center" }}>
                <Text style={{ fontWeight: "700", fontSize: 16 }}>
                    Image ID:{" "}
                    <Text style={{ fontWeight: "500", fontSize: 16 }}>
                        {item.image_id}
                    </Text>
                </Text>

                <Text style={{ marginTop: 6, fontSize: 12 }}>
                    Date: {formatDate(item.created_at)}
                </Text>

                <Text style={{ marginTop: 4, fontSize: 12 }}>
                    Status: {item.status}
                </Text>

                <Text style={{ marginTop: 4, fontSize: 14, fontWeight: "700" }}>
                    Prediction: {formatPrediction(item.prediction)}
                </Text>
            </View>
        </View>
    );
}