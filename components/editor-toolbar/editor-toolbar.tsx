"use client";

import { pickImages } from "@/components/body-upload/body-upload";
import { Button } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { AlignCenterIcon } from "@/components/tiptap/icons/align-center-icon";
import { AlignJustifyIcon } from "@/components/tiptap/icons/align-justify-icon";
import { AlignLeftIcon } from "@/components/tiptap/icons/align-left-icon";
import { AlignRightIcon } from "@/components/tiptap/icons/align-right-icon";
import { ChevronDownIcon } from "@/components/tiptap/icons/chevron-down-icon";
import { ChevronUpIcon } from "@/components/tiptap/icons/chevron-up-icon";
import { HighlighterIcon } from "@/components/tiptap/icons/highlighter-icon";
import { SearchIcon } from "@/components/tiptap/icons/search-icon";
import { SubscriptIcon } from "@/components/tiptap/icons/subscript-icon";
import { SuperscriptIcon } from "@/components/tiptap/icons/superscript-icon";
import { useEditorState, type Editor } from "@tiptap/react";
import { useEffect, useState } from "react";
import styles from "./editor-toolbar.module.css";

type Tool = {
  label: string;
  icon: React.ReactNode;
  active: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
};

const chain = (editor: Editor) => editor.chain().focus();

const align = (label: string, value: string, icon: React.ReactNode): Tool => ({
  label,
  icon,
  active: (e) => e.isActive({ textAlign: value }),
  run: (e) => chain(e).toggleTextAlign(value).run(),
});

const GROUPS: Tool[][] = [
  [
    {
      label: "Título",
      icon: "H2",
      active: (e) => e.isActive("heading", { level: 2 }),
      run: (e) => chain(e).toggleHeading({ level: 2 }).run(),
    },
    {
      label: "Subtítulo",
      icon: "H3",
      active: (e) => e.isActive("heading", { level: 3 }),
      run: (e) => chain(e).toggleHeading({ level: 3 }).run(),
    },
  ],
  [
    {
      label: "Negrito",
      icon: <Icon name="bold" />,
      active: (e) => e.isActive("bold"),
      run: (e) => chain(e).toggleBold().run(),
    },
    {
      label: "Itálico",
      icon: <Icon name="italic" />,
      active: (e) => e.isActive("italic"),
      run: (e) => chain(e).toggleItalic().run(),
    },
    {
      label: "Tachado",
      icon: <Icon name="strikethrough" />,
      active: (e) => e.isActive("strike"),
      run: (e) => chain(e).toggleStrike().run(),
    },
    {
      label: "Código",
      icon: <Icon name="code" />,
      active: (e) => e.isActive("code"),
      run: (e) => chain(e).toggleCode().run(),
    },
    {
      label: "Marca-texto",
      icon: <HighlighterIcon />,
      active: (e) => e.isActive("highlight"),
      run: (e) => chain(e).toggleHighlight().run(),
    },
  ],
  [
    {
      label: "Sobrescrito",
      icon: <SuperscriptIcon />,
      active: (e) => e.isActive("superscript"),
      run: (e) => chain(e).toggleSuperscript().run(),
    },
    {
      label: "Subscrito",
      icon: <SubscriptIcon />,
      active: (e) => e.isActive("subscript"),
      run: (e) => chain(e).toggleSubscript().run(),
    },
  ],
  [
    align("Alinhar à esquerda", "left", <AlignLeftIcon />),
    align("Centralizar", "center", <AlignCenterIcon />),
    align("Alinhar à direita", "right", <AlignRightIcon />),
    align("Justificar", "justify", <AlignJustifyIcon />),
  ],
  [
    {
      label: "Lista",
      icon: <Icon name="listunordered" />,
      active: (e) => e.isActive("bulletList"),
      run: (e) => chain(e).toggleBulletList().run(),
    },
    {
      label: "Lista numerada",
      icon: <Icon name="listordered" />,
      active: (e) => e.isActive("orderedList"),
      run: (e) => chain(e).toggleOrderedList().run(),
    },
    {
      label: "Citação",
      icon: <Icon name="quote" />,
      active: (e) => e.isActive("blockquote"),
      run: (e) => chain(e).toggleBlockquote().run(),
    },
    {
      label: "Imagem",
      icon: <Icon name="image" />,
      active: () => false,
      run: (e) => pickImages(e.view),
    },
  ],
];

const keepSelection = (event: React.MouseEvent) => event.preventDefault();

