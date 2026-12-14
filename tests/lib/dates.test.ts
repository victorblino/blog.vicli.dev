import { editedLabel, shortDate } from "@/lib/dates";
import { expect, test } from "vitest";

const now = new Date(2026, 11, 13, 21, 14);
const at = (...args: [number, number, number, number, number]) =>
  new Date(...args).toISOString();

test("edited label", () => {
  expect(editedLabel(at(2026, 11, 13, 21, 14), now)).toBe("editado agora");
  expect(editedLabel(at(2026, 11, 13, 21, 2), now)).toBe("editado há 12 min");
  expect(editedLabel(at(2026, 11, 13, 18, 0), now)).toBe("editado há 3 h");
  expect(editedLabel(at(2026, 11, 12, 23, 0), now)).toBe("editado ontem");
  expect(editedLabel(at(2026, 10, 29, 10, 0), now)).toBe("editado 29 nov");
  expect(editedLabel(at(2025, 10, 29, 10, 0), now)).toBe("editado 29 nov 2025");
});

test("short date", () => {
  expect(shortDate("2026-12-02")).toBe("2 dez");
});
