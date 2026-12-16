"use client";

import { PostEditor } from "@/components/post-editor/post-editor";
import { useParams } from "next/navigation";

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  return <PostEditor key={id} id={id} />;
}
