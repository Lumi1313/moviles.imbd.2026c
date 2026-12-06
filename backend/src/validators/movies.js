// backend/src/validators/movies.js
const { z } = require('zod');

const searchQuerySchema = z.object({
  q: z.string().min(1).max(100),
});

const tmdbIdParamSchema = z.object({
  tmdbId: z.coerce.number().int().positive(),
});

const ensureMovieSchema = z.object({
  tmdbId: z.number().int().positive(),
  title: z.string().min(1),
  overview: z.string().default(''),
  posterPath: z.string().nullable().optional(),
  backdropPath: z.string().nullable().optional(),
  releaseDate: z.string().nullable().optional(),
  voteAverage: z.number().min(0).max(10).default(0),
});

module.exports = { searchQuerySchema, tmdbIdParamSchema, ensureMovieSchema };