"use client";

import { Button } from "@/components/button/button";
import {
  chain,
  keepSelection,
  MARKS,
} from "@/components/editor-toolbar/editor-toolbar";
import toolbar from "@/components/editor-toolbar/editor-toolbar.module.css";
import { Icon } from "@/components/icon/icon";
import { TextSelection } from "@tiptap/pm/state";
import { useEditorState, type Editor } from "@tiptap/react";
import { BubbleMenu, type BubbleMenuProps } from "@tiptap/react/menus";
import { useCallback, useEffect, useRef } from "react";
import styles from "./editor-bubble.module.css";

type EditorBubbleProps = {
  editor: Editor;
  linking: boolean;
  onLinking: (linking: boolean) => void;
};

const PLUGIN_KEY = "editorBubble";

type ShouldShow = NonNullable<BubbleMenuProps["shouldShow"]>;

const TABLE_TOOLS = [
  {
    label: "+ Linha",
    title: "Adicionar linha abaixo",
    run: (e: Editor) => chain(e).addRowAfter().run(),
  },
  {
    label: "+ Coluna",
    title: "Adicionar coluna à direita",
    run: (e: Editor) => chain(e).addColumnAfter().run(),
  },
  {
    label: "− Linha",
    title: "Apagar linha",
    run: (e: Editor) => chain(e).deleteRow().run(),
  },
  {
    label: "− Coluna",
    title: "Apagar coluna",
    run: (e: Editor) => chain(e).deleteColumn().run(),
  },
];

const withScheme = (url: string) =>
  /^([a-z][\w+.-]*:|[/#])/i.test(url) ? url : `https://${url}`;

function applyLink(editor: Editor, value: string) {
  const text = value.trim();
  if (!text) {
    chain(editor).extendMarkRange("link").unsetLink().run();
    return;
  }
  const href = withScheme(text);
  if (editor.state.selection.empty && !editor.isActive("link")) {
    chain(editor)
      .insertContent({
        type: "text",
        text,
        marks: [{ type: "link", attrs: { href } }],
      })
      .run();
  } else {
    chain(editor).extendMarkRange("link").setLink({ href }).run();
  }
}

export function EditorBubble({
  editor,
  linking,
  onLinking,
}: Readonly<EditorBubbleProps>) {
  const input = useRef<HTMLInputElement>(null);
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      href: editor.getAttributes("link").href as string | undefined,
      empty: editor.state.selection.empty,
      table: editor.isActive("table"),
      marks: MARKS.map((tool) => tool.active(editor)),
    }),
  });

  const shouldShow = useCallback<ShouldShow>(
    ({ editor, view, state, element }) => {
      if (linking) return true;
      const focused =
        view.hasFocus() || element.contains(document.activeElement);
      if (!focused || !editor.isEditable) return false;
      const { selection } = state;
      if (selection.empty)
        return editor.isActive("link") || editor.isActive("table");
      return (
        selection instanceof TextSelection &&
        state.doc.textBetween(selection.from, selection.to).trim() !== ""
      );
    },
    [linking],
  );

  useEffect(() => {
    if (linking) {
      editor.view.dispatch(editor.state.tr.setMeta(PLUGIN_KEY, "show"));
      input.current?.focus();
    } else if (!editor.view.hasFocus()) {
      editor.view.dispatch(editor.state.tr.setMeta(PLUGIN_KEY, "hide"));
    }
  }, [editor, linking]);

  useEffect(() => {
    const dom = editor.view.dom;
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onLinking(true);
      }
    }
    dom.addEventListener("keydown", onKeyDown);
    return () => dom.removeEventListener("keydown", onKeyDown);
  }, [editor, onLinking]);

  function close() {
    onLinking(false);
    editor.commands.focus();
  }

  return (
    <BubbleMenu
      editor={editor}
      pluginKey={PLUGIN_KEY}
      shouldShow={shouldShow}
      options={{ placement: "top", offset: 8 }}
      className={styles.bubble}
    >
      {linking && (
        <input
          className={`${toolbar.input} ${styles.input}`}
          type="url"
          aria-label="Endereço do link"
          placeholder="https://… (vazio remove o link)"
          defaultValue={state.href ?? ""}
          ref={input}
          onBlur={(event) => {
            if (
              !event.currentTarget.parentElement?.contains(event.relatedTarget)
            )
              onLinking(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              applyLink(editor, event.currentTarget.value);
              onLinking(false);
            } else if (event.key === "Escape") {
              close();
            }
          }}
        />
      )}
      {!linking && state.empty && state.href && (
        <>
          <a
            className={styles.url}
            href={state.href}
            target="_blank"
            rel="noreferrer"
            title="Abrir link"
          >
            <span className={styles.href}>
              {state.href.replace(/^https?:\/\//, "")}
            </span>
            <Icon name="linkexternal" />
          </a>
          <Button
            variant="invisible"
            className={toolbar.tool}
            aria-label="Editar link"
            title="Editar link"
            onMouseDown={keepSelection}
            onClick={() => onLinking(true)}
          >
            <Icon name="pencil" />
          </Button>
          <Button
            variant="invisible"
            className={toolbar.tool}
            aria-label="Remover link"
            title="Remover link"
            onMouseDown={keepSelection}
            onClick={() =>
              chain(editor).extendMarkRange("link").unsetLink().run()
            }
          >
            <Icon name="trash" />
          </Button>
        </>
      )}
      {!linking && state.empty && !state.href && state.table && (
        <>
          {TABLE_TOOLS.map((tool) => (
            <Button
              key={tool.label}
              variant="invisible"
              className={toolbar.tool}
              title={tool.title}
              onMouseDown={keepSelection}
              onClick={() => tool.run(editor)}
            >
              {tool.label}
            </Button>
          ))}
          <Button
            variant="invisible"
            className={toolbar.tool}
            aria-label="Apagar tabela"
            title="Apagar tabela"
            onMouseDown={keepSelection}
            onClick={() => chain(editor).deleteTable().run()}
          >
            <Icon name="trash" />
          </Button>
        </>
      )}
      {!linking && !state.empty && (
        <>
          {MARKS.map((tool, index) => (
            <Button
              key={tool.label}
              variant="invisible"
              className={toolbar.tool}
              aria-label={tool.label}
              title={tool.label}
              aria-pressed={state.marks[index]}
              onMouseDown={keepSelection}
              onClick={() => tool.run(editor)}
            >
              {tool.icon}
            </Button>
          ))}
          <Button
            variant="invisible"
            className={toolbar.tool}
            aria-label="Link (Ctrl+K)"
            title="Link (Ctrl+K)"
            aria-pressed={Boolean(state.href)}
            onMouseDown={keepSelection}
            onClick={() => onLinking(true)}
          >
            <Icon name="link" />
          </Button>
        </>
      )}
    </BubbleMenu>
  );
}
