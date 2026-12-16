import { sanitizeHtml } from "@/lib/sanitize";
import { expect, test } from "vitest";

test("removes scripts, event handlers and javascript links", () => {
  const html = sanitizeHtml(
    `<p onclick="x()">oi<script>alert(1)</script></p><a href="javascript:alert(1)">a</a><img src="x.png" onerror="alert(1)">`,
  );
  expect(html).not.toMatch(/script|onclick|onerror|javascript/);
  expect(html).toContain("<p>oi</p>");
});

test("keeps what the editor produces", () => {
  const html = `<h2>Título</h2><p><strong>a</strong> <a target="_blank" rel="noopener noreferrer nofollow" href="https://vicli.dev">b</a></p><ul data-type="taskList"><li data-checked="true" data-type="taskItem"><label><input type="checkbox" checked="checked"></label><p>c</p></li></ul><img src="https://cdn.vicli.dev/blog/a.png" alt="d">`;
  expect(sanitizeHtml(html)).toBe(html);
});

test("drops the upload placeholder and unknown tags but keeps their text", () => {
  expect(sanitizeHtml("<div></div><p>a</p><marquee>b</marquee>")).toBe(
    "<p>a</p>b",
  );
});

test("keeps highlight, sup, sub and text alignment but no other styles", () => {
  const html = `<p style="text-align:center;">a <mark>b</mark> x<sup>2</sup> H<sub>2</sub>O</p>`;
  expect(sanitizeHtml(html)).toBe(html);
  expect(
    sanitizeHtml(`<p style="text-align: center; background: url(x)">a</p>`),
  ).toBe(`<p style="text-align:center;">a</p>`);
});

test("keeps the image width as a percentage only", () => {
  const html = `<img src="https://cdn.vicli.dev/blog/a.png" alt="a" style="width:40%;">`;
  expect(sanitizeHtml(html)).toBe(html);
  const unsafe = sanitizeHtml(
    `<img src="https://cdn.vicli.dev/blog/a.png" alt="a" style="width: 900px; position: fixed">`,
  );
  expect(unsafe).not.toContain("900px");
  expect(unsafe).not.toContain("position");
});
