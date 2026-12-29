import { defineConfig, devices } from "@playwright/test";

process.loadEnvFile(".env.local");

const PORTA = 3100;

export default defineConfig({
  testDir: "./tests",
  timeout: 20_000,
  maxFailures: 6,
  // Os testes dividem um usuário e trocam a senha dele, por isso rodam em ordem.
  workers: 1,
  use: { baseURL: `http://localhost:${PORTA}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORTA}`,
    url: `http://localhost:${PORTA}/login`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
