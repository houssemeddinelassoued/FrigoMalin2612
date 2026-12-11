import { defineConfig } from '@playwright/test';

// Le service worker n'existe qu'en build de production : on teste donc `vite preview`.
export default defineConfig({
  testDir: './tests/pwa',
  use: {
    baseURL: 'http://127.0.0.1:4174',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4174',
    url: 'http://127.0.0.1:4174/FrigoMalin2612/',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
