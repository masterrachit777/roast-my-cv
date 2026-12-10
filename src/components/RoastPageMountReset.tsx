"use client";

import { useEffect } from "react";
import { triggerHomeReset } from "@/lib/homeResetStore";

export function RoastPageMountReset() {
  useEffect(() => {
    triggerHomeReset();
  }, []);

  return null;
}
