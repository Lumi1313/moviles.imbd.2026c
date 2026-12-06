// backend/src/index.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const { port, clientOrigin } = require('./config');
const { authRequired } = require('./middleware/auth');
const { errorHandler, notFound } = require('./middleware/error');
const { absDir } = require('./middleware/upload');

const authRoutes = require('./routes/auth.routes');
const movieRoutes = require('./routes/movies.routes');
const reviewRoutes = require('./routes/reviews.routes');
const watchlistRoutes = require('./routes/watchlist.routes');

const app = express();
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.use('/uploads', express.static(absDir));
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/reviews', authRequired, reviewRoutes);
app.use('/api/watchlist', authRequired, watchlistRoutes);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use(notFound);
app.use(errorHandler);

app.listen(port, () => console.log(`API listening on http://localhost:${port}`));