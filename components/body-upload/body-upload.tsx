"use client";

import { Button } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { getUpload, removeUpload, subscribe, uploadImage } from "@/lib/uploads";
import type { EditorView } from "@tiptap/pm/view";
import {
  Node,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { useSyncExternalStore } from "react";
import styles from "./body-upload.module.css";

function findUpload(view: EditorView, id: string) {
  let found: { pos: number; size: number } | null = null;
  view.state.doc.descendants((node, pos) => {
    if (node.type.name === "imageUpload" && node.attrs.id === id)
      found = { pos, size: node.nodeSize };
    return !found;
  });
  return found as { pos: number; size: number } | null;
}

async function startUpload(view: EditorView, id: string, file: File) {
  const src = await uploadImage(id, file);
  const found = src && !view.isDestroyed ? findUpload(view, id) : null;
  if (!found) return;

  const { image, video } = view.state.schema.nodes;
  const node = file.type.startsWith("video/")
    ? video.create({ src })
    : image.create({ src, alt: "" });
  view.dispatch(
    view.state.tr.replaceWith(found.pos, found.pos + found.size, node),
  );
}

export function insertImages(view: EditorView, files: File[]) {
  for (const file of files) {
    const id = crypto.randomUUID();
    const node = view.state.schema.nodes.imageUpload.create({ id });
    view.dispatch(view.state.tr.replaceSelectionWith(node));
    startUpload(view, id, file);
  }
}

export const imageFiles = (data: { files: FileList | null } | null) =>
  [...(data?.files ?? [])].filter((file) => /^(image|video)\//.test(file.type));

export function pickImages(view: EditorView) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*,video/mp4,video/webm,video/quicktime,video/ogg";
  input.multiple = true;
  input.onchange = () => insertImages(view, imageFiles(input));
  input.click();
}

function BodyUpload({ node, editor, deleteNode }: Readonly<NodeViewProps>) {
  const id: string = node.attrs.id;
  const upload = useSyncExternalStore(
    subscribe,
    () => getUpload(id),
    () => undefined,
  );
  if (!upload) return <NodeViewWrapper />;

  if (upload.failed) {
    return (
      <NodeViewWrapper className={styles.failed} role="alert">
        <Icon name="alert" />
        <p>
          <strong>Não foi possível enviar “{upload.file.name}”.</strong>
        </p>
        <p>
          A imagem passa de 10 MB, o vídeo passa de 95 MB, o formato não é
          aceito ou a conexão caiu. O texto continua salvo.
        </p>
        <div className={styles.actions}>
          <Button onClick={() => startUpload(editor.view, id, upload.file)}>
            <Icon name="sync" />
            Tentar de novo
          </Button>
          <Button
            variant="invisible"
            onClick={() => {
              removeUpload(id);
              deleteNode();
            }}
          >
            Remover
          </Button>
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className={styles.uploading} aria-busy="true">
      {upload.file.type.startsWith("video/") ? (
        <video src={upload.preview} muted />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- prévia local do arquivo
        <img src={upload.preview} alt="" />
      )}
      <div
        className={styles.progress}
        role="progressbar"
        aria-label="Enviando arquivo"
        aria-valuenow={upload.progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${upload.progress}%` }} />
      </div>
    </NodeViewWrapper>
  );
}

export const ImageUploadNode = Node.create({
  name: "imageUpload",
  group: "block",
  atom: true,
  addAttributes: () => ({ id: { default: null } }),
  renderHTML: () => ["div"],
  addNodeView() {
    return ReactNodeViewRenderer(BodyUpload);
  },
});
