export type DeviceBootstrapRequest = {
    device_id: string;
  };
  
  export type DeviceBootstrapResponse = {
    device_id: string;
    is_new_device: boolean;
  };
  
  export type CameraPermissionState = "granted" | "denied" | "undetermined";