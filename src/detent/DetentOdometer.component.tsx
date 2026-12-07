"use client";

/**
 * EPIC-VARIOUS-023 | SUBTASK-B | Detent odometer for non-currency distances and counts
 * FILEPATH: src/components/ui/detent/DetentOdometer.component.tsx
 *
 * Thin wrapper over `@hayderkg/detent/number`: the digits of a kilometre figure roll like an
 * odometer when it changes (for example a trip is logged on `/logbook`). The real text stays in the
 * DOM, so screen readers and selection only ever see plain text.
 *
 * STRICT INVARIANT: kilometres and plain counts ONLY. The API deliberately has no `format`,
 * `locales` or currency option, so a Rand value cannot be rendered here: every amount of money in
 * the app stays on `formatZAR()`. Falls back to a plain span on the server, in jsdom (no
 * `ResizeObserver`) and under `prefers-reduced-motion`.
 */

import { DetentNumber } from "@hayderkg/detent/number";
import * as React from "react";

import {
  DETENT_SNAPPY_SPRING,
  useDetentSupported,
  usePrefersReducedMotion,
} from "./DetentMorphLabel.component.js";

/** What the odometer may show. There is intentionally no currency unit. */
export type OdometerUnit = "km" | "count";

const ODOMETER_LOCALE = "en-ZA";

const FORMATS: Readonly<Record<OdometerUnit, Intl.NumberFormatOptions>> = {
  km: { style: "unit", unit: "kilometer", unitDisplay: "short" },
  count: { maximumFractionDigits: 0 },
};

/** Non-finite or negative input shows as zero: an odometer never runs backwards past nothing. */
function sanitise(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** The text an odometer shows at rest (also its no-motion fallback), e.g. `1 234 km`. */
export function formatOdometerValue(
  value: number,
  unit: OdometerUnit = "km"
): string {
  return new Intl.NumberFormat(ODOMETER_LOCALE, FORMATS[unit]).format(
    sanitise(value)
  );
}

interface DetentOdometerProps {
  readonly value: number;
  readonly unit?: OdometerUnit;
  readonly className?: string;
  readonly "data-testid"?: string;
}

export function DetentOdometer({
  value,
  unit = "km",
  className,
  "data-testid": testId = "detent-odometer",
}: DetentOdometerProps): React.ReactElement {
  const reduced = usePrefersReducedMotion();
  const supported = useDetentSupported();

  if (!supported || reduced) {
    return (
      <span className={className} data-testid={testId} data-motion="off">
        {formatOdometerValue(value, unit)}
      </span>
    );
  }
  return (
    <DetentNumber
      className={className}
      value={sanitise(value)}
      locales={ODOMETER_LOCALE}
      format={FORMATS[unit]}
      spring={DETENT_SNAPPY_SPRING}
      data-testid={testId}
      data-motion="on"
    />
  );
}
