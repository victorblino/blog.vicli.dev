import {
  effectiveSlug,
  hasUnpublishedChanges,
  parseDraft,
  slugFormatError,
  slugify,
  type Draft,
} from "@/lib/drafts";
import { expect, test } from "vitest";

const draft: Draft = {
  title: "Olá, mundo!",
  slug: "",
  tags: ["twitch"],
  coverSrc: null,
  coverAlt: "",
  html: "<p>oi</p>",
};

test("slugify keeps only lowercase ascii, numbers and single hyphens", () => {
  expect(slugify("  Como um mod do Cellbit modera?  ")).toBe(
    "como-um-mod-do-cellbit-modera",
  );
  expect(slugify("Ação & Reação — 2026")).toBe("acao-reacao-2026");
  expect(slugify("!!!")).toBe("");
  expect(slugify("a ".repeat(60)).length).toBeLessThanOrEqual(80);
  expect(slugify("a ".repeat(60)).endsWith("-")).toBe(false);
});

test("slug format errors", () => {
  expect(slugFormatError("meu-post-2")).toBeNull();
  expect(slugFormatError("Meu Post!")).toMatch(/minúsculas/);
  expect(slugFormatError("meu--post")).toMatch(/minúsculas/);
  expect(slugFormatError("-meu-post")).toMatch(/minúsculas/);
  expect(slugFormatError("admin")).toMatch(/reservado/);
});

test("an empty slug follows the title", () => {
  expect(effectiveSlug(draft)).toBe("ola-mundo");
  expect(effectiveSlug({ ...draft, slug: "outro" })).toBe("outro");
});

test("unpublished changes only exist for published posts that differ", () => {
  expect(hasUnpublishedChanges(draft, null)).toBe(false);
  expect(hasUnpublishedChanges(draft, { ...draft })).toBe(false);
  expect(hasUnpublishedChanges(draft, { ...draft, html: "<p>velho</p>" })).toBe(
    true,
  );
  expect(hasUnpublishedChanges(draft, { ...draft, tags: [] })).toBe(true);
  expect(hasUnpublishedChanges(draft, { ...draft, coverAlt: "capa" })).toBe(
    true,
  );
});

test("parseDraft rejects bad input and normalizes tags", () => {
  expect(parseDraft(null)).toBeNull();
  expect(parseDraft({ ...draft, title: 1 })).toBeNull();
  expect(parseDraft({ ...draft, tags: [1] })).toBeNull();
  expect(parseDraft({ ...draft, coverSrc: "javascript:alert(1)" })).toBeNull();
  expect(parseDraft({ ...draft, coverSrc: "//evil.example/x.png" })).toBeNull();
  expect(
    parseDraft({ ...draft, coverSrc: "https://cdn.vicli.dev/blog/a.png" })
      ?.coverSrc,
  ).toBe("https://cdn.vicli.dev/blog/a.png");
  expect(
    parseDraft({ ...draft, tags: [" Twitch ", "twitch", "Live Code", ""] })
      ?.tags,
  ).toEqual(["twitch", "live-code"]);
});
