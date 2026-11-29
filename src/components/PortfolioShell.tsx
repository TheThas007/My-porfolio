"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import ScrollProgress from "@/components/ScrollProgress";
import MobileBottomNav from "@/components/navigation/MobileBottomNav";
import AskThaszWidget from "@/components/ask-thasz/AskThaszWidget";

function PortfolioShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isDriveMode = pathname?.startsWith("/drive");

  if (isDriveMode) {
    return <>{children}</>;
  }

  return (
    <SmoothScrollProvider>
      <ScrollProgress />
      {children}
      <MobileBottomNav />
      <AskThaszWidget />
    </SmoothScrollProvider>
  );
}

export default function PortfolioShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <PortfolioShellInner>{children}</PortfolioShellInner>
    </Suspense>
  );
}
