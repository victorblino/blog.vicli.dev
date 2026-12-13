import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import sonarjs from "eslint-plugin-sonarjs";
import { defineConfig, globalIgnores } from "eslint/config";

const tiptapGenerated = [
  "components/tiptap-*/**",
  "hooks/use-composed-ref.ts",
  "hooks/use-cursor-visibility.ts",
  "hooks/use-element-rect.ts",
  "hooks/use-is-breakpoint.ts",
  "hooks/use-menu-navigation.ts",
  "hooks/use-throttled-callback.ts",
  "hooks/use-tiptap-editor.ts",
  "hooks/use-unmount.ts",
  "hooks/use-window-size.ts",
  "lib/tiptap-utils.ts",
  "styles/_keyframe-animations.scss",
  "styles/_variables.scss",
  "scss.d.ts",
];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  sonarjs.configs.recommended,
  prettier,
  globalIgnores([
    ".next/**",
    "dist/**",
    ".vinext/**",
    ".wrangler/**",
    "next-env.d.ts",
    "worker-configuration.d.ts",
    ...tiptapGenerated,
  ]),
]);
