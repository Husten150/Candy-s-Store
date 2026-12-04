import { defineConfig } from "@neon/config/v1";

/**
 * Postgres is available on every Neon branch.
 * Managed Auth is provisioned as requested. The app currently retains its
 * existing Auth.js integration; see README.md before migrating login providers.
 */
export default defineConfig({
  auth: true
});