import express from 'express';
import { ObjectId } from 'mongodb';

const movieFields = { title: 1, year: 1, genres: 1, genre: 1 };
const userFields = { name: 1, age: 1, gender: 1, occupation: 1, movies: 1 };
const validId = value => /^[a-f\d]{24}$/i.test(String(value ?? ''));

// Additive, read-only view endpoints for the reconstructed frontend.
// The original academic routes remain unchanged.
export function createDetailsRouter(db) {
  const router = express.Router();
  router.get('/movies/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid movie ID' });
    const id = new ObjectId(req.params.id);
    try {
      const movie = await db.collection('movies').findOne({ _id: id }, { projection: movieFields });
      if (!movie) return res.status(404).json({ error: 'Movie not found' });
      const references = [id, id.toHexString()];
      const [ratings, comments] = await Promise.all([
        db.collection('users').aggregate([
          { $match: { 'movies.movieid': { $in: references } } },
          { $unwind: '$movies' },
          { $match: { 'movies.movieid': { $in: references }, 'movies.rating': { $type: 'number' } } },
          { $group: { _id: null, average: { $avg: '$movies.rating' }, count: { $sum: 1 } } }
        ]).toArray(),
        db.collection('comments').find({ movie_id: { $in: references } }, { projection: { comment: 1, date: 1 } })
          .sort({ date: -1 }).limit(100).toArray()
      ]);
      res.json({ movie, averageRating: ratings[0]?.average ?? null, ratingCount: ratings[0]?.count ?? 0, comments });
    } catch { res.status(500).json({ error: 'Could not load movie details' }); }
  });
  router.get('/users/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid user ID' });
    const id = new ObjectId(req.params.id);
    try {
      const user = await db.collection('users').findOne({ _id: id }, { projection: userFields });
      if (!user) return res.status(404).json({ error: 'User not found' });
      const { movies, ...profile } = user;
      const ratings = (Array.isArray(movies) ? movies : []).filter(r => typeof r.rating === 'number' && Number.isFinite(r.rating));
      const top = [...ratings].sort((a, b) => b.rating - a.rating).slice(0, 5);
      const ids = top.filter(r => validId(r.movieid)).map(r => new ObjectId(String(r.movieid)));
      const records = ids.length ? await db.collection('movies').find({ _id: { $in: ids } }, { projection: movieFields }).toArray() : [];
      const byId = new Map(records.map(m => [String(m._id), m]));
      res.json({
        user: profile,
        ratingCount: ratings.length,
        averageRating: ratings.length ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length : null,
        topRatings: top.map(r => ({ movie: byId.get(String(r.movieid)) ?? null, movieId: String(r.movieid ?? ''), rating: r.rating, timestamp: r.timestamp }))
      });
    } catch { res.status(500).json({ error: 'Could not load user details' }); }
  });
  return router;
}
