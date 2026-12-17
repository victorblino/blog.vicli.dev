"use client";

import { pickImages } from "@/components/body-upload/body-upload";
import { Icon, type IconName } from "@/components/icon/icon";
import { Extension, type ChainedCommands, type Editor } from "@tiptap/react";
import { Suggestion, type SuggestionProps } from "@tiptap/suggestion";
import clsx from "clsx";
import { useEffect, useRef } from "react";
import styles from "./slash-menu.module.css";

export type SlashCommand = {
  group: string;
  label: string;
  icon: IconName;
  hint?: string;
  run: (chain: ChainedCommands, editor: Editor) => void;
};

export const SLASH_COMMANDS: SlashCommand[] = [
  {
    group: "Títulos",
    label: "Título 1",
    icon: "heading",
    hint: "##",
    run: (c) => c.setHeading({ level: 2 }).run(),
  },
  {
    group: "Títulos",
    label: "Título 2",
    icon: "heading",
    hint: "###",
    run: (c) => c.setHeading({ level: 3 }).run(),
  },
  {
    group: "Títulos",
    label: "Título 3",
    icon: "heading",
    hint: "####",
    run: (c) => c.setHeading({ level: 4 }).run(),
  },
  {
    group: "Listas",
    label: "Lista",
    icon: "listunordered",
    hint: "-",
    run: (c) => c.toggleBulletList().run(),
  },
  {
    group: "Listas",
    label: "Lista numerada",
    icon: "listordered",
    hint: "1.",
    run: (c) => c.toggleOrderedList().run(),
  },
  {
    group: "Listas",
    label: "Lista de tarefas",
    icon: "tasklist",
    hint: "[]",
    run: (c) => c.toggleTaskList().run(),
  },
  {
    group: "Blocos",
    label: "Citação",
    icon: "quote",
    hint: ">",
    run: (c) => c.setBlockquote().run(),
  },
  {
    group: "Blocos",
    label: "Bloco de código",
    icon: "code",
    hint: "```",
    run: (c) => c.setCodeBlock().run(),
  },
  {
    group: "Blocos",
    label: "Imagem ou vídeo",
    icon: "image",
    run: (c, editor) => {
      c.run();
      pickImages(editor.view);
    },
  },
  {
    group: "Blocos",
    label: "Vídeo do YouTube ou da Twitch",
    icon: "video",
    run: (c) => {
      const src = globalThis.prompt("Link do vídeo, canal ou clip")?.trim();
      if (!src) c.run();
      else if (/twitch\.tv/.test(src)) c.setTwitchVideo({ src }).run();
      else c.setYoutubeVideo({ src }).run();
    },
  },
  {
    group: "Blocos",
    label: "Seção recolhível",
    icon: "unfold",
    run: (c) => c.setDetails().run(),
  },
  {
    group: "Blocos",
    label: "Tabela",
    icon: "table",
    run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    group: "Blocos",
    label: "Divisor",
    icon: "horizontalrule",
    hint: "---",
    run: (c) => c.setHorizontalRule().run(),
  },
];

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const filterCommands = (query: string) =>
  SLASH_COMMANDS.filter((command) => fold(command.label).includes(fold(query)));

type Props = SuggestionProps<SlashCommand, SlashCommand>;

export type SlashState = Props & { active: number };

export const slashExtension = (onChange: (state: SlashState | null) => void) =>
  Extension.create({
    name: "slashMenu",
    addProseMirrorPlugins() {
      return [
        Suggestion<SlashCommand, SlashCommand>({
          editor: this.editor,
          char: "/",
          items: ({ query }) => filterCommands(query),
          command: ({ editor, range, props }) =>
            props.run(editor.chain().focus().deleteRange(range), editor),
          render: () => {
            let state: SlashState | null = null;
            const show = (next: SlashState | null) => {
              state = next;
              onChange(next);
            };
            return {
              onStart: (props) => show({ ...props, active: 0 }),
              onUpdate: (props) => show({ ...props, active: 0 }),
              onExit: () => show(null),
              onKeyDown: ({ event }) => {
                if (!state?.items.length) return false;
                const count = state.items.length;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  const step = event.key === "ArrowDown" ? 1 : count - 1;
                  show({ ...state, active: (state.active + step) % count });
                  return true;
                }
                if (event.key !== "Enter") return false;
                state.command(state.items[state.active]);
                return true;
              },
            };
          },
        }),
      ];
    },
  });

export function SlashMenu({ state }: Readonly<{ state: SlashState }>) {
  const list = useRef<HTMLUListElement>(null);
  const rect = state.clientRect?.();

  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [state.active]);

  if (!rect) return null;

  const below = rect.bottom + 330 < window.innerHeight;
  const position = below
    ? { top: rect.bottom + 4 }
    : { bottom: window.innerHeight - rect.top + 4 };

  return (
    <ul
      ref={list}
      className={styles.menu}
      role="listbox"
      aria-label="Comandos"
      style={{
        ...position,
        left: Math.min(rect.left, window.innerWidth - 296),
      }}
    >
      {state.items.length === 0 && (
        <li className={styles.empty}>Nenhum comando para “{state.query}”.</li>
      )}
      {state.items.map((command, index) => (
        <li key={command.label} role="presentation">
          {command.group !== state.items[index - 1]?.group && (
            <span className={styles.group}>{command.group}</span>
          )}
          <div
            className={clsx(
              styles.item,
              index === state.active && styles.active,
            )}
            role="option"
            aria-selected={index === state.active}
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => state.command(command)}
          >
            <Icon name={command.icon} />
            {command.label}
            {command.hint && <kbd>{command.hint}</kbd>}
          </div>
        </li>
      ))}
    </ul>
  );
}
