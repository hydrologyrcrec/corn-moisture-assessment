import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import PredictionResultCard from "@/src/components/PredictionResultCard";
import { fetchPredictionHistory } from "@/src/services/api/imageApi";
import { ImagePrediction } from "@/src/types/image";

export default function HistoryScreen() {
    const [history, setHistory] = useState<ImagePrediction[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        async function loadHistory() {
            try {
                const data = await fetchPredictionHistory();
                setHistory(data);
            } catch (error) {
                setErrorMessage(error instanceof Error ? error.message : "Something went wrong.");
            } finally {
                setLoading(false);
            }
        }

        loadHistory();
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: "#fff", paddingHorizontal: 12, paddingBottom: 100 }}>
            <View style={{ flex: 1 }}>
                {loading && <ActivityIndicator size="large" />}
                {!loading && errorMessage && (
                    <Text style={{ color: "red", fontSize: 16 }}>{errorMessage}</Text>
                )}
                {!loading && !errorMessage && (
                    <FlatList
                        data={history}
                        keyExtractor={(item) => item.image_id}
                        renderItem={({ item }) => <PredictionResultCard item={item} />}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                            paddingTop: 16,
                            paddingHorizontal: 8,
                            paddingBottom: 120,
                        }}
                        ListEmptyComponent={
                            <Text style={{ textAlign: "center", color: "#555", marginTop: 20, fontSize: 16 }}>
                                No history found.
                            </Text>
                        }
                    />
                )}
            </View>
        </View>
    );
}