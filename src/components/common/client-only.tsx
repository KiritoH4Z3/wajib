"use client";

import { useEffect, useState, type ReactNode } from "react";

/** True only after the component has mounted on the client. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** Render children only on the client (avoids localStorage hydration mismatch). */
export function ClientOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const mounted = useMounted();
  return <>{mounted ? children : fallback}</>;
}
