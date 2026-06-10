import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  await prisma.article.deleteMany({});
  console.log('Deleted all articles for a clean slate test.');
}
main().finally(() => prisma.$disconnect());
