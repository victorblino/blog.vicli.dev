import { FilterXSS } from "xss";

const filter = new FilterXSS({
  whiteList: {
    p: [],
    br: [],
    strong: [],
    em: [],
    u: [],
    s: [],
    code: [],
    pre: [],
    blockquote: [],
    hr: [],
    h2: [],
    h3: [],
    h4: [],
    ul: ["data-type"],
    ol: ["start"],
    li: ["data-type", "data-checked"],
    label: [],
    input: ["type", "checked", "disabled"],
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    figure: [],
    figcaption: [],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style"],
});

export const sanitizeHtml = (html: string) => filter.process(html);
