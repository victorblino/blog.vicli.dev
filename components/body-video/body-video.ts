import {
  bodyMediaView,
  widthAttribute,
} from "@/components/body-image/body-image";
import { Node } from "@tiptap/react";

export const VideoNode = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ src: { default: null }, width: widthAttribute }),
  parseHTML: () => [{ tag: "video[src]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "video",
    { ...HTMLAttributes, controls: "", preload: "metadata", playsinline: "" },
  ],
  addNodeView: bodyMediaView,
});
