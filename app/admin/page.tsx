import "@/components/tiptap/styles/_keyframe-animations.scss";
import "@/components/tiptap/styles/_variables.scss";
import { SimpleEditor } from "@/components/tiptap/templates/simple/simple-editor";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { SignIn } from "./sign-in";

export default async function Admin() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session ? <SimpleEditor /> : <SignIn />;
}
