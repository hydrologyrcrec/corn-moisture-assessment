"use client";
import { useRouter } from "next/navigation";
import InfoSection from "./ui/info/InfoSection";
import InstructionList from "./ui/info/InstructionList";
import ExampleCaptureCard from "./ui/info/ExampleCaptureCard";
const beforeCaptureItems = [
  "Break the corn ear from the middle to expose the kernels clearly.",
  "Hold the phone approximately 25 cm (10 inches) away from the corn ear.",
  "Ensure the kernels are clearly visible and in focus.",
  "Capture the image under good lighting conditions.",
  "Avoid shadows, blur, or obstructed views.",
];
const howToUseItems = [
  "Prepare the corn ear by breaking it from the center.",
  "Press the Capture button.",
  "Align the exposed kernels within the camera frame.",
  "Keep a steady distance of about 25 cm.",
  "Capture the image for moisture prediction.",
];
export default function InfoScreenContent() {
  const router = useRouter();
  return (
    <main className="info-page">
      <div style={{ marginBottom: 18 }}>
        <h1 className="info-title">Corn Moisture Prediction Guide</h1>
        <p className="info-subtitle">
          This app estimates corn moisture content from captured corn ear images
          to support harvest and silage management decisions.
        </p>
      </div>
      <ExampleCaptureCard />
      <InfoSection title="Before Capturing the Image">
        <InstructionList items={beforeCaptureItems} />
      </InfoSection>
      <InfoSection title="How to Use">
        <InstructionList items={howToUseItems} />
      </InfoSection>
      <button
        className="primary-button"
        onClick={() => router.push("/capture")}
      >
        Go to Capture
      </button>
    </main>
  );
}
