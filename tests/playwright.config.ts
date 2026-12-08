import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// .env lies in the repository root, one level above the tests folder
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export default defineConfig({
  testDir: './e2e',
  workers: 2,

  use: {
    baseURL: process.env.BASE_URL,
    trace: 'retain-on-failure'
  }
});