const withScheme = (url: string) =>
  /^([a-z][\w+.-]*:|[/#])/i.test(url) ? url : `https://${url}`;

export function EditorToolbar({ editor }: Readonly<{ editor: Editor }>) {
  const [href, setHref] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState("");
  const [replacement, setReplacement] = useState("");
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      link: editor.isActive("link"),
      tools: GROUPS.map((group) => group.map((tool) => tool.active(editor))),
      results: editor.storage.findAndReplace.results.length,
      current: editor.storage.findAndReplace.currentIndex,
    }),
  });

  useEffect(() => {
    const dom = editor.view.dom;
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setHref(editor.getAttributes("link").href ?? "");
      }
    }
    dom.addEventListener("keydown", onKeyDown);
    return () => dom.removeEventListener("keydown", onKeyDown);
  }, [editor]);

  function applyLink() {
    const text = href?.trim();
    const url = text && withScheme(text);
    setHref(null);
    if (!url) {
      chain(editor).extendMarkRange("link").unsetLink().run();
    } else if (editor.state.selection.empty && !editor.isActive("link")) {
      chain(editor)
        .insertContent({
          type: "text",
          text,
          marks: [{ type: "link", attrs: { href: url } }],
        })
        .run();
    } else {
      chain(editor).extendMarkRange("link").setLink({ href: url }).run();
    }
  }

  function toggleSearch() {
    if (searching) {
      editor.commands.clearSearch();
      setSearch("");
      setReplacement("");
    }
    setSearching(!searching);
  }

  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Formatação">
      {GROUPS.map((group, g) => (
        <div key={g} className={styles.group}>
          {group.map((tool, t) => (
            <Button
              key={tool.label}
              variant="invisible"
              className={styles.tool}
              aria-label={tool.label}
              title={tool.label}
              aria-pressed={state.tools[g][t]}
              onMouseDown={keepSelection}
              onClick={() => tool.run(editor)}
            >
              {tool.icon}
            </Button>
          ))}
          {g === 1 && (
            <Button
              variant="invisible"
              className={styles.tool}
              aria-label="Link (Ctrl+K)"
              title="Link (Ctrl+K)"
              aria-pressed={state.link || href !== null}
              onMouseDown={keepSelection}
              onClick={() =>
                setHref(
                  href === null
                    ? (editor.getAttributes("link").href ?? "")
                    : null,
                )
              }
            >
              <Icon name="link" />
            </Button>
          )}
        </div>
      ))}
      <div className={styles.group}>
        <Button
          variant="invisible"
          className={styles.tool}
          aria-label="Buscar e substituir"
          title="Buscar e substituir"
          aria-pressed={searching}
          onClick={toggleSearch}
        >
          <SearchIcon />
        </Button>
      </div>
      {href !== null && (
        <input
          className={styles.input}
          type="url"
          aria-label="Endereço do link"
          placeholder="https://… (vazio remove o link)"
          value={href}
          autoFocus
          onChange={(event) => setHref(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              applyLink();
            } else if (event.key === "Escape") {
              setHref(null);
              editor.commands.focus();
            }
          }}
        />
      )}
      {searching && (
        <div className={styles.search}>
          <input
            className={styles.input}
            aria-label="Buscar"
            placeholder="Buscar"
            value={search}
            autoFocus
            onChange={(event) => {
              setSearch(event.target.value);
              editor.commands.setSearchTerm(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (event.shiftKey) editor.commands.goToPreviousResult();
                else editor.commands.goToNextResult();
              } else if (event.key === "Escape") toggleSearch();
            }}
          />
          <span className={styles.count} aria-live="polite">
            {search &&
              (state.results
                ? `${(state.current ?? -1) + 1}/${state.results}`
                : "0")}
          </span>
          <Button
            variant="invisible"
            className={styles.tool}
            aria-label="Resultado anterior"
            title="Resultado anterior"
            disabled={!state.results}
            onClick={() => editor.commands.goToPreviousResult()}
          >
            <ChevronUpIcon />
          </Button>
          <Button
            variant="invisible"
            className={styles.tool}
            aria-label="Próximo resultado"
            title="Próximo resultado"
            disabled={!state.results}
            onClick={() => editor.commands.goToNextResult()}
          >
            <ChevronDownIcon />
          </Button>
          <input
            className={styles.input}
            aria-label="Substituir por"
            placeholder="Substituir por"
            value={replacement}
            onChange={(event) => {
              setReplacement(event.target.value);
              editor.commands.setReplaceTerm(event.target.value);
            }}
          />
          <Button
            className={styles.tool}
            disabled={!state.results}
            onClick={() => editor.commands.replace()}
          >
            Substituir
          </Button>
          <Button
            className={styles.tool}
            disabled={!state.results}
            onClick={() => editor.commands.replaceAll()}
          >
            Todos
          </Button>
        </div>
      )}
    </div>
  );
}
