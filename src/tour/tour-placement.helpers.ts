/**
 * 🏛️ EPIC-ONBOARD-003 (Subtask 003.4) | Tour popover placement (pure)
 * --------------------------------------------------------------------------
 * Chooses where the step card sits relative to the spotlighted element:
 * below, above, right, then left — first that fits the viewport — else
 * centred. Horizontal/vertical position is clamped inside the viewport.
 */

export interface RectLike {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

export interface SizeLike {
  readonly width: number;
  readonly height: number;
}

export interface PopoverPosition {
  readonly top: number;
  readonly left: number;
}

export const TOUR_GAP = 12;
export const TOUR_VIEWPORT_MARGIN = 16;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

export function computePopoverPosition(
  target: RectLike | null,
  viewport: SizeLike,
  card: SizeLike
): PopoverPosition {
  const maxLeft = viewport.width - card.width - TOUR_VIEWPORT_MARGIN;
  const maxTop = viewport.height - card.height - TOUR_VIEWPORT_MARGIN;
  const centred: PopoverPosition = {
    top: clamp(
      (viewport.height - card.height) / 2,
      TOUR_VIEWPORT_MARGIN,
      maxTop
    ),
    left: clamp(
      (viewport.width - card.width) / 2,
      TOUR_VIEWPORT_MARGIN,
      maxLeft
    ),
  };
  if (!target) return centred;

  const centreLeft = target.left + target.width / 2 - card.width / 2;
  const centreTop = target.top + target.height / 2 - card.height / 2;
  const below = target.top + target.height + TOUR_GAP;
  const above = target.top - card.height - TOUR_GAP;
  const right = target.left + target.width + TOUR_GAP;
  const left = target.left - card.width - TOUR_GAP;

  if (below + card.height <= viewport.height - TOUR_VIEWPORT_MARGIN) {
    return {
      top: below,
      left: clamp(centreLeft, TOUR_VIEWPORT_MARGIN, maxLeft),
    };
  }
  if (above >= TOUR_VIEWPORT_MARGIN) {
    return {
      top: above,
      left: clamp(centreLeft, TOUR_VIEWPORT_MARGIN, maxLeft),
    };
  }
  if (right + card.width <= viewport.width - TOUR_VIEWPORT_MARGIN) {
    return {
      top: clamp(centreTop, TOUR_VIEWPORT_MARGIN, maxTop),
      left: right,
    };
  }
  if (left >= TOUR_VIEWPORT_MARGIN) {
    return {
      top: clamp(centreTop, TOUR_VIEWPORT_MARGIN, maxTop),
      left,
    };
  }
  return centred;
}

/**
 * Phone layout: the card spans the viewport width and docks to the bottom
 * edge, unless the spotlighted element sits in the lower half (e.g. the fixed
 * mobile create/search dock), in which case it docks to the top so the
 * target is never covered.
 */
export function computeMobileDock(
  target: RectLike | null,
  viewport: SizeLike,
  card: SizeLike
): PopoverPosition {
  const targetCentre = target ? target.top + target.height / 2 : null;
  const dockTop = targetCentre !== null && targetCentre > viewport.height / 2;
  return {
    top: dockTop
      ? TOUR_VIEWPORT_MARGIN
      : Math.max(
          TOUR_VIEWPORT_MARGIN,
          viewport.height - card.height - TOUR_VIEWPORT_MARGIN
        ),
    left: TOUR_VIEWPORT_MARGIN,
  };
}

/** Viewport width below which the mobile dock layout is used. */
export const TOUR_MOBILE_BREAKPOINT = 640;
