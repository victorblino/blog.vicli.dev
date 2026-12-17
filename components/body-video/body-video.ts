import { Node } from "@tiptap/react";

export const VideoNode = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ src: { default: null } }),
  parseHTML: () => [{ tag: "video[src]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "video",
    { ...HTMLAttributes, controls: "", preload: "metadata", playsinline: "" },
  ],
});
