import { expect, type Page } from '@playwright/test';
import { filters, targetId } from './case';
import { test } from './fixtures';

const title = 'Analista de automação de testes';
const empty = 'Nenhum resultado encontrado.';
const failure = 'Não foi possível carregar os dados.';

async function search(page: Page, mode: string, level: string) {
  await page.goto('/vagas');
  await page
    .getByRole('textbox', { name: 'Busca', exact: true })
    .fill(filters.search);
  await page
    .getByRole('combobox', { name: 'Modalidade' })
    .selectOption({ label: mode });
  await page
    .getByRole('combobox', { name: 'Senioridade' })
    .selectOption({ label: level });
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page).toHaveURL(
    (url) => url.searchParams.get('search') === filters.search,
  );
  await expect(page.getByText('3 filtros aplicados')).toBeVisible();
}

async function evidence(page: Page, name: string) {
  // A navegação do Next pode iniciar uma rolagem suave com o cabeçalho fixo.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await test.info().attach(`${name}.png`, {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
}

test(
  'Busca por automação, Remoto e Sênior abre o detalhe correto',
  { tag: '@principal' },
  async ({ page }) => {
    await search(page, 'Remoto', 'Sênior');
    const main = page.getByRole('main');
    await expect(
      main.getByText('1 vaga encontrada com estes critérios', { exact: true }),
    ).toBeVisible();
    await expect(
      main.getByRole('heading', { name: title, level: 3 }),
    ).toBeVisible();
    await expect(main.getByText('Órbita Fictícia')).toBeVisible();
    await expect(main.getByText('Remoto · CLT')).toBeVisible();
    const details = main.getByRole('link', { name: 'Ver detalhes' });
    await expect(details).toHaveCount(1);
    await expect(details).toHaveAttribute('href', `/vagas/${targetId}`);
    await evidence(page, 'resultado');
    await details.click();

    await expect(page).toHaveURL(`/vagas/${targetId}`);
    const job = page.getByRole('article');
    await expect(
      job.getByRole('heading', { level: 1, name: title }),
    ).toBeVisible();
    for (const field of [
      'Publicada',
      'Órbita Fictícia',
      'Remoto',
      'Sênior',
      'Recife, PE',
      'R$ 9.000 - R$ 12.000',
      'Playwright',
      'Crie testes de ponta a ponta para o portal de entregas.',
    ]) {
      await expect(job.getByText(field, { exact: true })).toBeVisible();
    }
    const summary = page.getByRole('complementary');
    await expect(summary.getByText('CLT')).toBeVisible();
    await expect(
      summary.getByRole('link', { name: 'Acessar candidatura' }),
    ).toHaveAttribute('href', 'https://candidaturas.invalid/qa');
    await evidence(page, 'detalhe');
  },
);

test('Mudar a modalidade na página 2 volta à primeira página de resultados', async ({
  page,
}) => {
  await page.goto('/vagas');
  const pagination = page.getByRole('navigation', { name: 'Paginação' });
  await pagination.getByRole('link', { name: 'Próxima' }).click();
  await expect(pagination).toContainText('Página 2 de 2');
  await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
  await page
    .getByRole('combobox', { name: 'Modalidade' })
    .selectOption({ label: 'Remoto' });
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get('page') === '1' &&
      url.searchParams.get('workMode') === 'REMOTE',
  );
  await expect(pagination).toContainText('Página 1 de 2');
  await expect(
    page.getByText('11 vagas encontradas com estes critérios'),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
});

test('Automação híbrida júnior sem vagas orienta a ajustar os filtros', async ({
  page,
}) => {
  await search(page, 'Híbrido', 'Júnior');
  await expect(page.getByRole('heading', { name: empty })).toBeVisible();
  await expect(
    page.getByText('0 vagas encontradas com estes critérios'),
  ).toBeVisible();
  await expect(
    page.getByText('Ajuste os filtros ou limpe a busca para ver mais vagas.'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver detalhes' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: failure })).toHaveCount(0);
  await evidence(page, 'vazio');
});

test('A mesma consulta com a API desligada mostra erro de conexão e não uma lista vazia', async ({
  page,
  api,
}) => {
  await search(page, 'Remoto', 'Sênior');
  await expect(
    page.getByText('1 vaga encontrada com estes critérios', { exact: true }),
  ).toBeVisible();
  await api.close();
  await page.reload();
  await expect(page.getByRole('heading', { name: failure })).toBeVisible();
  await expect(
    page.getByText('Não foi possível conectar com a API.', { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: empty })).toHaveCount(0);
  await expect(
    page.getByText('0 vagas encontradas com estes critérios'),
  ).toHaveCount(0);
  await evidence(page, 'indisponivel');
});
