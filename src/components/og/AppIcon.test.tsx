import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppIcon, type AppIconShape } from "./AppIcon";

const SIDE = 512;

/** The icon's outer box and its four squares, as satori would lay them out from inline styles. */
function drawIcon(shape: AppIconShape) {
  const { container } = render(<AppIcon size={SIDE} shape={shape} />);
  const icon = container.firstElementChild as HTMLElement;
  const squares = [...icon.querySelectorAll<HTMLElement>(":scope > div > div")];
  return { icon, squares, stars: icon.querySelectorAll("svg") };
}

describe("AppIcon", () => {
  it("draws a finished day's four squares, two by two, with the bonus star", () => {
    const { icon, squares, stars } = drawIcon("rounded");
    expect(icon.children).toHaveLength(2);
    expect(squares).toHaveLength(4);
    expect(stars).toHaveLength(1);
  });

  it("rounds its own corners only where the system doesn't", () => {
    expect(drawIcon("rounded").icon.style.borderRadius).not.toBe("0px");
    expect(drawIcon("iphone").icon.style.borderRadius).toBe("0px");
    expect(drawIcon("maskable").icon.style.borderRadius).toBe("0px");
  });

  it("keeps a maskable icon's squares inside the circle Android may cut it to", () => {
    const { icon, squares } = drawIcon("maskable");
    const square = parseFloat(squares[0].style.width);
    const span = 2 * square + parseFloat(icon.style.gap);
    expect(span * Math.SQRT2).toBeLessThanOrEqual(0.8 * SIDE);
  });
});
