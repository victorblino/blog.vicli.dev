"use client";

import { AdminBar } from "@/components/admin-bar/admin-bar";
import { Button, ButtonLink } from "@/components/button/button";
import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { CoverField } from "@/components/cover-field/cover-field";
import { Field } from "@/components/field/field";
import { Icon } from "@/components/icon/icon";
import { Notice } from "@/components/notice/notice";
import { PostBody } from "@/components/post-body/post-body";
import { PostToc } from "@/components/post-toc/post-toc";
import { SignIn } from "@/components/sign-in/sign-in";
import { TagInput } from "@/components/tag-input/tag-input";
import { authClient } from "@/lib/auth-client";
import { longDate, time } from "@/lib/dates";
import {
  deleteConfirm,
  effectiveSlug,
  hasUnpublishedChanges,
  readingTime,
  slugFormatError,
  slugify,
  type AdminPost,
  type Draft,
  type SlugError,
} from "@/lib/drafts";
import { tableOfContents } from "@/lib/post-html";
import { isUploading, subscribe } from "@/lib/uploads";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import type { Editor } from "@tiptap/react";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./post-editor.module.css";

type Status =
  | "new"
  | "dirty"
  | "saving"
  | "saved"
  | "offline"
  | "failed"
  | "expired"
  | "conflict";

type Action = "publish" | "unpublish" | "discard" | "delete";

type Loaded = { post: AdminPost; slugError: SlugError | null };

const toDraft = ({ title, slug, tags, coverSrc, coverAlt, html }: Draft) => ({
  title,
  slug,
  tags,
  coverSrc,
  coverAlt,
  html,
});

const SAVE_DELAY = 1500;

