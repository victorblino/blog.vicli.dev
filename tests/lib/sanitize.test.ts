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

test("keeps YouTube and Twitch embeds but drops other iframes", () => {
  const youtube = `<div data-youtube-video=""><iframe src="https://www.youtube-nocookie.com/embed/abc" width="640" height="480" allowfullscreen="true"></iframe></div>`;
  expect(sanitizeHtml(youtube)).toContain(
    `src="https://www.youtube-nocookie.com/embed/abc"`,
  );
  expect(
    sanitizeHtml(
      `<iframe src="https://player.twitch.tv/?channel=vicli&parent=blog.vicli.dev"></iframe>`,
    ),
  ).toContain(
    `src="https://player.twitch.tv/?channel=vicli&parent=blog.vicli.dev"`,
  );
  expect(
    sanitizeHtml(`<iframe src="https://evil.example/x"></iframe>`),
  ).not.toContain("evil");
});

test("keeps code languages, details and tables", () => {
  const html = `<pre><code class="language-js">a</code></pre><details><summary>s</summary><div data-type="detailsContent"><p>c</p></div></details><table><tbody><tr><th colspan="1" rowspan="1"><p>h</p></th></tr></tbody></table>`;
  expect(sanitizeHtml(html)).toBe(html);
  expect(sanitizeHtml(`<code class="x onload">a</code>`)).toBe(
    "<code>a</code>",
  );
});

test("keeps videos hosted on the blog only", () => {
  const html = `<video src="https://cdn.vicli.dev/blog/a-1.mp4" style="width:50%;" controls="" preload="metadata" playsinline=""></video>`;
  expect(sanitizeHtml(html)).toBe(
    `<video src="https://cdn.vicli.dev/blog/a-1.mp4" style="width:50%;" controls preload="metadata" playsinline></video>`,
  );
  expect(
    sanitizeHtml(
      `<video src="https://evil.example/a.mp4" onplay="x()"></video>`,
    ),
  ).not.toMatch(/evil|onplay/);
});
