import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
    resolve: {
        // Same "@/..." alias as tsconfig.json.
        alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
    },
    test: {
        // The tested files are plain logic: no DOM is needed, the few browser globals are stubbed.
        environment: "node",
        include: ["**/*.test.ts"],
        exclude: ["node_modules/**", ".next/**"],
        unstubGlobals: true,
    },
});