export function PostEditor({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const backupKey = `draft:${id}`;

  const [post, setPost] = useState<AdminPost | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loadError, setLoadError] = useState<
    "missing" | "expired" | "failed"
  >();
  const [status, setStatus] = useState<Status>("saved");
  const [serverSlugError, setServerSlugError] = useState<SlugError | null>(
    null,
  );
  const [busy, setBusy] = useState<Action | null>(null);
  const [confirm, setConfirm] = useState<Exclude<Action, "publish"> | null>(
    null,
  );
  const [bodyKey, setBodyKey] = useState(0);
  const uploading = useSyncExternalStore(subscribe, isUploading, () => false);

  const draftRef = useRef(draft);
  const versionRef = useRef(0);
  const dirtyRef = useRef(false);
  const savingRef = useRef<Promise<void> | null>(null);
  const editorRef = useRef<Editor | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  function accept({ post, slugError }: Loaded) {
    versionRef.current = post.version;
    setPost(post);
    setServerSlugError(slugError);
  }

  function replaceDraft(next: Draft) {
    draftRef.current = next;
    setDraft(next);
    setBodyKey((key) => key + 1);
  }

  async function show(response: Response | null) {
    if (!response?.ok) {
      if (response?.status === 404) setLoadError("missing");
      else if (response?.status === 401) setLoadError("expired");
      else setLoadError("failed");
      return;
    }

    const loaded: Loaded = await response.json();
    accept(loaded);
    const backup = JSON.parse(localStorage.getItem(backupKey) ?? "null");
    if (backup?.version === loaded.post.version) {
      replaceDraft(backup.draft);
      dirtyRef.current = true;
      setStatus("dirty");
    } else {
      localStorage.removeItem(backupKey);
      replaceDraft(toDraft(loaded.post));
      setStatus(loaded.post.version === 1 ? "new" : "saved");
    }
  }

  async function save() {
    const sent = draftRef.current;
    if (!sent) return;

    const response = await fetch(`/api/posts/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft: sent, version: versionRef.current }),
    }).catch(() => null);

    if (!response) return setStatus("offline");
    if (response.status === 401) return setStatus("expired");
    if (response.status === 409) {
      accept(await response.json());
      return setStatus("conflict");
    }
    if (!response.ok) return setStatus("failed");

    accept(await response.json());
    if (draftRef.current === sent) {
      dirtyRef.current = false;
      localStorage.removeItem(backupKey);
      setStatus("saved");
    }
  }

  function saveNow() {
    savingRef.current ??= save().finally(() => {
      savingRef.current = null;
    });
    return savingRef.current;
  }

  async function flush() {
    await savingRef.current;
    if (dirtyRef.current) await saveNow();
    return !dirtyRef.current;
  }

  function change(patch: Partial<Draft>) {
    const current = draftRef.current;
    if (!current) return;
    const next = { ...current, ...patch };
    draftRef.current = next;
    dirtyRef.current = true;
    setDraft(next);
    localStorage.setItem(
      backupKey,
      JSON.stringify({ draft: next, version: versionRef.current }),
    );
    setStatus((current) =>
      current === "expired" || current === "conflict" ? current : "dirty",
    );
  }

  useEffect(() => {
    if (titleRef.current)
      titleRef.current.textContent = draftRef.current?.title ?? "";
  }, [bodyKey]);

  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .catch(() => null)
      .then(show);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- carrega uma vez por post
  }, [id]);

  useEffect(() => {
    if (status !== "dirty") return;
    const timer = setTimeout(async () => {
      setStatus("saving");
      await saveNow();
      if (dirtyRef.current)
        setStatus((current) => (current === "saving" ? "dirty" : current));
    }, SAVE_DELAY);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reinicia a espera a cada alteração
  }, [status, draft]);

  useEffect(() => {
    const retry = () => {
      if (dirtyRef.current) setStatus("dirty");
    };
    async function checkOtherTab() {
      if (document.visibilityState !== "visible" || savingRef.current) return;
      const response = await fetch(`/api/posts/${id}`).catch(() => null);
      if (!response?.ok) return;
      const loaded: Loaded = await response.json();
      if (loaded.post.version !== versionRef.current) {
        accept(loaded);
        setStatus("conflict");
      }
    }
    window.addEventListener("online", retry);
    document.addEventListener("visibilitychange", checkOtherTab);
    return () => {
      window.removeEventListener("online", retry);
      document.removeEventListener("visibilitychange", checkOtherTab);
    };
  }, [id]);

  async function run(action: Action) {
    setBusy(action);
    if (action === "delete") {
      const response = await fetch(`/api/posts/${id}`, {
        method: "DELETE",
      }).catch(() => null);
      if (response?.ok) {
        localStorage.removeItem(backupKey);
        router.push("/admin");
        return;
      }
    } else if (await flush()) {
      const response = await fetch(`/api/posts/${id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, version: versionRef.current }),
      }).catch(() => null);
      if (response?.status === 401) setStatus("expired");
      else if (response?.status === 409) {
        accept(await response.json());
        setStatus("conflict");
      } else if (response?.ok) {
        const loaded: Loaded = await response.json();
        accept(loaded);
        if (action === "discard") replaceDraft(toDraft(loaded.post));
        else if (draftRef.current)
          draftRef.current = { ...draftRef.current, slug: loaded.post.slug };
        setDraft(draftRef.current);
      } else setStatus("failed");
    }
    setBusy(null);
    setConfirm(null);
  }

  if (loadError === "expired") {
    return (
      <>
        <AdminBar />
        <SignIn expired />
      </>
    );
  }
  if (loadError) {
    return (
      <>
        <AdminBar>
          <Button
            variant="invisible"
            onClick={() =>
              authClient.signOut().then(() => router.push("/admin"))
            }
          >
            <Icon name="signout" />
            Sair
          </Button>
        </AdminBar>
        {loadError === "missing" ? (
          <Notice
            title="Post não encontrado."
            text="Ele pode ter sido excluído. Rascunhos excluídos não voltam."
          >
            <Link href="/admin">Voltar aos posts</Link>
          </Notice>
        ) : (
          <Notice
            title="Não foi possível abrir o post."
            text="O banco não respondeu. Tente de novo em alguns segundos."
          >
            <Button onClick={() => location.reload()}>
              <Icon name="sync" />
              Tentar de novo
            </Button>
          </Notice>
        )}
      </>
    );
  }

  if (!post || !draft) return <EditorSkeleton />;

  const published = post.published;
  const changed = hasUnpublishedChanges(draft, published);
  const slug = effectiveSlug(draft);
  const slugError =
    (slug && slugFormatError(slug)) ||
    (serverSlugError?.slug === slug ? serverSlugError.message : null);
  const blocked = status === "expired" || status === "conflict";
  const title = draft.title.trim() || "Sem título";

  let publishLabel = "Publicar";
  if (published) publishLabel = changed ? "Atualizar post" : "Publicado";
  const canPublish =
    !blocked && !!draft.title.trim() && !slugError && (!published || changed);

  return (
    <>
      <AdminBar>
        <SaveStatus
          status={status}
          uploading={uploading}
          savedAt={post.editedAt}
          onRetry={() => setStatus("dirty")}
        />
        {published && (
          <ButtonLink
            variant="invisible"
            className={styles.view}
            href={`/${published.slug}`}
            target="_blank"
          >
            <Icon name="linkexternal" />
            Ver post
          </ButtonLink>
        )}
        <DropdownMenu.Root modal={false}>
          <DropdownMenu.Trigger asChild>
            <Button variant="invisible" iconOnly aria-label="Mais ações">
              <Icon name="kebabhorizontal" />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className={styles.menu}
              align="end"
              sideOffset={4}
            >
              {published && (
                <>
                  <DropdownMenu.Item className={styles.item} asChild>
                    <a href={`/${published.slug}`} target="_blank">
                      <Icon name="eye" />
                      Ver post
                    </a>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className={styles.item}
                    disabled={blocked}
                    onSelect={() => setConfirm("unpublish")}
                  >
                    <Icon name="eyeclosed" />
                    Despublicar
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className={styles.item}
                    disabled={blocked || !changed}
                    onSelect={() => setConfirm("discard")}
                  >
                    <Icon name="sync" />
                    Descartar alterações
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className={styles.divider} />
                </>
              )}
              <DropdownMenu.Item
                className={clsx(styles.item, styles.danger)}
                onSelect={() => setConfirm("delete")}
              >
                <Icon name="trash" />
                {published ? "Excluir post" : "Excluir rascunho"}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        <Button
          variant="primary"
          className={styles.publish}
          busy={busy === "publish"}
          disabled={!canPublish}
          onClick={() => run("publish")}
        >
          {busy === "publish" ? "Publicando…" : publishLabel}
        </Button>
      </AdminBar>

      {status === "conflict" && (
        <div className={styles.banner} role="alert">
          <p>
            <Icon name="alert" />
            Este rascunho foi salvo em outra aba às {time(post.editedAt)}.
            Recarregue para não apagar o que foi escrito lá.
          </p>
          <Button
            onClick={() => {
              localStorage.removeItem(backupKey);
              location.reload();
            }}
          >
            <Icon name="sync" />
            Recarregar
          </Button>
        </div>
      )}
      {status === "expired" && (
        <div className={clsx(styles.banner, styles.danger)} role="alert">
          <p>
            <Icon name="alert" />
            Sua sessão expirou. O texto está guardado neste navegador; entre de
            novo para salvar no blog.
          </p>
          <Button
            onClick={() =>
              authClient.signIn.social({
                provider: "twitch",
                callbackURL: location.pathname,
                errorCallbackURL: "/admin",
              })
            }
          >
            Entrar de novo
          </Button>
        </div>
      )}

      <article className={styles.post}>
        <CoverField
          src={draft.coverSrc}
          alt={draft.coverAlt}
          onChange={change}
        />
        <header className={styles.header}>
          <h1
            ref={titleRef}
            className={styles.title}
            contentEditable="plaintext-only"
            role="textbox"
            aria-label="Título"
            data-placeholder="Título"
            data-empty={!draft.title || undefined}
            suppressContentEditableWarning
            onInput={(event) =>
              change({
                title: (event.currentTarget.textContent ?? "").replace(
                  /\n/g,
                  " ",
                ),
              })
            }
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              editorRef.current?.commands.focus("start");
            }}
          />
          {draft.title && (
            <p className={styles.meta}>
              <span>
                {post.publishedAt ? longDate(post.publishedAt) : "Rascunho"}
              </span>
              <span>{readingTime(draft.html)} min de leitura</span>
            </p>
          )}
          <Field id="slug" label="Slug" error={slugError}>
            <span className={styles.prefix}>blog.vicli.dev/</span>
            <input
              id="slug"
              value={draft.slug}
              placeholder={slugify(draft.title) || "gerado-do-titulo"}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={!!slugError}
              aria-describedby={slugError ? "slug-error" : undefined}
              onChange={(event) =>
                change({ slug: event.target.value.replaceAll(/\s/g, "-") })
              }
            />
          </Field>
          <TagInput
            id="tags"
            tags={draft.tags}
            onChange={(tags) => change({ tags })}
          />
        </header>
        <PostToc
          items={tableOfContents(draft.html)}
          onSelect={(index) =>
            editorRef.current?.view.dom
              .querySelectorAll("h2, h3")
              [index]?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        />
        <PostBody
          key={bodyKey}
          html={draft.html}
          onChange={(html) => change({ html })}
          editorRef={editorRef}
        />
      </article>

      {confirm && (
        <ConfirmDialog
          {...CONFIRMS[confirm](title, Boolean(published))}
          busy={busy === confirm}
          onConfirm={() => run(confirm)}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  );
}

const CONFIRMS = {
  delete: deleteConfirm,
  unpublish: (title: string) => ({
    title: "Despublicar post?",
    text: `“${title}” sai do blog e volta para os rascunhos. O endereço passa a dar 404 até você publicar de novo.`,
    confirm: "Despublicar",
  }),
  discard: (title: string) => ({
    title: "Descartar alterações?",
    text: `“${title}” volta a ser igual ao que está publicado. O que você mudou depois da última publicação se perde.`,
    confirm: "Descartar alterações",
    danger: true,
  }),
};

type SaveStatusProps = {
  status: Status;
  uploading: boolean;
  savedAt: string;
  onRetry: () => void;
};

function SaveStatus({
  status,
  uploading,
  savedAt,
  onRetry,
}: Readonly<SaveStatusProps>) {
  let content: React.ReactNode;
  if (uploading) {
    content = (
      <>
        <span className={styles.spinner} aria-hidden="true" />
        Enviando imagem…
      </>
    );
  } else if (status === "new") content = "Ainda não salvo";
  else if (status === "dirty" || status === "saving") content = "Salvando…";
  else if (status === "saved") {
    content = (
      <>
        <Icon name="check" />
        <span className={styles.long}>Rascunho salvo às</span> {time(savedAt)}
      </>
    );
  } else if (status === "offline") {
    content = (
      <>
        <Icon name="alert" />
        Sem conexão<span className={styles.long}> · salvo neste navegador</span>
      </>
    );
  } else if (status === "failed") {
    content = (
      <>
        <Icon name="alert" />
        <span className={styles.long}>Não foi possível salvar</span>
        <button type="button" className={styles.retry} onClick={onRetry}>
          Tentar de novo
        </button>
      </>
    );
  } else if (status === "expired") {
    content = (
      <>
        <Icon name="alert" />
        <span className={styles.long}>Salvo só</span> neste navegador
      </>
    );
  } else {
    content = (
      <>
        <Icon name="alert" />
        <span className={styles.long}>Salvamento</span> pausado
      </>
    );
  }

  const error =
    !uploading && ["failed", "expired", "conflict"].includes(status);
  return (
    <span className={clsx(styles.status, error && styles.error)} role="status">
      {content}
    </span>
  );
}

function EditorSkeleton() {
  return (
    <>
      <AdminBar>
        <span className={styles.status} />
        <Button variant="invisible" iconOnly aria-label="Mais ações" disabled>
          <Icon name="kebabhorizontal" />
        </Button>
        <Button variant="primary" className={styles.publish} disabled>
          Publicar
        </Button>
      </AdminBar>
      <article
        className={styles.post}
        aria-busy="true"
        aria-label="Carregando post"
      >
        <div className={styles.coverSkeleton} />
        <div className={styles.header}>
          <span
            className={styles.skeleton}
            style={{ width: "90%", height: 20 }}
          />
          <span
            className={styles.skeleton}
            style={{ width: "60%", height: 20 }}
          />
          <span className={styles.skeleton} style={{ width: "30ch" }} />
        </div>
        <div className={styles.header}>
          {["100%", "96%", "70%", "100%", "88%"].map((width, index) => (
            <span key={index} className={styles.skeleton} style={{ width }} />
          ))}
        </div>
      </article>
    </>
  );
}
