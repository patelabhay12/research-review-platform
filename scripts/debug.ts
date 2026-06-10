import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const batches = await prisma.importBatch.findMany({
    orderBy: { createdAt: 'desc' },
    take: 2,
    include: { errors: true }
  });
  console.log(JSON.stringify(batches, null, 2));
}
main().finally(() => prisma.$disconnect());
