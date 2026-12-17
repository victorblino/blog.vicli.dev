"use client";

import { BodyImageNode } from "@/components/body-image/body-image";
import {
  ImageUploadNode,
  imageFiles,
  insertImages,
} from "@/components/body-upload/body-upload";
import { VideoNode } from "@/components/body-video/body-video";
import { EditorBubble } from "@/components/editor-bubble/editor-bubble";
import { EditorToolbar } from "@/components/editor-toolbar/editor-toolbar";
import prose from "@/components/prose/prose.module.css";
import {
  SlashMenu,
  slashExtension,
  type SlashState,
} from "@/components/slash-menu/slash-menu";
import { lowlight } from "@/lib/lowlight";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import {
  Details,
  DetailsContent,
  DetailsSummary,
} from "@tiptap/extension-details";
import { FindAndReplace } from "@tiptap/extension-find-and-replace";
import { Highlight } from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import { TextAlign } from "@tiptap/extension-text-align";
import { Twitch } from "@tiptap/extension-twitch";
import { Youtube } from "@tiptap/extension-youtube";
import { Placeholder } from "@tiptap/extensions";
import { TextSelection } from "@tiptap/pm/state";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { useState } from "react";
import styles from "./post-body.module.css";

type PostBodyProps = {
  html: string;
  onChange: (html: string) => void;
  editorRef: React.RefObject<Editor | null>;
};

export function PostBody({
  html,
  onChange,
  editorRef,
}: Readonly<PostBodyProps>) {
  const [menu, setMenu] = useState<SlashState | null>(null);
  const [linking, setLinking] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    content: html,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: false,
        link: { openOnClick: false, defaultProtocol: "https" },
      }),
      Highlight,
      Superscript,
      Subscript,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      FindAndReplace,
      CodeBlockLowlight.configure({ lowlight }),
      Details,
      DetailsSummary,
      DetailsContent,
      TableKit.configure({ table: { resizable: false } }),
      Youtube.configure({ nocookie: true }),
      Twitch.configure({ parent: "blog.vicli.dev" }),
      TaskList,
      TaskItem.configure({ nested: true }),
      BodyImageNode,
      VideoNode,
      ImageUploadNode,
      Placeholder.configure({
        placeholder: "Escreva, ou digite / para comandos",
      }),
      slashExtension(setMenu),
    ],
    editorProps: {
      attributes: {
        class: `${prose.prose} ${styles.body}`,
        "aria-label": "Texto do post",
      },
      handlePaste(view, event) {
        const files = imageFiles(event.clipboardData);
        if (!files.length) return false;
        insertImages(view, files);
        return true;
      },
      handleDrop(view, event, _slice, moved) {
        const files = imageFiles(event.dataTransfer);
        const at = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        });
        if (moved || !files.length || !at) return false;
        view.dispatch(
          view.state.tr.setSelection(
            TextSelection.near(view.state.doc.resolve(at.pos)),
          ),
        );
        insertImages(view, files);
        return true;
      },
    },
    onCreate: ({ editor }) => {
      editorRef.current = editor;
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  return (
    <>
      {editor && (
        <>
          <EditorToolbar
            editor={editor}
            linking={linking}
            onLink={() => setLinking(!linking)}
          />
          <EditorBubble
            editor={editor}
            linking={linking}
            onLinking={setLinking}
          />
        </>
      )}
      <EditorContent editor={editor} />
      {menu && <SlashMenu state={menu} />}
    </>
  );
}
