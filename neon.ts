import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Declare your Neon services here
  preview: {
    realtime: true,
  },
  auth: true,
  functions: {
    assistant: {
      name: "ICRAFTCV AI & ATS Assistant",
      source: "./functions/assistant/index.ts",
      env: {
        GEMINI_API_KEY: { value: process.env.GEMINI_API_KEY, required: true },
        GEMINI_MODEL: {
          value: process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite",
          required: false,
        },
      },
    },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
