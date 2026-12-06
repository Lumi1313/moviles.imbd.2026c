// backend/src/seed.js
const bcrypt = require('bcrypt');
const prisma = require('./lib/prisma');

async function main() {
  const hash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: { email: 'demo@example.com', password: hash, name: 'Demo User' },
  });

  const movie = await prisma.movie.upsert({
    where: { tmdbId: 550 },
    update: {},
    create: {
      tmdbId: 550,
      title: 'Fight Club',
      overview: 'A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression.',
      posterPath: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
      backdropPath: '/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
      releaseDate: '1999-10-15',
      voteAverage: 8.4,
    },
  });

  await prisma.review.upsert({
    where: { userId_movieId: { userId: user.id, movieId: movie.id } },
    update: {},
    create: { userId: user.id, movieId: movie.id, rating: 9, body: 'A classic.' },
  });

  await prisma.watchlistItem.upsert({
    where: { userId_movieId: { userId: user.id, movieId: movie.id } },
    update: {},
    create: { userId: user.id, movieId: movie.id },
  });

  console.log('Seed complete. Login: demo@example.com / password123');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());