import { escapeAttrValue, FilterXSS } from "xss";

const EMBED =
  /^https:\/\/(www\.youtube-nocookie\.com\/embed\/|www\.youtube\.com\/embed\/|player\.twitch\.tv\/\?|clips\.twitch\.tv\/embed\?)/;

const OWN_MEDIA =
  /^(https:\/\/cdn\.vicli\.dev\/blog\/|\/api\/images\/)[\w-]+\.\w+$/;

const LANGUAGE = /^language-[\w+-]+$/;

const filter = new FilterXSS({
  whiteList: {
    p: ["style"],
    br: [],
    strong: [],
    em: [],
    u: [],
    s: [],
    code: ["class"],
    pre: [],
    blockquote: [],
    hr: [],
    h2: ["style"],
    h3: ["style"],
    h4: ["style"],
    mark: [],
    sup: [],
    sub: [],
    ul: ["data-type"],
    ol: ["start"],
    li: ["data-type", "data-checked"],
    label: [],
    input: ["type", "checked", "disabled"],
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height", "style"],
    video: ["src", "style", "controls", "preload", "playsinline"],
    figure: [],
    figcaption: [],
    div: ["data-youtube-video", "data-twitch-video", "data-type"],
    iframe: [
      "src",
      "width",
      "height",
      "allow",
      "allowfullscreen",
      "frameborder",
      "scrolling",
    ],
    details: [],
    summary: [],
    table: [],
    colgroup: [],
    col: [],
    tbody: [],
    tr: [],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  css: {
    whiteList: {
      "text-align": /^(left|center|right|justify)$/,
      width: /^\d{1,3}%$/,
    },
  },
  onTagAttr(tag, name, value) {
    if (tag === "iframe" && name === "src")
      return EMBED.test(value) ? `src="${escapeAttrValue(value)}"` : "";
    if (tag === "video" && name === "src")
      return OWN_MEDIA.test(value) ? `src="${value}"` : "";
    if (tag === "code" && name === "class")
      return LANGUAGE.test(value) ? `class="${value}"` : "";
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style"],
});

export const sanitizeHtml = (html: string) =>
  filter.process(html).replaceAll("<div></div>", "");
