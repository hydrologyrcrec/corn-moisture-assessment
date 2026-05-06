import { useEffect, useState } from "react";
import PredictionResultCard from "@/src/components/PredictionResultCard";
import { fetchLatestResult } from "@/src/services/api/imageApi";
import { ImagePrediction } from "@/src/types/image";
import { ActivityIndicator, Text, View } from "react-native";

export default function ResultsScreen() {
    const [result, setResult] = useState<ImagePrediction | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        async function loadLatestResult() {
            try {
                const data = await fetchLatestResult();
                setResult(data);
            } catch (error) {
                setErrorMessage(error instanceof Error ? error.message : "Something went wrong.");
            } finally {
                setLoading(false);
            }
        }

        loadLatestResult();
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: "#fff", padding: 20, paddingBottom: 100 }}>
            <View style={{ flex: 1  }}>
                {loading && <ActivityIndicator size="large" />}
                {!loading && !result && (
                    <Text style={{ textAlign: "center", color: "#555", marginTop: 20, fontSize: 16 }}> No results found. </Text>
                )}
                {!loading && result && (
                    <PredictionResultCard item={result} />
                )}
            </View>
        </View>
    );
}