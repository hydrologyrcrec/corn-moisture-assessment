"use client";
import { usePathname } from "next/navigation";
import Feature from "./ui/FeatureIcon";
export default function Footer() {
  const pathname = usePathname();
  return (
    <footer className="footer">
      <Feature
        icon="/images/info.png"
        name="Info"
        navigateTo="/"
        isActive={pathname === "/"}
      />
      <Feature
        icon="/images/capture.png"
        name="Capture"
        navigateTo="/capture"
        isActive={pathname === "/capture"}
      />
      <Feature
        icon="/images/results.png"
        name="Results"
        navigateTo="/results"
        isActive={pathname === "/results"}
      />
      <Feature
        icon="/images/settings.png"
        name="Settings"
        navigateTo="/settings"
        isActive={pathname === "/settings" || pathname === "/history"}
      />
    </footer>
  );
}
