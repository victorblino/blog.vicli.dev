"use client";

import { AdminBar } from "@/components/admin-bar/admin-bar";
import {
  AdminPostList,
  AdminPostListSkeleton,
} from "@/components/admin-post-list/admin-post-list";
import { Button } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { Notice } from "@/components/notice/notice";
import { SignIn } from "@/components/sign-in/sign-in";
import { SIGNED_IN, authClient } from "@/lib/auth-client";
import type { AdminListItem } from "@/lib/drafts";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type State =
  | { status: "loading" | "error" | "signedOut" | "expired" | "forbidden" }
  | { status: "ready"; posts: AdminListItem[]; now: Date };

export default function AdminPage() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    fetch("/api/posts")
      .catch(() => null)
      .then(async (response) => {
        if (response?.ok) {
          localStorage.setItem(SIGNED_IN, "1");
          const posts: AdminListItem[] = await response.json();
          setState({ status: "ready", posts, now: new Date() });
        } else if (response?.status === 401) {
          const expired = localStorage.getItem(SIGNED_IN) !== null;
          localStorage.removeItem(SIGNED_IN);
          setState({ status: expired ? "expired" : "signedOut" });
        } else {
          setState({
            status: response?.status === 403 ? "forbidden" : "error",
          });
        }
      });
  }, []);

  useEffect(load, [load]);

  async function newPost() {
    setCreating(true);
    const response = await fetch("/api/posts", { method: "POST" }).catch(
      () => null,
    );
    if (!response?.ok) return setCreating(false);
    const { id }: { id: string } = await response.json();
    router.push(`/admin/${id}`);
  }

  async function signOut() {
    localStorage.removeItem(SIGNED_IN);
    await authClient.signOut();
    setState({ status: "signedOut" });
  }

  if (
    state.status === "signedOut" ||
    state.status === "expired" ||
    state.status === "forbidden"
  ) {
    return (
      <>
        <AdminBar home />
        <SignIn
          expired={state.status === "expired"}
          forbidden={state.status === "forbidden"}
        />
      </>
    );
  }

  const empty = state.status === "ready" && state.posts.length === 0;

  return (
    <>
      <AdminBar home>
        <Button variant="invisible" onClick={signOut}>
          <Icon name="signout" />
          Sair
        </Button>
        {!empty && (
          <Button variant="primary" busy={creating} onClick={newPost}>
            {!creating && <Icon name="plus" />}
            Novo post
          </Button>
        )}
      </AdminBar>
      {state.status === "loading" && (
        <>
          <h1 className="sr-only">Posts</h1>
          <AdminPostListSkeleton />
        </>
      )}
      {state.status === "error" && (
        <Notice
          title="Não foi possível carregar os posts."
          text="O banco não respondeu. Seus rascunhos estão salvos; tente de novo em alguns segundos."
        >
          <Button
            onClick={() => {
              setState({ status: "loading" });
              load();
            }}
          >
            <Icon name="sync" />
            Tentar de novo
          </Button>
        </Notice>
      )}
      {empty && (
        <Notice
          title="Nenhum post ainda."
          text="Rascunhos salvam sozinhos. Publique quando quiser."
        >
          <Button variant="primary" busy={creating} onClick={newPost}>
            {!creating && <Icon name="plus" />}
            Escrever o primeiro
          </Button>
        </Notice>
      )}
      {state.status === "ready" && !empty && (
        <>
          <h1 className="sr-only">Posts</h1>
          <AdminPostList
            posts={state.posts}
            now={state.now}
            onDeleted={(id) =>
              setState({
                ...state,
                posts: state.posts.filter((post) => post.id !== id),
              })
            }
          />
        </>
      )}
    </>
  );
}
