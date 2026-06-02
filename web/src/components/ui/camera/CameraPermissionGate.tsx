export default function CameraPermissionGate({
  permission,
}: {
  permission: "granted" | "denied" | "undetermined";
}) {
  if (permission === "granted") return null;
  return (
    <div className="center">
      <h1>Camera permission required</h1>
      <p style={{ fontSize: 16, color: "#475569" }}>
        Please enable camera access in your browser to capture corn images.
      </p>
    </div>
  );
}
