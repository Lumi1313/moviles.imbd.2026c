// backend/src/routes/watchlist.routes.js
const express = require('express');
const prisma = require('../lib/prisma');
const { authRequired } = require('../middleware/auth');
const { watchlistSchema } = require('../validators/reviews');

const router = express.Router();

router.get('/', authRequired, async (req, res, next) => {
  try {
    const items = await prisma.watchlistItem.findMany({
      where: { userId: req.userId },
      include: { movie: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(items);
  } catch (e) { next(e); }
});

router.post('/', authRequired, async (req, res, next) => {
  try {
    const { movieId } = watchlistSchema.parse(req.body);
    const movie = await prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) return res.status(404).json({ error: 'Movie not found' });
    const existing = await prisma.watchlistItem.findUnique({
      where: { userId_movieId: { userId: req.userId, movieId } },
    });
    if (existing) return res.status(409).json({ error: 'Already in watchlist' });
    const item = await prisma.watchlistItem.create({
      data: { userId: req.userId, movieId },
      include: { movie: true },
    });
    res.status(201).json(item);
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.delete('/:id', authRequired, async (req, res, next) => {
  try {
    const item = await prisma.watchlistItem.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ error: 'Not found' });
    if (item.userId !== req.userId) return res.status(403).json({ error: 'Forbidden' });
    await prisma.watchlistItem.delete({ where: { id: item.id } });
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;