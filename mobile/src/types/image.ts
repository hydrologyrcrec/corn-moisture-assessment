export type ImagePrediction = {
    image_id: string;
    device_id: string;
    status: string;
    prediction: number | null;
    error_message: string | null;
    image_desc: string;
    created_at: string;
    updated_at: string;
    image_url?: string | null;
  };
  
  export type ImageHistoryResponse = {
    images: ImagePrediction[];
  };
  
  export type ImageMutationResponse = {
    image_id: string;
    device_id: string;
    image_desc: string;
    message: string;
  };
  
  export type DeleteResponse = {
    deleted_count: number;
    message: string;
  };