import { excerpt } from "@/lib/post-html";
import { jsonLd } from "@/lib/site";
import { expect, test } from "vitest";

test("excerpt joins paragraph text and skips code and headings", () => {
  expect(
    excerpt(
      `<h2>Título</h2><p>Um <strong>texto</strong> &amp; mais.</p><pre><code>x()</code></pre><p>Fim.</p>`,
    ),
  ).toBe("Um texto & mais. Fim.");
});

test("excerpt cuts long text at a word boundary", () => {
  const result = excerpt(`<p>${"palavra ".repeat(40)}</p>`, 30);
  expect(result).toBe("palavra palavra palavra…");
  expect(result.length).toBeLessThanOrEqual(30);
});

test("jsonLd escapes < so user content cannot close the script tag", () => {
  const json = jsonLd({ headline: "</script><script>alert(1)</script>" });
  expect(json).not.toContain("<");
  expect(JSON.parse(json).headline).toBe("</script><script>alert(1)</script>");
});
