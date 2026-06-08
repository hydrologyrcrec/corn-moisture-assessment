"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

export default function ExampleCaptureCard() {
  const router = useRouter();

  return (
    <section className="example-capture-card">
      <div className="example-capture-top-row">
        <div>
          <h2>Example Capture</h2>
          <p>
            Use this as a reference for distance, lighting, and kernel
            visibility.
          </p>
        </div>

        <button
          type="button"
          className="example-capture-action"
          onClick={() => router.push("/capture")}
        >
          Go to Capture
        </button>
      </div>

      <div className="example-capture-image-frame">
        <Image
          src="/images/example-corn-capture.jpg"
          alt="Example corn capture"
          width={900}
          height={500}
          className="example-capture-image"
          priority
        />
      </div>
    </section>
  );
}
