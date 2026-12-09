import { describe, expect, it } from "vitest";
import { assign, complete, pair, tapInOrder, togglePick } from "./drafts";

describe("tapInOrder", () => {
  it("adds a tapped item as the next one in the order", () => {
    expect(tapInOrder([], 2)).toEqual([2]);
    expect(tapInOrder([2], 0)).toEqual([2, 0]);
  });

  it("takes back a placed item and every item placed after it", () => {
    expect(tapInOrder([2, 0, 1], 0)).toEqual([2]);
    expect(tapInOrder([2, 0, 1], 2)).toEqual([]);
  });
});

describe("togglePick", () => {
  it("adds a choice and keeps the picks in ascending order", () => {
    expect(togglePick([3], 1)).toEqual([1, 3]);
  });

  it("removes a choice that was picked", () => {
    expect(togglePick([1, 3], 3)).toEqual([1]);
  });
});

describe("assign", () => {
  it("puts an item in a group, leaving the other items as they are", () => {
    expect(assign([null, 1, null], 0, 1)).toEqual([1, 1, null]);
    expect(assign([0, 1, null], 0, 1)).toEqual([1, 1, null]);
  });

  it("does not change the list it is given", () => {
    const parts = [null, null];
    assign(parts, 0, 1);
    expect(parts).toEqual([null, null]);
  });
});

describe("pair", () => {
  it("pairs an item with a partner", () => {
    expect(pair([null, null, 0], 1, 2)).toEqual([null, 2, 0]);
  });

  it("gives each partner to one item only, taking it from the item that had it", () => {
    expect(pair([2, null, null], 1, 2)).toEqual([null, 2, null]);
  });
});

describe("complete", () => {
  it("is the answer once every part is set", () => {
    expect(complete([1, 0, 1])).toEqual([1, 0, 1]);
  });

  it("is nothing while a part is missing", () => {
    expect(complete([1, null, 1])).toBeNull();
  });
});
