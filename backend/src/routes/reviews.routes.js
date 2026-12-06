// backend/src/routes/reviews.routes.js
const express = require('express');
const prisma = require('../lib/prisma');
const { authRequired } = require('../middleware/auth');
const { createReviewSchema, updateReviewSchema } = require('../validators/reviews');

const router = express.Router();

router.post('/', authRequired, async (req, res, next) => {
  try {
    const data = createReviewSchema.parse(req.body);
    const movie = await prisma.movie.findUnique({ where: { id: data.movieId } });
    if (!movie) return res.status(404).json({ error: 'Movie not found' });
    const existing = await prisma.review.findUnique({
      where: { userId_movieId: { userId: req.userId, movieId: data.movieId } },
    });
    if (existing) return res.status(409).json({ error: 'You already reviewed this movie' });
    const review = await prisma.review.create({
      data: { ...data, userId: req.userId },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    res.status(201).json(review);
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.patch('/:id', authRequired, async (req, res, next) => {
  try {
    const data = updateReviewSchema.parse(req.body);
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (review.userId !== req.userId) return res.status(403).json({ error: 'Forbidden' });
    const updated = await prisma.review.update({ where: { id: review.id }, data });
    res.json(updated);
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.delete('/:id', authRequired, async (req, res, next) => {
  try {
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (review.userId !== req.userId) return res.status(403).json({ error: 'Forbidden' });
    await prisma.review.delete({ where: { id: review.id } });
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;