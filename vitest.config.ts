import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": import.meta.dirname, "server-only": `${import.meta.dirname}/tests/mocks/server-only.ts` } },
  test: { include: ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"], environment: "jsdom", setupFiles: ["./tests/setup.ts"], coverage: { reporter: ["text", "html"], include: ["lib/**/*.ts"] } },
});
