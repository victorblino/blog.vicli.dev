"use client";

import { Icon } from "@/components/icon/icon";
import { Image } from "@tiptap/extension-image";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import styles from "./body-image.module.css";

function BodyImage({ node, updateAttributes }: Readonly<NodeViewProps>) {
  const alt: string = node.attrs.alt ?? "";

  return (
    <NodeViewWrapper className={styles.figure} data-drag-handle>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem do post dentro do editor */}
      <img src={node.attrs.src} alt={alt} draggable={false} />
      <input
        className={styles.alt}
        value={alt}
        placeholder="Descreva a imagem (alt)"
        aria-label="Descrição da imagem (alt)"
        onChange={(event) => updateAttributes({ alt: event.target.value })}
      />
      {!alt && (
        <p className={styles.hint}>
          <Icon name="alert" />
          Sem descrição: quem usa leitor de tela não vai saber o que tem aqui.
        </p>
      )}
    </NodeViewWrapper>
  );
}

export const BodyImageNode = Image.extend({
  addNodeView() {
    return ReactNodeViewRenderer(BodyImage);
  },
});
