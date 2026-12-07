"use client";

/**
 * EPIC-COMMISSION-003 | Batch 2 (SUBTASK-F) | Thin `DetentText` wrapper
 * FILEPATH: src/components/ui/detent/DetentMorphLabel.component.tsx
 * Rolls short UI labels (`Approve & Next` -> `Saving…` -> `Approved`) on the "snappy" spring. The
 * real text stays in the DOM, so screen readers and selection only ever see plain text. Falls back
 * to a plain span on the server, in jsdom (no `ResizeObserver`) and under `prefers-reduced-motion`.
 */

import { DetentText } from "@hayderkg/detent/text";
import * as React from "react";

/** The "snappy" spring physics shared by every Detent wrapper in the app. */
export const DETENT_SNAPPY_SPRING = {
  stiffness: 420,
  damping: 32,
  mass: 1,
} as const;

/** `true` when the visitor asked for reduced motion (re-evaluated if the preference changes). */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent): void =>
      setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * `true` once the browser can drive a Detent label (client only: starts `false` on the server and
 * in jsdom, which has no `ResizeObserver`). Shared by every Detent wrapper in the app.
 */
export function useDetentSupported(): boolean {
  const [supported, setSupported] = React.useState(false);
  React.useEffect(() => {
    setSupported(
      typeof ResizeObserver !== "undefined" &&
        typeof window.matchMedia === "function" &&
        typeof Range !== "undefined" &&
        typeof Range.prototype.getBoundingClientRect === "function"
    );
  }, []);
  return supported;
}

interface DetentMorphLabelProps {
  children: string;
  className?: string;
}

export function DetentMorphLabel({
  children,
  className,
}: DetentMorphLabelProps): React.ReactElement {
  const reduced = usePrefersReducedMotion();
  const supported = useDetentSupported();

  if (!supported || reduced) {
    return (
      <span className={className} data-testid="detent-morph-label">
        {children}
      </span>
    );
  }
  return (
    <DetentText
      className={className}
      spring={DETENT_SNAPPY_SPRING}
      data-testid="detent-morph-label"
    >
      {children}
    </DetentText>
  );
}
