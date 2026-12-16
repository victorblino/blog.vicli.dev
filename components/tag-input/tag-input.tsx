"use client";

import { Field } from "@/components/field/field";
import { Icon } from "@/components/icon/icon";
import { normalizeTag } from "@/lib/drafts";
import { useEffect, useState } from "react";
import styles from "./tag-input.module.css";

type TagInputProps = {
  id: string;
  tags: string[];
  onChange: (tags: string[]) => void;
};

export function TagInput({ id, tags, onChange }: Readonly<TagInputProps>) {
  const [text, setText] = useState("");
  const [known, setKnown] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/tags")
      .then((response): Promise<string[]> | string[] =>
        response.ok ? response.json() : [],
      )
      .then(setKnown, () => {});
  }, []);

  function add(value = text) {
    const tag = normalizeTag(value);
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setText("");
  }

  return (
    <Field id={id} label="Tags">
      {tags.map((tag) => (
        <span key={tag} className={styles.tag}>
          {tag}
          <button
            type="button"
            aria-label={`Remover a tag ${tag}`}
            onClick={() => onChange(tags.filter((other) => other !== tag))}
          >
            <Icon name="x" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        placeholder={tags.length ? "" : "adicionar tag"}
        autoComplete="off"
        list={`${id}-known`}
        onChange={(event) => {
          const { inputType } = event.nativeEvent as InputEvent;
          const picked =
            (!inputType || inputType === "insertReplacementText") &&
            known.includes(event.target.value);
          if (picked) add(event.target.value);
          else setText(event.target.value);
        }}
        onBlur={() => add()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add();
          } else if (event.key === "Backspace" && !text && tags.length) {
            onChange(tags.slice(0, -1));
          }
        }}
      />
      <datalist id={`${id}-known`}>
        {known
          .filter((tag) => !tags.includes(tag))
          .map((tag) => (
            <option key={tag} value={tag} />
          ))}
      </datalist>
    </Field>
  );
}
