import { test as base } from '@playwright/test';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { apiPort } from './case';

export const test = base.extend<{ api: FastifyInstance }>({
  api: [
    // eslint-disable-next-line no-empty-pattern -- O Playwright exige desestruturação mesmo sem dependências.
    async ({}, use) => {
      const app = await buildApp();
      await app.listen({ host: '127.0.0.1', port: apiPort });
      try {
        await use(app);
      } finally {
        if (app.server.listening) await app.close();
      }
    },
    { auto: true },
  ],
});
