// backend/src/routes/movies.routes.js
const express = require('express');
const axios = require('axios');
const prisma = require('../lib/prisma');
const { tmdbApiKey } = require('../config');
const { authRequired } = require('../middleware/auth');
const { searchQuerySchema, tmdbIdParamSchema, ensureMovieSchema } = require('../validators/movies');

const router = express.Router();
const TMDB = 'https://api.themoviedb.org/3';

router.get('/search', authRequired, async (req, res, next) => {
  try {
    const { q } = searchQuerySchema.parse(req.query);
    if (!tmdbApiKey) return res.status(500).json({ error: 'TMDB_API_KEY not configured' });
    const { data } = await axios.get(`${TMDB}/search/movie`, {
      params: { api_key: tmdbApiKey, query: q, include_adult: false },
      timeout: 10000,
    });
    res.json({ results: data.results.map((m) => ({
      tmdbId: m.id, title: m.title, overview: m.overview,
      posterPath: m.poster_path, backdropPath: m.backdrop_path,
      releaseDate: m.release_date, voteAverage: m.vote_average,
    })) });
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    if (e.response) return res.status(502).json({ error: 'TMDB request failed' });
    next(e);
  }
});

router.get('/popular', authRequired, async (req, res, next) => {
  try {
    if (!tmdbApiKey) return res.status(500).json({ error: 'TMDB_API_KEY not configured' });
    const { data } = await axios.get(`${TMDB}/movie/popular`, {
      params: { api_key: tmdbApiKey },
      timeout: 10000,
    });
    res.json({ results: data.results.map((m) => ({
      tmdbId: m.id, title: m.title, overview: m.overview,
      posterPath: m.poster_path, backdropPath: m.backdrop_path,
      releaseDate: m.release_date, voteAverage: m.vote_average,
    })) });
  } catch (e) { next(e); }
});

router.post('/ensure', authRequired, async (req, res, next) => {
  try {
    const data = ensureMovieSchema.parse(req.body);
    const movie = await prisma.movie.upsert({
      where: { tmdbId: data.tmdbId },
      update: {},
      create: data,
    });
    res.json(movie);
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

router.get('/:tmdbId', authRequired, async (req, res, next) => {
  try {
    const { tmdbId } = tmdbIdParamSchema.parse(req.params);
    const movie = await prisma.movie.findUnique({
      where: { tmdbId },
      include: {
        reviews: { include: { user: { select: { id: true, name: true, avatar: true } } }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!movie) return res.status(404).json({ error: 'Movie not cached' });
    res.json(movie);
  } catch (e) {
    if (e.name === 'ZodError') return res.status(400).json({ error: e.errors });
    next(e);
  }
});

module.exports = router;