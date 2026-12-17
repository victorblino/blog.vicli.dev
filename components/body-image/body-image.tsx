"use client";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { Icon } from "@/components/icon/icon";
import { Image } from "@tiptap/extension-image";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./body-image.module.css";

const CORNERS = ["nw", "ne", "sw", "se"] as const;

const clampWidth = (percent: number) =>
  Math.round(Math.min(100, Math.max(15, percent)));

function BodyImage({ node, updateAttributes }: Readonly<NodeViewProps>) {
  const video = node.type.name === "video";
  const alt: string = node.attrs.alt ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const [liveWidth, setLiveWidth] = useState<number | null>(null);
  const figure = useRef<HTMLDivElement>(null);
  const width: number | null = liveWidth ?? node.attrs.width;

  function startResize(
    event: React.PointerEvent<HTMLSpanElement>,
    corner: string,
  ) {
    const column = figure.current?.parentElement?.clientWidth;
    const start = figure.current?.clientWidth;
    if (!column || !start) return;
    event.preventDefault();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const direction = corner.endsWith("e") ? 1 : -1;
    // centralizada: a imagem cresce para os dois lados, então o arraste conta em dobro
    const widthAt = (x: number) =>
      clampWidth(((start + 2 * direction * (x - startX)) / column) * 100);
    let last = widthAt(startX);
    const move = (moveEvent: PointerEvent) => {
      last = widthAt(moveEvent.clientX);
      setLiveWidth(last);
    };
    const end = () => {
      handle.removeEventListener("pointermove", move);
      setLiveWidth(null);
      updateAttributes({ width: last === 100 ? null : last });
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end, { once: true });
    handle.addEventListener("pointercancel", end, { once: true });
  }

  function save() {
    updateAttributes({ alt: draft?.trim() ?? "" });
    setDraft(null);
  }

  return (
    <NodeViewWrapper
      ref={figure}
      className={styles.figure}
      style={width ? { width: `${width}%` } : undefined}
      data-drag-handle
    >
      {video ? (
        <video src={node.attrs.src} controls preload="metadata" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- imagem do post dentro do editor
        <img src={node.attrs.src} alt={alt} draggable={false} />
      )}
      {!video && (
        <button
          type="button"
          className={`${styles.overlay} ${styles.alt} ${alt ? "" : styles.missing}`}
          title={alt || "Sem descrição"}
          onClick={() => setDraft(alt)}
        >
          {!alt && <Icon name="alert" />}
          Alt
        </button>
      )}
      {CORNERS.map((corner) => (
        <span
          key={corner}
          className={`${styles.handle} ${styles[corner]}`}
          data-resize
          aria-hidden="true"
          onPointerDown={(event) => startResize(event, corner)}
        />
      ))}
      {liveWidth !== null && <span className={styles.badge}>{liveWidth}%</span>}
      {draft !== null &&
        // fora do editor, senão o ProseMirror captura as teclas do campo
        createPortal(
          <ConfirmDialog
            title="Descrição da imagem"
            text="Conte o que tem na imagem para quem usa leitor de tela."
            confirm="Salvar"
            onConfirm={save}
            onClose={() => setDraft(null)}
          >
            <textarea
              className={styles.altField}
              aria-label="Descrição da imagem (alt)"
              rows={4}
              value={draft}
              autoFocus
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  save();
                }
              }}
            />
          </ConfirmDialog>,
          document.body,
        )}
    </NodeViewWrapper>
  );
}

export const widthAttribute = {
  default: null,
  parseHTML: (element: HTMLElement) =>
    element.style.width.endsWith("%")
      ? clampWidth(Number.parseFloat(element.style.width))
      : null,
  renderHTML: ({ width }: { width?: number | null }) =>
    width ? { style: `width: ${width}%` } : {},
};

export const bodyMediaView = () =>
  ReactNodeViewRenderer(BodyImage, {
    stopEvent: ({ event }) =>
      event.target instanceof Element &&
      event.target.closest("[data-resize], video") !== null,
  });

export const BodyImageNode = Image.extend({
  addAttributes() {
    return { ...this.parent?.(), width: widthAttribute };
  },
  addNodeView: bodyMediaView,
});
