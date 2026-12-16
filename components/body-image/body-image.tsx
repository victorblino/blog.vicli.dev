"use client";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { Icon } from "@/components/icon/icon";
import { Image } from "@tiptap/extension-image";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { useState } from "react";
import { createPortal } from "react-dom";
import styles from "./body-image.module.css";

function BodyImage({ node, updateAttributes }: Readonly<NodeViewProps>) {
  const alt: string = node.attrs.alt ?? "";
  const [draft, setDraft] = useState<string | null>(null);

  function save() {
    updateAttributes({ alt: draft?.trim() ?? "" });
    setDraft(null);
  }

  return (
    <NodeViewWrapper className={styles.figure} data-drag-handle>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem do post dentro do editor */}
      <img src={node.attrs.src} alt={alt} draggable={false} />
      <button
        type="button"
        className={
          alt ? styles.altButton : `${styles.altButton} ${styles.missing}`
        }
        title={alt || "Sem descrição"}
        onClick={() => setDraft(alt)}
      >
        {!alt && <Icon name="alert" />}
        Alt
      </button>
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

export const BodyImageNode = Image.extend({
  addNodeView() {
    return ReactNodeViewRenderer(BodyImage);
  },
});
