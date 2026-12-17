import { renderPostHtml } from "@/lib/post-html";
import { expect, test } from "vitest";

test("highlights code without changing its text", () => {
  const { html } = renderPostHtml(
    `<pre><code class="language-js">const a = "&lt;b&gt;" &amp;&amp; 1;</code></pre>`,
  );
  expect(html).toContain(`<code class="hljs language-js">`);
  expect(html).toContain(`<span class="hljs-keyword">const</span>`);
  expect(html.replace(/<[^<>]*>/g, "")).toBe(
    `const a = "&#x3C;b>" &#x26;&#x26; 1;`,
  );
});

test("adds unique heading ids and lists h2 and h3", () => {
  const { html, toc } = renderPostHtml(
    `<h2>Instalação</h2><h3 style="text-align:center;">Passo <em>um</em></h3><h2>Instalação</h2><h4>Nota</h4>`,
  );
  expect(html).toContain(`<h2 id="instalacao">`);
  expect(html).toContain(`<h3 id="passo-um" style="text-align:center;">`);
  expect(html).toContain(`<h2 id="instalacao-2">`);
  expect(toc).toEqual([
    { id: "instalacao", text: "Instalação", level: 2 },
    { id: "passo-um", text: "Passo um", level: 3 },
    { id: "instalacao-2", text: "Instalação", level: 2 },
  ]);
});
