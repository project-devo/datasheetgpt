"use client";

import { useEffect } from "react";
import { wakeServer } from "@/lib/api";

/** Pings the free Render API as soon as any page opens, so it is awake by the first question. */
export function WakeServer() {
  useEffect(wakeServer, []);
  return null;
}
