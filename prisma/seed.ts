import { PrismaClient } from '@prisma/client'
// Import bcryptjs, fallback to a simple hash if not found
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')
  
  // Clear existing data (optional but useful for clean seed)
  await prisma.activityLog.deleteMany()
  await prisma.importError.deleteMany()
  await prisma.importBatch.deleteMany()
  await prisma.articleTag.deleteMany()
  await prisma.article.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.projectMember.deleteMany()
  await prisma.project.deleteMany()
  await prisma.organizationMember.deleteMany()
  await prisma.organization.deleteMany()
  await prisma.user.deleteMany()

  // 1. Create Tags
  const tags = await Promise.all([
    prisma.tag.create({ data: { name: 'AI' } }),
    prisma.tag.create({ data: { name: 'Oncology' } }),
    prisma.tag.create({ data: { name: 'Screening' } }),
    prisma.tag.create({ data: { name: 'Review' } }),
  ])
  console.log('Created tags.')

  const passwordHash = await bcrypt.hash('password123', 10)

  // 2. Create Users
  const owner = await prisma.user.create({
    data: {
      name: 'Owner User',
      email: 'owner@example.com',
      passwordHash,
    }
  })

  const reviewer = await prisma.user.create({
    data: {
      name: 'Reviewer User',
      email: 'reviewer@example.com',
      passwordHash,
    }
  })
  console.log('Created users.')

  // 3. Create Organization
  const org = await prisma.organization.create({
    data: {
      name: 'EasySLR Medical Research Org',
      members: {
        create: [
          { userId: owner.id, role: 'OWNER' },
          { userId: reviewer.id, role: 'MEMBER' },
        ]
      }
    }
  })
  console.log('Created organization.')

  // 4. Create Projects
  const project1 = await prisma.project.create({
    data: {
      name: 'AI in Oncology Screening',
      description: 'Systematic review of AI models used for early stage oncology screening.',
      organizationId: org.id,
      members: {
        create: [
          { userId: owner.id, role: 'OWNER' },
          { userId: reviewer.id, role: 'REVIEWER' },
        ]
      }
    }
  })

  const project2 = await prisma.project.create({
    data: {
      name: 'General Systematic Reviews',
      description: 'A secondary project for assorted systematic literature reviews.',
      organizationId: org.id,
      members: {
        create: [
          { userId: owner.id, role: 'OWNER' },
        ]
      }
    }
  })
  console.log('Created projects.')

  // 5. Create 25 Sample Articles for project1
  const statuses = ['PENDING', 'INCLUDED', 'EXCLUDED', 'MAYBE']
  const priorities = ['LOW', 'MEDIUM', 'HIGH']
  
  const articlesData = Array.from({ length: 25 }).map((_, i) => ({
    projectId: project1.id,
    pmid: `345678${i.toString().padStart(2, '0')}`,
    doi: `10.1038/s41591-02${i}-000${i}-x`,
    title: `Sample Article Title ${i + 1}: Investigating AI in Medical Contexts`,
    authors: `Author A, Author B, Author C`,
    firstAuthor: `Author A`,
    journalBook: i % 2 === 0 ? `Nature Medicine` : `The Lancet Oncology`,
    publicationYear: `202${i % 4}`,
    reviewStatus: statuses[i % 4],
    priority: priorities[i % 3],
    reviewerNotes: i % 5 === 0 ? 'Interesting findings regarding false positive rates.' : null,
  }))

  for (let i = 0; i < articlesData.length; i++) {
    const data = articlesData[i];
    const article = await prisma.article.create({ data })
    
    // Randomly assign 1-2 tags
    await prisma.articleTag.create({
      data: {
        articleId: article.id,
        tagId: tags[i % 4].id
      }
    })
    
    if (i % 2 === 0) {
      await prisma.articleTag.create({
        data: {
          articleId: article.id,
          tagId: tags[(i + 1) % 4].id
        }
      })
    }
  }

  console.log('Created 25 sample articles with tags.')
  console.log('Seed completed successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
