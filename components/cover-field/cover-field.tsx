"use client";

import { Button } from "@/components/button/button";
import { Field } from "@/components/field/field";
import { Icon } from "@/components/icon/icon";
import { getUpload, removeUpload, subscribe, uploadImage } from "@/lib/uploads";
import { useRef, useSyncExternalStore } from "react";
import styles from "./cover-field.module.css";

type CoverFieldProps = {
  src: string | null;
  alt: string;
  onChange: (cover: { coverSrc?: string | null; coverAlt?: string }) => void;
};

const UPLOAD_ID = "cover";

export function CoverField({ src, alt, onChange }: Readonly<CoverFieldProps>) {
  const fileInput = useRef<HTMLInputElement>(null);
  const upload = useSyncExternalStore(
    subscribe,
    () => getUpload(UPLOAD_ID),
    () => undefined,
  );

  async function send(file: File | undefined) {
    if (!file) return;
    const url = await uploadImage(UPLOAD_ID, file);
    if (url) onChange({ coverSrc: url });
  }

  const pick = () => fileInput.current?.click();
  const input = (
    <input
      ref={fileInput}
      type="file"
      accept="image/*"
      hidden
      onChange={(event) => {
        send(event.target.files?.[0]);
        event.target.value = "";
      }}
    />
  );

  if (upload?.failed) {
    return (
      <div className={styles.failed} role="alert">
        <Icon name="alert" />
        <p>
          <strong>Não foi possível enviar “{upload.file.name}”.</strong>
        </p>
        <p>O arquivo passa de 10 MB, não é uma imagem ou a conexão caiu.</p>
        <div className={styles.actions}>
          <Button onClick={() => send(upload.file)}>
            <Icon name="sync" />
            Tentar de novo
          </Button>
          <Button variant="invisible" onClick={() => removeUpload(UPLOAD_ID)}>
            Remover
          </Button>
        </div>
      </div>
    );
  }

  if (upload) {
    return (
      <figure
        className={`${styles.cover} ${styles.uploading}`}
        aria-busy="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- prévia local do arquivo */}
        <img src={upload.preview} alt="" />
        <div
          className={styles.progress}
          role="progressbar"
          aria-label="Enviando capa"
          aria-valuenow={upload.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${upload.progress}%` }} />
        </div>
      </figure>
    );
  }

  if (!src) {
    return (
      <>
        <button
          type="button"
          className={`${styles.cover} ${styles.empty}`}
          onClick={pick}
          onPaste={(event) => send(event.clipboardData.files[0])}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            send(event.dataTransfer.files[0]);
          }}
        >
          <Icon name="image" />
          <span>Colar, arrastar ou escolher capa</span>
          <span>1200 × 630</span>
        </button>
        {input}
      </>
    );
  }

  return (
    <div className={styles.wrap}>
      <figure className={styles.cover}>
        {/* eslint-disable-next-line @next/next/no-img-element -- capa enviada pelo autor */}
        <img src={src} alt={alt} />
      </figure>
      <div className={styles.tools}>
        <Button onClick={pick}>
          <Icon name="image" />
          Trocar
        </Button>
        <Button
          iconOnly
          aria-label="Remover capa"
          onClick={() => onChange({ coverSrc: null, coverAlt: "" })}
        >
          <Icon name="trash" />
        </Button>
      </div>
      <Field id="cover-alt">
        <input
          id="cover-alt"
          value={alt}
          placeholder="Descreva a capa (alt)"
          aria-label="Descrição da capa (alt)"
          onChange={(event) => onChange({ coverAlt: event.target.value })}
        />
      </Field>
      {input}
    </div>
  );
}
