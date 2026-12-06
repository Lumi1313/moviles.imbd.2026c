// backend/src/validators/reviews.js
const { z } = require('zod');

const createReviewSchema = z.object({
  movieId: z.string().min(1),
  rating: z.number().int().min(1).max(10),
  body: z.string().min(1).max(2000),
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(10).optional(),
  body: z.string().min(1).max(2000).optional(),
}).refine((d) => d.rating !== undefined || d.body !== undefined, {
  message: 'Provide at least one field to update',
});

const watchlistSchema = z.object({
  movieId: z.string().min(1),
});

module.exports = { createReviewSchema, updateReviewSchema, watchlistSchema };