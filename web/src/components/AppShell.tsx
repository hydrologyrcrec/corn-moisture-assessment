"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

import Header from "@/src/components/Header";
import FooterNav from "@/src/components/FooterNav";
import UFComplianceFooter from "@/src/components/UFComplianceFooter";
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

  if (!showLayout) {
    return <div className="capture-layout">{children}</div>;
  }

  return (
    <>
      <section className="app-viewport">
        <Header />

        <div className="app-content-scroll">{children}</div>

        <FooterNav />
      </section>

      <UFComplianceFooter />
    </>
  );
}
