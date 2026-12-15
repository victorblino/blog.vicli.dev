"use client";

import { Button } from "@/components/button/button";
import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { Icon } from "@/components/icon/icon";
import { editedLabel, shortDate } from "@/lib/dates";
import { deleteConfirm, type AdminListItem } from "@/lib/drafts";
import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import styles from "./admin-post-list.module.css";

type RowProps = { post: AdminListItem; now: Date; onDelete: () => void };

function Row({ post, now, onDelete }: Readonly<RowProps>) {
  return (
    <li className={styles.item}>
      <Link className={styles.row} href={`/admin/${post.id}`}>
        <span className={styles.main}>
          <span className={clsx(styles.title, !post.title && styles.untitled)}>
            {post.title || "Sem título"}
          </span>
          {post.changed && (
            <span className={styles.label}>Alterações não publicadas</span>
          )}
        </span>
        {post.publishedAt ? (
          <time className={styles.date} dateTime={post.publishedAt}>
            {shortDate(post.publishedAt)}
          </time>
        ) : (
          <span className={styles.date}>{editedLabel(post.editedAt, now)}</span>
        )}
      </Link>
      <Button
        variant="invisible"
        iconOnly
        className={styles.delete}
        aria-label={`Excluir “${post.title || "Sem título"}”`}
        onClick={onDelete}
      >
        <Icon name="trash" />
      </Button>
    </li>
  );
}

type AdminPostListProps = {
  posts: AdminListItem[];
  now: Date;
  onDeleted: (id: string) => void;
};

export function AdminPostList({
  posts,
  now,
  onDeleted,
}: Readonly<AdminPostListProps>) {
  const [deleting, setDeleting] = useState<AdminListItem | null>(null);
  const [busy, setBusy] = useState(false);

  async function remove(post: AdminListItem) {
    setBusy(true);
    const response = await fetch(`/api/posts/${post.id}`, {
      method: "DELETE",
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) return;
    setDeleting(null);
    onDeleted(post.id);
  }

  const sections = Map.groupBy(
    posts,
    (post) => post.publishedAt?.slice(0, 4) ?? "Rascunhos",
  );

  return (
    <div className={styles.sections}>
      {[...sections].map(([heading, list]) => (
        <section key={heading} className={styles.section}>
          <h2 className={styles.heading}>
            {heading} <span className={styles.counter}>{list.length}</span>
          </h2>
          <ul className={styles.posts}>
            {list.map((post) => (
              <Row
                key={post.id}
                post={post}
                now={now}
                onDelete={() => setDeleting(post)}
              />
            ))}
          </ul>
        </section>
      ))}
      {deleting && (
        <ConfirmDialog
          {...deleteConfirm(
            deleting.title || "Sem título",
            Boolean(deleting.publishedAt),
          )}
          busy={busy}
          onConfirm={() => remove(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

const SKELETON = [
  ["11ch", ["70%", "48%", "62%"]],
  ["5ch", ["70%", "48%", "62%", "80%", "40%", "55%"]],
] as const;

export function AdminPostListSkeleton() {
  return (
    <div
      className={styles.sections}
      aria-busy="true"
      aria-label="Carregando posts"
    >
      {SKELETON.map(([heading, rows], index) => (
        <section key={index} className={styles.section}>
          <h2 className={styles.heading}>
            <span className={styles.skeleton} style={{ width: heading }} />
          </h2>
          <ul className={styles.posts}>
            {rows.map((width, row) => (
              <li key={row}>
                <span className={styles.row}>
                  <span className={styles.skeleton} style={{ width }} />
                  <span className={styles.skeleton} style={{ width: "6ch" }} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
