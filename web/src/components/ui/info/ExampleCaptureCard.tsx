import Image from "next/image";
export default function ExampleCaptureCard() {
  return (
    <div style={{ marginBottom: 16 }}>
      <h2 style={{ fontSize: 16, marginBottom: 8 }}>Example Capture</h2>
      <Image
        src="/images/example-corn-capture.jpg"
        alt="Example corn capture"
        width={900}
        height={500}
        style={{
          width: "100%",
          height: 220,
          objectFit: "cover",
          borderRadius: 16,
          background: "#e5e7eb",
        }}
      />
      <p
        style={{
          marginTop: 8,
          fontSize: 13,
          color: "#64748b",
          lineHeight: "19px",
        }}
      >
        Use this as a reference for distance, lighting, and kernel visibility.
      </p>
    </div>
  );
}
