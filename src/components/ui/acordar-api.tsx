"use client";

import { useEffect } from "react";
import { acordarApi } from "@/lib/acordar-api";

/** Sem visual: so aquece a API ao abrir o site. */
export function AcordarApi() {
  useEffect(() => {
    acordarApi();
  }, []);
  return null;
}
