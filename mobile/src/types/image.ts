export type ImagePrediction = {
    image_id: string;
    device_id: string;
    status: string;
    prediction: number | null;
    error_message: string | null;
    created_at: string;
    updated_at: string;
    image_url?: string | null;
};

export type ImageHistoryResponse = {
    images: ImagePrediction[];
};