import { FilterXSS } from "xss";

const filter = new FilterXSS({
  whiteList: {
    p: ["style"],
    br: [],
    strong: [],
    em: [],
    u: [],
    s: [],
    code: [],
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
    figure: [],
    figcaption: [],
  },
  css: {
    whiteList: {
      "text-align": /^(left|center|right|justify)$/,
      width: /^\d{1,3}%$/,
    },
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style"],
});

export const sanitizeHtml = (html: string) => filter.process(html);
