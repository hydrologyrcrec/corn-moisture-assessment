"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import AnimatedSplash from "@/src/components/ui/AnimatedSplash";

let hasShownStartupSplash = false;

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const showLayout = pathname !== "/capture";

  const [showSplash, setShowSplash] = useState(!hasShownStartupSplash);

  if (showSplash) {
    return (
      <AnimatedSplash
        onComplete={() => {
          hasShownStartupSplash = true;
          setShowSplash(false);
        }}
      />
    );
  }

  return (
    <div className={`app-shell ${showLayout ? "" : "capture-layout"}`}>
      {showLayout && <Header />}
      {children}
      {showLayout && <Footer />}
    </div>
  );
}
