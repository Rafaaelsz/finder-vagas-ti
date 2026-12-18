import { expect } from '@playwright/test';
import { closedId, filters, targetId } from './case';
import { test } from './fixtures';

test('GET /jobs combina os três filtros e retorna só as publicadas por padrão', async ({
  request,
}, info) => {
  const response = await request.get('/jobs', { params: filters });
  await expect(response).toBeOK();
  const { data, meta } = await response.json();
  const ids = data.map((job: { id: string }) => job.id);

  await info.attach('consulta.json', {
    body: JSON.stringify(
      { url: response.url(), status: response.status(), ids, meta },
      null,
      2,
    ),
    contentType: 'application/json',
  });
  expect(meta.total).toBe(1);
  expect(ids).toEqual([targetId]);
  expect(ids).not.toContain(closedId);

  // Controle positivo: a encerrada satisfaz os mesmos filtros e existe no banco.
  const closed = await request.get('/jobs', {
    params: { ...filters, status: 'CLOSED' },
  });
  await expect(closed).toBeOK();
  expect(await closed.json()).toMatchObject({
    data: [{ id: closedId, status: 'CLOSED' }],
  });
});
