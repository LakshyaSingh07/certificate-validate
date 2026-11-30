import { defineConfig } from "vitest/config";

export default defineConfig({ resolve: { alias: { "@": import.meta.dirname, "server-only": `${import.meta.dirname}/tests/mocks/server-only.ts` } }, test: { include: ["tests/integration/**/*.test.ts"], environment: "node" } });
