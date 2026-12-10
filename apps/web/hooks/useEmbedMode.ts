"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

export function useEmbedMode(forcedEmbedMode?: boolean): boolean {
  const searchParams = useSearchParams();

  return useMemo(() => {
    if (typeof forcedEmbedMode === "boolean") return forcedEmbedMode;
    if (!searchParams) return false;
    return searchParams.get("embed") === "true";
  }, [searchParams, forcedEmbedMode]);
}
