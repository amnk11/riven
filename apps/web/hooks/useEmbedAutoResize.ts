"use client";

import { useEffect, useRef } from "react";
import { sendEmbedEvent } from "~/lib/embed/events";
import { EMBED_EVENTS } from "~/lib/embed/types";

export interface UseEmbedAutoResizeOptions {
  containerRef: React.RefObject<HTMLElement | null>;
  formId?: string;
  enabled?: boolean;
}

export function useEmbedAutoResize({
  containerRef,
  formId,
  enabled = true,
}: UseEmbedAutoResizeOptions) {
  const lastHeightRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled || typeof window === "undefined" || window.parent === window) {
      return;
    }

    // Send READY event on mount
    sendEmbedEvent(EMBED_EVENTS.READY, { ready: true }, formId);

    const updateHeight = () => {
      const el = containerRef.current || document.body;
      if (!el) return;

      const currentHeight = Math.ceil(
        containerRef.current
          ? Math.max(containerRef.current.scrollHeight, containerRef.current.offsetHeight)
          : Math.max(document.body.scrollHeight, document.body.offsetHeight)
      );

      // Only send event if height changed significantly
      if (Math.abs(currentHeight - lastHeightRef.current) > 2) {
        lastHeightRef.current = currentHeight;
        sendEmbedEvent(
          EMBED_EVENTS.RESIZE,
          { height: currentHeight },
          formId
        );
      }
    };

    // Initial calculation
    updateHeight();

    // Set up ResizeObserver
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        updateHeight();
      });

      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }
      resizeObserver.observe(document.body);
    }

    // Window resize fallback
    window.addEventListener("resize", updateHeight);

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener("resize", updateHeight);
    };
  }, [containerRef, formId, enabled]);
}
