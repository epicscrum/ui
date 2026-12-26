# @epicscrum/ui

Shared React UI primitives for the EpicScrum Suite Design Constitution:
[Detent](https://github.com/hayderkg/detent)-backed morphing text and
odometer displays, plus pure tour/onboarding popover placement math.

This package ships ESM and CJS builds with type declarations, and has no
runtime dependencies of its own beyond its peer dependencies.

## Audience

This README is written for both human developers and AI coding agents
integrating this package. Every API listed below is derived directly from
the package's exported source (`src/index.ts` and its re-exports) — nothing
here is aspirational or planned.

## Installation

Install with an **exact pinned version** (no `^`/`~` range) so upgrades are
always a deliberate, reviewed step:

```sh
npm install --save-exact @epicscrum/ui
```

### Peer dependencies

This package declares peer dependencies and does not bundle them. Your
project must provide compatible versions:

| Peer dependency      | Required range |
| --------------------- | -------------- |
| `react`                | `>=18.0.0`      |
| `@hayderkg/detent`     | `>=0.1.0`       |

If `@hayderkg/detent` or the browser environment doesn't support the motion
primitives it needs (no `ResizeObserver`, no `matchMedia`, server-side
rendering, or `prefers-reduced-motion: reduce`), every component in this
package falls back to a plain, static `<span>` with the same formatted text
and `data-testid`. No extra wiring is required to support those cases.

## API catalog

Everything below is exported from the package root (`@epicscrum/ui`).

### `DetentMorphLabel`

```ts
function DetentMorphLabel(props: {
  children: string;
  className?: string;
}): React.ReactElement;
```

Rolls short UI label text (e.g. a button's label changing from `"Save"` to
`"Saving…"` to `"Saved"`) using the `DETENT_SNAPPY_SPRING` physics. The real
text string stays in the DOM, so screen readers and text selection always
see plain text — only the visual presentation animates. Renders a plain
`<span data-testid="detent-morph-label">` when motion isn't supported or the
user prefers reduced motion.

### `DetentOdometer`

```ts
type OdometerUnit = "km" | "count";

function DetentOdometer(props: {
  value: number;
  unit?: OdometerUnit; // default: "km"
  className?: string;
  "data-testid"?: string; // default: "detent-odometer"
}): React.ReactElement;
```

Rolls the digits of a kilometre distance or a plain integer count like a
physical odometer when `value` changes. Formatted with `Intl.NumberFormat`
under the `en-ZA` locale. Non-finite or negative values are sanitised to
`0` — an odometer never runs backwards past nothing.

**Deliberately out of scope:** there is no `format`, `locales`, or currency
option. This component only ever renders kilometres or counts — it must
never be used to render monetary values.

### `formatOdometerValue`

```ts
function formatOdometerValue(value: number, unit?: OdometerUnit): string;
```

The plain-text formatting function `DetentOdometer` uses internally (and
also its no-motion fallback). Useful when you need the exact same formatted
string outside of a React render — e.g. in a test assertion or a non-visual
context.

### `useDetentSupported`

```ts
function useDetentSupported(): boolean;
```

`true` once the browser can drive a Detent animation: requires
`ResizeObserver`, `window.matchMedia`, `Range`, and
`Range.prototype.getBoundingClientRect`. Always `false` on the server and in
`jsdom`-based test environments. Re-evaluated on mount via `useEffect`.

### `usePrefersReducedMotion`

```ts
function usePrefersReducedMotion(): boolean;
```

`true` when the visitor has `prefers-reduced-motion: reduce` set. Tracks
live changes to the media query via a `change` listener, so it updates if
the user toggles the OS setting while the page is open.

### `DETENT_SNAPPY_SPRING`

```ts
const DETENT_SNAPPY_SPRING: {
  readonly stiffness: 420;
  readonly damping: 32;
  readonly mass: 1;
};
```

The shared spring-physics constant used by every Detent-backed component in
this package. Exported so consumers building their own Detent-based
components can reuse the same motion feel.

### `computePopoverPosition`

```ts
interface RectLike {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

interface SizeLike {
  readonly width: number;
  readonly height: number;
}

interface PopoverPosition {
  readonly top: number;
  readonly left: number;
}

function computePopoverPosition(
  target: RectLike | null,
  viewport: SizeLike,
  card: SizeLike
): PopoverPosition;
```

Pure function (no DOM access) that chooses where a tour/onboarding step
card should sit relative to a spotlighted target element. Tries, in order:
below, above, right, then left of the target — picking the first
orientation that fits inside the viewport — and falls back to centering the
card in the viewport if none fit. The cross-axis position is always clamped
to stay within `TOUR_VIEWPORT_MARGIN` of the viewport edges. Pass `target:
null` to force the centred fallback (e.g. before the target element has
mounted).

### `TOUR_GAP` / `TOUR_VIEWPORT_MARGIN`

```ts
const TOUR_GAP: 12; // px gap between the target and the popover card
const TOUR_VIEWPORT_MARGIN: 16; // px minimum clearance from viewport edges
```

The pixel constants `computePopoverPosition` is built on. Exported so
callers can replicate or test against the exact same spacing.

## Verification

Run these from the package root to verify a checkout builds and behaves
correctly:

```sh
npm run typecheck   # tsc --noEmit
npm test            # vitest run
npm run build       # emits dist/esm, dist/cjs, dist/types
npm run smoke       # imports the built ESM bundle to catch resolution errors
```

All four are also run together via `npm run prepublishOnly` before any
publish.

## Choosing this package

For guidance on when to add this package as a dependency versus building a
one-off component, see the EpicScrum
[package selection guide](https://github.com/epicscrum/EpicScrum/blob/main/docs/package-selection-guide.md).
