import { Router } from 'express';

import { medicines } from '../db.js';

const router = Router();

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  if (!q) {
    res.status(400).json({ error: 'Query parameter "q" is required' });
    return;
  }

  const regex = escapeRegex(q);
  const results = await medicines()
    .find({
      $expr: {
        $or: [
          { $regexMatch: { input: { $toLower: '$name' }, regex } },
          { $regexMatch: { input: { $toLower: '$synonyms' }, regex } },
        ],
      },
    })
    .limit(20)
    .toArray();

  res.json(results);
});

export default router;
