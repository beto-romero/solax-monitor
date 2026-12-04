import { expect, test } from "vitest";
import { thousands, valueParts } from "./period";

test("a tile's value sets its numbers apart from the words around them", () => {
  expect(valueParts("2,081.1 kWh")).toEqual([
    { text: "2,081.1", unit: false },
    { text: " kWh", unit: true },
  ]);
  expect(valueParts("5 h 30 min")).toEqual([
    { text: "5", unit: false },
    { text: " h ", unit: true },
    { text: "30", unit: false },
    { text: " min", unit: true },
  ]);
  expect(valueParts("30")).toEqual([{ text: "30", unit: false }]);
});

test("a long number shortens to thousands, a short one does not", () => {
  expect(thousands("2,511")).toBe("2.5k");
  expect(thousands("618.2")).toBeNull();
  // Read as the locale writes it: a comma there is the decimal mark.
  expect(thousands("2.511,4", "de-DE")).toBe("2,5k");
  expect(thousands("618,2", "de-DE")).toBeNull();
});
