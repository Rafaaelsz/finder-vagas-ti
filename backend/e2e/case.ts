export const apiPort = 3434;
export const apiUrl = `http://127.0.0.1:${apiPort}`;
export const webUrl = 'http://127.0.0.1:3100';

export const filters = {
  search: 'automação',
  workMode: 'REMOTE',
  seniorityLevel: 'SENIOR',
};

export const targetId = 'cqa0000000000000000000001';
export const closedId = 'cqa0000000000000000000002';

// Mesmo com um .env de desenvolvimento, migrations, seed e Fastify usam só o Compose de QA.
export const databaseUrl =
  'postgresql://finder_qa:finder_qa@127.0.0.1:55432/finder_qa?schema=public';
