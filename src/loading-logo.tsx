"use client";

import { useEffect, useRef } from "react";
import "./loading-logo.css";

// Play the entrance during the browser storage read. Only the ambient light repeats
// if the request is slow. Cached responses still get one complete stroke.
export function LoadingLogo({
  ready,
  onFinish,
}: {
  ready: boolean;
  onFinish: (done: boolean) => void;
}) {
  const mark = useRef<HTMLImageElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const image = mark.current;
    const screen = layer.current;
    if (!ready || !image || !screen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onFinish(true);
      return;
    }

    let active = true;
    let fade: Animation | undefined;
    async function reveal() {
      // If the animation finished before hydration, there is no extra delay.
      const entrance = image?.getAnimations?.() ?? [];
      await Promise.allSettled(entrance.map((a) => a.finished));
      if (!active) return;
      fade = screen?.animate?.([{ opacity: 1 }, { opacity: 0 }], {
        duration: 210,
        easing: "ease-out",
        fill: "forwards",
      });
      await fade?.finished.catch(() => {});
      if (active) onFinish(true);
    }
    void reveal();
    return () => {
      active = false;
      fade?.cancel();
    };
  }, [ready, onFinish]);

  return (
    <div
      ref={layer}
      className="vybe-launch"
      role="status"
      aria-label="Loading VYBE"
    >
      <img
        ref={mark}
        alt=""
        src="./vybe-loading.svg"
        fetchPriority="high"
        width="360"
        height="360"
        onError={() => onFinish(true)}
      />
    </div>
  );
}
