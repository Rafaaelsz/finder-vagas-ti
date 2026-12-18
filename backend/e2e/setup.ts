import { execSync } from 'node:child_process';
import { Prisma, PrismaClient } from '@prisma/client';
import { closedId, targetId, databaseUrl } from './case';

export default async function setup() {
  process.env.NODE_ENV = 'test';
  execSync('prisma migrate deploy', { stdio: 'inherit' });

  const db = new PrismaClient({ datasourceUrl: databaseUrl });
  const companyId = 'cqa0000000000000000000100';
  const base = {
    companyId,
    description: 'Manutenção de sistemas internos.',
    workMode: 'REMOTE',
    seniorityLevel: 'SENIOR',
    contractType: 'CLT',
    location: 'Recife, PE',
    status: 'PUBLISHED',
  } satisfies Partial<Prisma.JobCreateManyInput>;

  // Cada controle difere em um critério. Há 12 publicadas, 11 delas remotas.
  const jobs: Prisma.JobCreateManyInput[] = [
    {
      ...base,
      id: targetId,
      title: 'Analista de automação de testes',
      description: 'Crie testes de ponta a ponta para o portal de entregas.',
      salaryMin: 9000,
      salaryMax: 12000,
      externalUrl: 'https://candidaturas.invalid/qa',
    },
    { ...base, id: closedId, title: 'Automação de serviços', status: 'CLOSED' },
    {
      ...base,
      id: 'cqa0000000000000000000003',
      title: 'Automação de dados',
      workMode: 'HYBRID',
    },
    {
      ...base,
      id: 'cqa0000000000000000000004',
      title: 'Automação web',
      seniorityLevel: 'JUNIOR',
    },
    ...Array.from({ length: 9 }, (_, index) => ({
      ...base,
      id: `cqa000000000000000000001${index}`,
      title: `Engenharia de suporte – equipe ${index + 1}`,
    })),
  ];

  try {
    await db.$transaction(async (tx) => {
      // A FK em cascata remove somente as vagas e relações desta empresa de teste.
      await tx.company.deleteMany({ where: { id: companyId } });
      await tx.company.create({
        data: { id: companyId, name: 'Órbita Fictícia' },
      });
      await tx.job.createMany({
        data: jobs.map((job, index) => ({
          ...job,
          publishedAt: new Date(Date.UTC(2025, 0, 20 - index, 12)),
        })),
      });
      const tech = await tx.technology.upsert({
        where: { name: 'Playwright' },
        create: { name: 'Playwright' },
        update: {},
      });
      await tx.jobTechnology.create({
        data: { jobId: targetId, technologyId: tech.id },
      });
    });
    console.log(`Seed QA concluído com ${jobs.length} vagas fictícias.`);
  } finally {
    await db.$disconnect();
  }
}
