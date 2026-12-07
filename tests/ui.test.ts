import { describe, expect, it } from "vitest";
import { computePopoverPosition, formatOdometerValue } from "../src/index";

describe("@epicscrum/ui", () => {
  it("formats non-currency odometer values and sanitises negatives", () => {
    expect(formatOdometerValue(1234, "km")).toContain("km");
    expect(formatOdometerValue(-5, "count")).toBe("0");
  });

  it("places tour popover below target when viewport allows, else centred", () => {
    const pos = computePopoverPosition(
      { top: 40, left: 100, width: 120, height: 32 },
      { width: 1280, height: 800 },
      { width: 320, height: 180 }
    );
    expect(pos.top).toBe(84);

    const fallback = computePopoverPosition(
      null,
      { width: 1280, height: 800 },
      { width: 320, height: 180 }
    );
    expect(fallback.left).toBe(480);
  });
});
