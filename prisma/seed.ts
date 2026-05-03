import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const leagues = [
    { name: 'goth', slug: 'goth', description: 'all black everything. darkness as aesthetic.' },
    { name: 'dark academia', slug: 'dark-academia', description: 'wool, books, candles, and melancholy.' },
    { name: 'vintage', slug: 'vintage', description: 'thrifted, found, inherited. pre-loved only.' },
    { name: 'streetwear', slug: 'streetwear', description: 'the street is the runway.' },
    { name: 'avant-garde', slug: 'avant-garde', description: 'fashion as art. no rules.' },
    { name: 'y2k', slug: 'y2k', description: 'low rise, butterfly clips, frosted tips.' },
    { name: 'harajuku', slug: 'harajuku', description: 'loud, layered, unapologetically expressive.' },
    { name: 'cottagecore', slug: 'cottagecore', description: 'linen, wildflowers, and slow mornings.' },
  ]

  for (const league of leagues) {
    await prisma.league.upsert({
      where: { slug: league.slug },
      update: {},
      create: league,
    })
  }

  console.log('leagues seeded.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
  